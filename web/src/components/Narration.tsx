import { useEffect, useRef, useState } from 'react';
import { Headphones, Loader2, Square } from 'lucide-react';
import { narrate } from '../api';

/**
 * Audio out: Gemini TTS reads the field notes aloud.
 *
 * Generating ~30 s of speech takes ~20 s, which is a long time to stare at a button, so
 * the clip is fetched in the background as soon as the quest sheet settles. By the time
 * anyone taps Listen it is usually already waiting. Falls back to the browser voice.
 */
export default function Narration({ text, onNote }: { text: string; onNote: (m: string, warn?: boolean) => void }) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [ready, setReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const jobRef = useRef<Promise<string> | null>(null);

  // The hook and the turn, not the whole essay: shorter clip, far shorter wait.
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
    const t = setTimeout(() => { void fetchClip().catch(() => {}); }, 900);
    return () => clearTimeout(t);
  }, [script]);

  useEffect(() => () => {
    audioRef.current?.pause();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    window.speechSynthesis?.cancel();
  }, []);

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
        onNote((e as Error).message || 'Narration unavailable', true);
        return setState('idle');
      }
      onNote('Gemini voice unavailable — using the device voice', true);
      const u = new SpeechSynthesisUtterance(script);
      u.rate = 0.95;
      u.onend = () => setState('idle');
      window.speechSynthesis.speak(u);
      setState('playing');
    }
  };

  return (
    <button className="listen" onClick={play} disabled={state === 'loading'}>
      {state === 'loading' ? (
        <><Loader2 size={14} className="spin" /> Cueing up…</>
      ) : state === 'playing' ? (
        <><Square size={12} /> <span className="wave">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * 0.11}s` }} />)}</span> Stop</>
      ) : (
        <><Headphones size={14} /> Listen{ready ? '' : ' ·'}</>
      )}
    </button>
  );
}
