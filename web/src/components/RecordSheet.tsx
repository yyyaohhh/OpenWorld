import { useRef, useState } from 'react';
import { Award, Loader2, Mic, Square, X } from 'lucide-react';
import type { Record_ } from '../types';
import { sendJournal } from '../api';
import { startRecording, type Recorder } from '../lib/media';
import Stamp from './Stamp';

type Props = {
  record: Record_;
  onChange: (next: Record_) => void;
  onClose: () => void;
  onNote: (m: string, warn?: boolean) => void;
};

/** The passport page for one place: the stamp, the story, your photos, your voice. */
export default function RecordSheet({ record, onChange, onClose, onNote }: Props) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const recRef = useRef<Recorder | null>(null);

  const toggle = async () => {
    if (recording) {
      setRecording(false);
      setBusy(true);
      try {
        const clip = await recRef.current!.stop();
        const out = await sendJournal({ data: clip.data, mimeType: clip.mimeType }, record.name);
        if (!out.caption && !out.transcript) onNote('Could not make out any speech', true);
        else onChange({ ...record, voice: out, note: record.note || out.transcript });
      } catch (e) {
        onNote((e as Error).message || 'Could not read that recording', true);
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      recRef.current = await startRecording();
      setRecording(true);
    } catch {
      onNote('Microphone permission is needed to leave a spoken note', true);
    }
  };

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet record-sheet">
        <button className="sheet-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <div className="sheet-scroll">
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
            <Stamp placeId={record.placeId} category={record.category} name={record.name} size={88} date={record.unlockedAt} />
            <div style={{ minWidth: 0 }}>
              <h2>{record.name}</h2>
              <div className="rs-meta">
                {record.area ? `${record.area} · ` : ''}
                {new Date(record.unlockedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 9, flexWrap: 'wrap' }}>
                <span className="chip">{record.xp} XP</span>
                <span className="chip">{record.tasksDone}/{record.tasksTotal} tasks</span>
                {record.mastered && <span className="chip"><Award size={10} /> mastered</span>}
                {record.simulated && <span className="chip">simulated</span>}
              </div>
            </div>
          </div>

          <div className="rs-meta">{record.questTitle}</div>
          <hr />

          <div className="rs-story">
            {record.story.split(/\n{2,}/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>

          {record.sources?.length > 0 && (
            <div className="sources" style={{ marginTop: 4 }}>
              {record.sources.map((s) => (
                <a key={s.uri} href={s.uri} target="_blank" rel="noreferrer noopener">{s.title}</a>
              ))}
            </div>
          )}

          {record.photos.length > 0 && (
            <>
              <hr />
              <div className="rs-meta" style={{ marginBottom: 9 }}>Your photographs</div>
              <div className="photo-strip">
                {record.photos.map((src, i) => <img key={i} src={src} alt={`At ${record.name}`} />)}
              </div>
            </>
          )}

          <hr />
          <div className="rs-meta" style={{ marginBottom: 9 }}>Your memory of it</div>

          {record.voice?.caption && (
            <p style={{ fontFamily: 'var(--serif)', fontSize: 18, fontStyle: 'italic', margin: '0 0 10px' }}>
              “{record.voice.caption}”
              <span className="rs-meta" style={{ display: 'block', fontStyle: 'normal', marginTop: 4 }}>
                spoken aloud · sounded {record.voice.mood || 'thoughtful'}
              </span>
            </p>
          )}

          <textarea
            className="field"
            rows={3}
            placeholder="Write it down, or hold the mic and say it out loud."
            value={record.note}
            onChange={(e) => onChange({ ...record, note: e.target.value.slice(0, 1200) })}
          />
          <button className="btn btn-sm" style={{ marginTop: 9 }} disabled={busy} onClick={toggle}>
            {busy ? <><Loader2 size={14} className="spin" /> Gemini is listening…</>
              : recording ? <><Square size={12} /> Stop and keep it</>
              : <><Mic size={14} /> Say it out loud</>}
          </button>
        </div>
      </div>
    </>
  );
}
