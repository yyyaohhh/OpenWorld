import { useEffect, useMemo, useRef, useState } from 'react';
import { Headphones, Loader2, Square } from 'lucide-react';
import { narrate } from '../api';
import { useI18n } from '../i18n';

export type GentleVoiceId = 'gentle-female' | 'gentle-male';

type VoicePrefs = {
  voice: GentleVoiceId;
  rate: number;
};

const STORAGE_KEY = 'terra-incognita/narration-v3';
const SPEEDS = [0.9, 1.0, 1.15, 1.3];

const VOICE_OPTIONS: Array<{ id: GentleVoiceId; labelZh: string; labelEn: string }> = [
  { id: 'gentle-female', labelZh: '温柔女声', labelEn: 'Gentle Female' },
  { id: 'gentle-male', labelZh: '温柔男声', labelEn: 'Gentle Male' },
];

function loadPrefs(): VoicePrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<VoicePrefs>;
      return {
        voice: p.voice === 'gentle-male' ? 'gentle-male' : 'gentle-female',
        rate: SPEEDS.includes(Number(p.rate)) ? Number(p.rate) : 1.0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    voice: 'gentle-female',
    rate: 1.0,
  };
}

/**
 * Split field notes into natural readable clauses:
 * keeps the opening clause compact (~12-26 chars) so warm neural speech starts quickly,
 * then streams full sentences seamlessly while prefetching ahead.
 */
function splitNarrationClauses(raw: string): string[] {
  const clean = raw
    .split(/\n{2,}/)
    .filter(Boolean)
    .slice(0, 3)
    .join('\n')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1000);
  if (!clean) return [];

  const sentences =
    clean
      .match(/[^。！？.!?\n]+[。！？.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [clean];

  const clauses: string[] = [];
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    if (clauses.length === 0 && s.length > 26) {
      const commaMatch = /^(.{10,26}?[，、；,;])\s*(.+)$/.exec(s);
      if (commaMatch) {
        clauses.push(commaMatch[1].trim());
        clauses.push(commaMatch[2].trim());
        continue;
      }
    }
    if (s.length > 80) {
      const subParts =
        s
          .match(/[^，；,;]+[，；,;]*/g)
          ?.map((p) => p.trim())
          .filter(Boolean) || [s];
      let acc = '';
      for (const part of subParts) {
        if (acc && acc.length + part.length > 68) {
          clauses.push(acc);
          acc = part;
        } else {
          acc += part;
        }
      }
      if (acc) clauses.push(acc);
    } else {
      clauses.push(s);
    }
  }
  return clauses;
}

/**
 * Gentle Human Neural Narration:
 * Uses the server's Kokoro v1.1 multilingual neural voices (温柔女声 / 温柔男声)
 * with progressive sentence prefetching so playback never falls back to robotic OS SAPI voices.
 */
export default function Narration({
  text,
  onNote,
}: {
  text: string;
  hasGemini?: boolean;
  onNote: (m: string, warn?: boolean) => void;
}) {
  const { lang, zh } = useI18n();
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [prefs, setPrefs] = useState<VoicePrefs>(() => loadPrefs());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const rateRef = useRef(prefs.rate);
  const urlCacheRef = useRef<Map<string, Promise<string>>>(new Map());
  const objectUrlsRef = useRef<string[]>([]);

  rateRef.current = prefs.rate;

  const clauses = useMemo(() => splitNarrationClauses(text), [text]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  const stopPlayback = () => {
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
    }
    window.speechSynthesis?.cancel();
    setState('idle');
  };

  useEffect(() => {
    stopPlayback();
  }, [text]);

  useEffect(
    () => () => {
      runIdRef.current += 1;
      abortRef.current?.abort();
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
      for (const u of objectUrlsRef.current) URL.revokeObjectURL(u);
      objectUrlsRef.current = [];
      urlCacheRef.current.clear();
    },
    []
  );

  const fetchClauseUrl = (clause: string, voice: GentleVoiceId, signal: AbortSignal): Promise<string> => {
    const cacheKey = `${voice}:${lang}:${clause}`;
    const existing = urlCacheRef.current.get(cacheKey);
    if (existing) return existing;

    const p = narrate(clause, voice, lang, signal)
      .then((url) => {
        objectUrlsRef.current.push(url);
        return url;
      })
      .catch((err) => {
        urlCacheRef.current.delete(cacheKey);
        throw err;
      });
    urlCacheRef.current.set(cacheKey, p);
    return p;
  };

  const playSingleAudio = (url: string, myRunId: number): Promise<boolean> =>
    new Promise((resolve) => {
      if (runIdRef.current !== myRunId) {
        resolve(false);
        return;
      }
      const audio = (audioRef.current ||= new Audio());
      audio.src = url;
      audio.playbackRate = rateRef.current;
      audio.onended = () => resolve(runIdRef.current === myRunId);
      audio.onerror = () => resolve(false);
      audio.play().catch(() => resolve(false));
    });

  const startNarration = async (targetPrefs: VoicePrefs) => {
    if (!clauses.length) return;
    stopPlayback();

    const myRunId = runIdRef.current + 1;
    runIdRef.current = myRunId;
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setState('loading');

    try {
      // Kick off Clause 0 and prefetch Clause 1 immediately behind it on the server queue
      let nextPromise: Promise<string> | null = fetchClauseUrl(clauses[0], targetPrefs.voice, ctrl.signal);
      if (clauses.length > 1) {
        void fetchClauseUrl(clauses[1], targetPrefs.voice, ctrl.signal).catch(() => {});
      }

      for (let i = 0; i < clauses.length; i++) {
        if (runIdRef.current !== myRunId) return;
        const currentUrl = await (nextPromise || fetchClauseUrl(clauses[i], targetPrefs.voice, ctrl.signal));
        if (runIdRef.current !== myRunId) return;

        // Prefetch i + 1 (and i + 2) while clause i plays out loud
        nextPromise = i + 1 < clauses.length ? fetchClauseUrl(clauses[i + 1], targetPrefs.voice, ctrl.signal) : null;
        if (i + 2 < clauses.length) {
          void fetchClauseUrl(clauses[i + 2], targetPrefs.voice, ctrl.signal).catch(() => {});
        }

        if (i === 0) setState('playing');
        const keepGoing = await playSingleAudio(currentUrl, myRunId);
        if (!keepGoing) break;
      }

      if (runIdRef.current === myRunId) {
        setState('idle');
      }
    } catch (err) {
      if (ctrl.signal.aborted || runIdRef.current !== myRunId) return;
      setState('idle');
      onNote(
        zh ? '温柔人声合成暂忙，请稍后重试' : (err as Error)?.message || 'Voice narration is busy, please try again',
        true
      );
    }
  };

  const togglePlay = () => {
    if (state === 'playing' || state === 'loading') {
      stopPlayback();
      return;
    }
    void startNarration(prefs);
  };

  const selectVoice = (voice: GentleVoiceId) => {
    const next = { ...prefs, voice };
    setPrefs(next);
    if (state === 'playing' || state === 'loading') {
      void startNarration(next);
    }
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(prefs.rate);
    const nextRate = SPEEDS[(idx + 1) % SPEEDS.length];
    const next = { ...prefs, rate: nextRate };
    setPrefs(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  return (
    <div className="narration-wrap">
      <div className="narration-bar">
        <button type="button" className="listen" onClick={togglePlay}>
          {state === 'loading' ? (
            <>
              <Loader2 size={13} className="spin" /> {zh ? '合成人声…' : 'Cueing…'}
            </>
          ) : state === 'playing' ? (
            <>
              <Square size={11} />{' '}
              <span className="wave">
                {[0, 1, 2, 3].map((i) => (
                  <i key={i} style={{ animationDelay: `${i * 0.11}s` }} />
                ))}
              </span>{' '}
              {zh ? '停止' : 'Stop'}
            </>
          ) : (
            <>
              <Headphones size={13} /> {zh ? '收听导览' : 'Listen'}
            </>
          )}
        </button>

        <div
          className="voice-gender-seg"
          role="group"
          aria-label={zh ? '选择导览人声音色' : 'Choose narrator voice'}
        >
          {VOICE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={prefs.voice === opt.id ? 'on' : ''}
              onClick={() => selectVoice(opt.id)}
            >
              {zh ? opt.labelZh : opt.labelEn}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="voice-speed-btn"
          onClick={cycleSpeed}
          title={zh ? '点击切换朗读语速' : 'Click to adjust narration speed'}
          aria-label={zh ? `朗读语速 ${prefs.rate} 倍` : `Speed ${prefs.rate}x`}
        >
          {prefs.rate}x
        </button>
      </div>
    </div>
  );
}
