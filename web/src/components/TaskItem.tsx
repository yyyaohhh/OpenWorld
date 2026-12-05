import { useRef, useState } from 'react';
import {
  Camera, Check, CheckCheck, Ear, Eye, HelpCircle, Loader2, MapPin, Mic, ScrollText, Square, Trash2, X,
} from 'lucide-react';
import type { Place, Task, Verdict } from '../types';
import { TASK_LABEL } from '../constants';
import { downscale, startRecording, stripDataUrl, type Recorder } from '../lib/media';
import { verifyPhoto, verifySound } from '../api';
import { prettyDistance } from '../lib/geo';

const ICONS: Record<string, typeof Camera> = {
  gps: MapPin, history: ScrollText, photo: Camera, quiz: HelpCircle, soundscape: Ear, observe: Eye, personal: Check,
};

type Props = {
  task: Task;
  place: Place;
  distanceM: number | null;
  arrivalRadiusM: number;
  storyRead: boolean;
  onDone: (task: Task, proof: NonNullable<Task['proof']>) => void;
  onUndo?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onPhoto?: (dataUrl: string) => void;
  onNote: (m: string, warn?: boolean) => void;
};

export default function TaskItem({
  task, place, distanceM, arrivalRadiusM, storyRead, onDone, onUndo, onDelete, onPhoto, onNote,
}: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [shot, setShot] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  /** An AI check that could not run at all still needs a way forward. */
  const [errored, setErrored] = useState(false);
  const recRef = useRef<Recorder | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const Icon = ICONS[task.type] || Check;

  const close = () => { setOpen(false); setVerdict(null); };

  /* ---------- gps ---------- */
  const checkIn = () => {
    if (distanceM == null) return onNote('No position yet — turn on GPS or pick a demo location', true);
    if (distanceM > arrivalRadiusM) return onNote(`Still ${prettyDistance(distanceM)} away. Get within ${arrivalRadiusM} m.`, true);
    onDone(task, { method: 'gps', confidence: 1, at: Date.now() });
    close();
  };

  /* ---------- photo ---------- */
  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setVerdict(null);
    try {
      const { dataUrl, mimeType } = await downscale(file);
      setShot(dataUrl);
      const v = await verifyPhoto(task, place, { data: stripDataUrl(dataUrl), mimeType });
      setVerdict(v);
      if (v.pass && v.confidence >= 0.6) {
        onPhoto?.(dataUrl);
        onDone(task, { method: 'gemini-vision', confidence: v.confidence, saw: v.saw, feedback: v.feedback, at: Date.now() });
      }
    } catch (e) {
      setErrored(true);
      onNote((e as Error).message || 'Verification is unavailable right now', true);
    } finally {
      setBusy(false);
    }
  };

  /* ---------- soundscape ---------- */
  const toggleRecord = async () => {
    if (recording) {
      setRecording(false);
      setBusy(true);
      try {
        const clip = await recRef.current!.stop();
        const v = await verifySound(task, place, { data: clip.data, mimeType: clip.mimeType });
        setVerdict(v);
        if (v.pass && v.confidence >= 0.6) {
          onDone(task, { method: 'gemini-audio', confidence: v.confidence, saw: v.saw, feedback: v.feedback, at: Date.now() });
        }
      } catch (e) {
        setErrored(true);
        onNote((e as Error).message || 'Could not read that recording', true);
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      recRef.current = await startRecording();
      setVerdict(null);
      setRecording(true);
    } catch {
      onNote('Microphone permission is needed for soundscape tasks', true);
    }
  };

  /* ---------- quiz ---------- */
  const answer = (i: number) => {
    if (picked != null) return;
    setPicked(i);
    if (i === task.answerIndex) {
      setTimeout(() => { onDone(task, { method: 'quiz', confidence: 1, at: Date.now() }); close(); }, 600);
    } else {
      onNote('Not that one — the answer is in the field notes', true);
      setTimeout(() => setPicked(null), 1100);
    }
  };

  const inconclusive = verdict && !verdict.pass;
  const manual = (why: string) => {
    // A photo the player stands behind still belongs in their passport, even when the
    // automated check could not run or was not convinced.
    if (shot) onPhoto?.(shot);
    onDone(task, { method: 'manual', confidence: 0, feedback: why, at: Date.now() });
    close();
  };

  return (
    <div className={`task ${task.done ? 'done' : ''} ${open && !task.done ? 'open' : ''}`}>
      <button
        className="task-row"
        onClick={() => {
          if (task.done) return;
          if (task.type === 'history') {
            if (!storyRead) return onNote('Read or listen to the field notes above first', true);
            return onDone(task, { method: 'read', confidence: 1, at: Date.now() });
          }
          if (task.type === 'observe' || task.type === 'personal') {
            return onDone(task, { method: 'manual', confidence: 1, at: Date.now() });
          }
          setOpen((o) => !o);
        }}
      >
        <span className="tick"><Check size={13} strokeWidth={3.2} /></span>
        <span className="task-main">
          <span className="task-title">{task.title}</span>
          {task.description && <span className="task-desc">{task.description}</span>}
          <span className="task-meta">
            <span className="chip"><Icon size={10} /> {TASK_LABEL[task.type] || task.type}</span>
            {task.required ? <span className="chip gold">required</span> : <span className="chip">optional</span>}
            <span className="xp-tag">+{task.xp} XP</span>
            {task.done && task.proof && (
              <span className="chip moss">
                {task.proof.method === 'manual' ? 'self-confirmed' : task.proof.method === 'gemini-vision' ? 'AI verified' : task.proof.method === 'gemini-audio' ? 'AI heard it' : task.proof.method}
              </span>
            )}
          </span>
        </span>
        {task.done && onUndo && (
          <span
            role="button"
            tabIndex={0}
            className="faint"
            style={{ padding: 2 }}
            onClick={(e) => { e.stopPropagation(); onUndo(task); }}
            onKeyDown={(e) => e.key === 'Enter' && onUndo(task)}
            aria-label="Undo"
          >
            <X size={14} />
          </span>
        )}
        {!task.done && onDelete && task.source === 'player' && (
          <span
            role="button"
            tabIndex={0}
            className="faint"
            style={{ padding: 2 }}
            onClick={(e) => { e.stopPropagation(); onDelete(task); }}
            onKeyDown={(e) => e.key === 'Enter' && onDelete(task)}
            aria-label="Delete task"
          >
            <Trash2 size={14} />
          </span>
        )}
      </button>

      {open && !task.done && (
        <div className="task-body">
          {task.criteria && <p className="tiny faint" style={{ margin: '0 0 10px' }}>Judged on: {task.criteria}</p>}

          {task.type === 'gps' && (
            <>
              <p className="tiny muted" style={{ margin: '0 0 9px' }}>
                {distanceM == null ? 'Waiting for a position.' : `You are ${prettyDistance(distanceM)} from the marker. Arrival radius is ${arrivalRadiusM} m.`}
              </p>
              <button className="btn btn-gold btn-sm" onClick={checkIn}><MapPin size={14} /> Check in</button>
            </>
          )}

          {task.type === 'photo' && (
            <>
              {shot && <img className="shot" src={shot} alt="Your photo" />}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <button className="btn btn-gold btn-sm" disabled={busy} onClick={() => fileRef.current?.click()}>
                {busy ? <><Loader2 size={14} className="spin" /> Gemini is looking…</> : <><Camera size={14} /> {shot ? 'Try another photo' : 'Take or choose a photo'}</>}
              </button>
            </>
          )}

          {task.type === 'soundscape' && (
            <button className={`btn btn-sm ${recording ? '' : 'btn-gold'}`} disabled={busy} onClick={toggleRecord}>
              {busy ? <><Loader2 size={14} className="spin" /> Gemini is listening…</>
                : recording ? <><Square size={12} /> Stop and send</>
                : <><Mic size={14} /> Record the place</>}
            </button>
          )}

          {task.type === 'quiz' && (
            <div>
              <p style={{ margin: '0 0 10px', fontWeight: 600 }}>{task.question}</p>
              {(task.options || []).map((o, i) => (
                <button
                  key={i}
                  className={`opt ${picked === i ? (i === task.answerIndex ? 'right' : 'wrong') : ''}`}
                  onClick={() => answer(i)}
                >
                  {o}
                </button>
              ))}
            </div>
          )}

          {verdict && (
            <div className={`verdict ${verdict.pass ? 'pass' : 'fail'}`}>
              <div className="verdict-head">
                {verdict.pass ? <CheckCheck size={15} color="#5f8f63" /> : <X size={15} color="#d2735f" />}
                {verdict.pass ? 'Verified' : 'Not yet'}
                <span className="conf">confidence {Math.round(verdict.confidence * 100)}%</span>
              </div>
              <div className="tiny">{verdict.feedback}</div>
              {verdict.saw && <div className="saw">Gemini saw: {verdict.saw}</div>}
              {(inconclusive || verdict.confidence < 0.6) && (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: 9 }}
                  onClick={() => manual('Confirmed by the player after an inconclusive check.')}
                >
                  I did this — mark it myself
                </button>
              )}
            </div>
          )}

          {errored && !verdict && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 9 }} onClick={() => manual('AI check unavailable; confirmed by the player.')}>
              Checking is unavailable — mark it myself
            </button>
          )}
        </div>
      )}
    </div>
  );
}
