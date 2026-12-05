import { useEffect, useRef, useState } from 'react';
import { Headphones, Loader2, Square } from 'lucide-react';
import { narrate } from '../api';
import { useI18n } from '../i18n';

/**
 * Audio out: Gemini TTS reads the field notes aloud.
 * Falls back cleanly to the browser's zh-CN / en-US speech synthesis voice.
 */
export default function Narration({ text, onNote }: { text: string; onNote: (m: string, warn?: boolean) => void }) {
  const { zh } = useI18n();
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [ready, setReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const jobRef = useRef<Promise<string> | null>(null);

  const script = text.split(/\n{2,}/).filter(Boolean).slice(0, 2).join('\n\n').slice(0, 900);

  const fetchClip = () => {
    if (!jobRef.current) {
      jobRef.current = narrate(script).then((url) => {
        urlRef.current = url;
        setReady(true);
        return url;
      });
    }
    return jobRef.current;
  };

  useEffect(() => {
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setState('idle');
    setReady(false);
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    jobRef.current = null;
    const t = setTimeout(() => {
      void fetchClip().catch(() => {});
    }, 900);
    return () => clearTimeout(t);
  }, [script]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      window.speechSynthesis?.cancel();
    },
    []
  );

  const stop = () => {
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setState('idle');
  };

  const play = async () => {
    if (state === 'playing') return stop();
    setState('loading');
    try {
      const url = urlRef.current || (await fetchClip());
      const a = (audioRef.current ||= new Audio());
      a.src = url;
      a.onended = () => setState('idle');
      await a.play();
      setState('playing');
    } catch (e) {
      jobRef.current = null;
      if (!window.speechSynthesis) {
        onNote((e as Error).message || (zh ? '语音导览暂不可用' : 'Narration unavailable'), true);
        return setState('idle');
      }
      onNote(
        zh ? 'Gemini 语音暂不可用 —— 已切换为设备内置语音朗读' : 'Gemini voice unavailable — using the device voice',
        true
      );
      const u = new SpeechSynthesisUtterance(script);
      u.lang = zh ? 'zh-CN' : 'en-US';
      u.rate = 0.95;
      u.onend = () => setState('idle');
      window.speechSynthesis.speak(u);
      setState('playing');
    }
  };

  return (
    <button className="listen" onClick={play} disabled={state === 'loading'}>
      {state === 'loading' ? (
        <>
          <Loader2 size={14} className="spin" /> {zh ? '准备音频…' : 'Cueing up…'}
        </>
      ) : state === 'playing' ? (
        <>
          <Square size={12} />{' '}
          <span className="wave">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} style={{ animationDelay: `${i * 0.11}s` }} />
            ))}
          </span>{' '}
          {zh ? '停止' : 'Stop'}
        </>
      ) : (
        <>
          <Headphones size={14} /> {zh ? '收听导览' : 'Listen'}
          {ready ? '' : ' ·'}
        </>
      )}
    </button>
  );
}
