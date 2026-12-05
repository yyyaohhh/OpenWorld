import { useRef, useState } from 'react';
import {
  Camera, Check, CheckCheck, Ear, Eye, HelpCircle, Loader2, MapPin, Mic, Navigation, Pencil, ScrollText, Square, Trash2, X,
} from 'lucide-react';
import type { Place, Task, Verdict } from '../types';
import { TASK_LABEL, TASK_LABEL_ZH } from '../constants';
import { downscale, startRecording, stripDataUrl, type Recorder } from '../lib/media';
import { verifyPhoto, verifySound } from '../api';
import { prettyDistance } from '../lib/geo';
import { useI18n } from '../i18n';

const ICONS: Record<string, typeof Camera> = {
  gps: MapPin, history: ScrollText, photo: Camera, quiz: HelpCircle, soundscape: Ear, observe: Eye, personal: Check,
};

type Props = {
  task: Task;
  place: Place;
  distanceM: number | null;
  arrivalRadiusM: number;
  storyRead: boolean;
  onTeleportDemo?: () => void;
  onDone: (task: Task, proof: NonNullable<Task['proof']>) => void;
  onUndo?: (task: Task) => void;
  onEdit?: (task: Task, title: string) => void;
  onDelete?: (task: Task) => void;
  onPhoto?: (dataUrl: string) => void;
  onNote: (m: string, warn?: boolean) => void;
};

export default function TaskItem({
  task, place, distanceM, arrivalRadiusM, storyRead, onTeleportDemo, onDone, onUndo, onEdit, onDelete, onPhoto, onNote,
}: Props) {
  const { lang, zh } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [shot, setShot] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [errored, setErrored] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const recRef = useRef<Recorder | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const Icon = ICONS[task.type] || Check;

  const close = () => { setOpen(false); setVerdict(null); };

  const saveEdit = () => {
    const clean = draft.trim();
    if (clean && clean !== task.title) onEdit?.(task, clean);
    setEditing(false);
  };

  /* ---------- gps ---------- */
  const checkIn = () => {
    if (distanceM == null) {
      return onNote(
        zh ? '尚未获取位置 —— 请开启 GPS 或选择一个模拟坐标' : 'No position yet — turn on GPS or pick a demo location',
        true
      );
    }
    if (distanceM > arrivalRadiusM) {
      return onNote(
        zh
          ? `距离目标还有 ${prettyDistance(distanceM, lang)}，请走近至 ${arrivalRadiusM} 米以内。`
          : `Still ${prettyDistance(distanceM, lang)} away. Get within ${arrivalRadiusM} m.`,
        true
      );
    }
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
      const v = await verifyPhoto(task, place, { data: stripDataUrl(dataUrl), mimeType }, lang);
      setVerdict(v);
      if (v.pass && v.confidence >= 0.6) {
        onPhoto?.(dataUrl);
        onDone(task, { method: 'gemini-vision', confidence: v.confidence, saw: v.saw, feedback: v.feedback, at: Date.now() });
      }
    } catch (e) {
      setErrored(true);
      onNote((e as Error).message || (zh ? 'AI 图像核验暂不可用' : 'Verification is unavailable right now'), true);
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
        const v = await verifySound(task, place, { data: clip.data, mimeType: clip.mimeType }, lang);
        setVerdict(v);
        if (v.pass && v.confidence >= 0.6) {
          onDone(task, { method: 'gemini-audio', confidence: v.confidence, saw: v.saw, feedback: v.feedback, at: Date.now() });
        }
      } catch (e) {
        setErrored(true);
        onNote((e as Error).message || (zh ? '无法识别这段录音' : 'Could not read that recording'), true);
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
      onNote(
        zh ? '声景采集任务需要麦克风权限' : 'Microphone permission is needed for soundscape tasks',
        true
      );
    }
  };

  /* ---------- quiz ---------- */
  const answer = (i: number) => {
    if (picked != null) return;
    setPicked(i);
    if (i === task.answerIndex) {
      setTimeout(() => { onDone(task, { method: 'quiz', confidence: 1, at: Date.now() }); close(); }, 600);
    } else {
      onNote(
        zh ? '再想一想 —— 线索就藏在上方的田野考据中' : 'Not that one — the answer is in the field notes',
        true
      );
      setTimeout(() => setPicked(null), 1100);
    }
  };

  const inconclusive = verdict && !verdict.pass;
  const manual = (why: string) => {
    if (shot) onPhoto?.(shot);
    onDone(task, { method: 'manual', confidence: 0, feedback: why, at: Date.now() });
    close();
  };

  const proofLabel = (method: string) => {
    if (zh) {
      if (method === 'manual') return '自主确认';
      if (method === 'gemini-vision') return 'AI 视觉核验';
      if (method === 'gemini-audio') return 'AI 声景核验';
      if (method === 'gps') return 'GPS 抵达';
      if (method === 'quiz') return '问答通过';
      if (method === 'read') return '已读考据';
      return method;
    }
    return method === 'manual'
      ? 'self-confirmed'
      : method === 'gemini-vision'
        ? 'AI verified'
        : method === 'gemini-audio'
          ? 'AI heard it'
          : method;
  };

  return (
    <div className={`task ${task.done ? 'done' : ''} ${open && !task.done ? 'open' : ''}`}>
      {editing ? (
        <div className="add-row" style={{ padding: '10px 12px', marginTop: 0 }}>
          <input
            className="field"
            autoFocus
            value={draft}
            maxLength={90}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveEdit();
              if (e.key === 'Escape') { setDraft(task.title); setEditing(false); }
            }}
          />
          <button className="btn btn-sm btn-gold" onClick={saveEdit}>{zh ? '保存' : 'Save'}</button>
          <button className="btn btn-sm btn-ghost" onClick={() => { setDraft(task.title); setEditing(false); }}>
            {zh ? '取消' : 'Cancel'}
          </button>
        </div>
      ) : (
        <button
          className="task-row"
          onClick={() => {
            if (task.done) return;
            if (task.type === 'history') {
              if (!storyRead) {
                return onNote(
                  zh ? '请先展开阅读或收听上方的田野考据笔记' : 'Read or listen to the field notes above first',
                  true
                );
              }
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
              <span className="chip">
                <Icon size={10} /> {(zh ? TASK_LABEL_ZH[task.type] : TASK_LABEL[task.type]) || task.type}
              </span>
              {task.required ? (
                <span className="chip gold">{zh ? '必做' : 'required'}</span>
              ) : (
                <span className="chip">{zh ? '选做' : 'optional'}</span>
              )}
              <span className="xp-tag">+{task.xp} XP</span>
              {task.done && task.proof && (
                <span className="chip moss">{proofLabel(task.proof.method)}</span>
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
              aria-label={zh ? '撤销完成' : 'Undo'}
              title={zh ? '撤销' : 'Undo'}
            >
              <X size={14} />
            </span>
          )}
          {!task.done && task.source === 'player' && onEdit && (
            <span
              role="button"
              tabIndex={0}
              className="faint"
              style={{ padding: 3 }}
              onClick={(e) => { e.stopPropagation(); setDraft(task.title); setEditing(true); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setDraft(task.title); setEditing(true); } }}
              aria-label={zh ? '编辑目标' : 'Edit task'}
              title={zh ? '编辑挑战' : 'Edit challenge'}
            >
              <Pencil size={13} />
            </span>
          )}
          {!task.done && onDelete && task.source === 'player' && (
            <span
              role="button"
              tabIndex={0}
              className="faint"
              style={{ padding: 3 }}
              onClick={(e) => { e.stopPropagation(); onDelete(task); }}
              onKeyDown={(e) => e.key === 'Enter' && onDelete(task)}
              aria-label={zh ? '删除目标' : 'Delete task'}
              title={zh ? '删除挑战' : 'Delete challenge'}
            >
              <Trash2 size={14} />
            </span>
          )}
        </button>
      )}

      {open && !task.done && !editing && (
        <div className="task-body">
          {task.criteria && (
            <p className="tiny faint" style={{ margin: '0 0 10px' }}>
              {zh ? `核验标准：${task.criteria}` : `Judged on: ${task.criteria}`}
            </p>
          )}

          {task.type === 'gps' && (
            <>
              <p className="tiny muted" style={{ margin: '0 0 9px' }}>
                {distanceM == null
                  ? zh
                    ? '正在等待定位信号…'
                    : 'Waiting for a position.'
                  : zh
                    ? `当前距目标 ${prettyDistance(distanceM, lang)}（打卡半径 ${arrivalRadiusM} 米）。`
                    : `You are ${prettyDistance(distanceM, lang)} from the marker. Arrival radius is ${arrivalRadiusM} m.`}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-gold btn-sm" onClick={checkIn}>
                  <MapPin size={14} /> {zh ? '定位打卡' : 'Check in'}
                </button>
                {onTeleportDemo && (
                  <button className="btn btn-sm" onClick={onTeleportDemo}>
                    <Navigation size={13} /> {zh ? '模拟抵达现场（演示）' : 'Simulate arrival (Demo)'}
                  </button>
                )}
              </div>
            </>
          )}

          {task.type === 'photo' && (
            <>
              {shot && <img className="shot" src={shot} alt={zh ? '你的实拍照片' : 'Your photo'} />}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <button className="btn btn-gold btn-sm" disabled={busy} onClick={() => fileRef.current?.click()}>
                {busy ? (
                  <>
                    <Loader2 size={14} className="spin" /> {zh ? 'Gemini 正在鉴图核验…' : 'Gemini is looking…'}
                  </>
                ) : (
                  <>
                    <Camera size={14} />{' '}
                    {shot ? (zh ? '重新拍摄或重选照片' : 'Try another photo') : zh ? '拍照或选择照片' : 'Take or choose a photo'}
                  </>
                )}
              </button>
            </>
          )}

          {task.type === 'soundscape' && (
            <button className={`btn btn-sm ${recording ? '' : 'btn-gold'}`} disabled={busy} onClick={toggleRecord}>
              {busy ? (
                <>
                  <Loader2 size={14} className="spin" /> {zh ? 'Gemini 正在聆听声景…' : 'Gemini is listening…'}
                </>
              ) : recording ? (
                <>
                  <Square size={12} /> {zh ? '停止并提交录音' : 'Stop and send'}
                </>
              ) : (
                <>
                  <Mic size={14} /> {zh ? '采集现场环境声' : 'Record the place'}
                </>
              )}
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
                {verdict.pass ? <CheckCheck size={15} color="var(--moss)" /> : <X size={15} color="var(--rose)" />}
                {verdict.pass ? (zh ? '核验通过' : 'Verified') : zh ? '尚未通过' : 'Not yet'}
                <span className="conf">
                  {zh ? `置信度 ${Math.round(verdict.confidence * 100)}%` : `confidence ${Math.round(verdict.confidence * 100)}%`}
                </span>
              </div>
              <div className="tiny">{verdict.feedback}</div>
              {verdict.saw && (
                <div className="saw">
                  {zh ? `Gemini 识别画面：${verdict.saw}` : `Gemini saw: ${verdict.saw}`}
                </div>
              )}
              {(inconclusive || verdict.confidence < 0.6) && (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: 9 }}
                  onClick={() =>
                    manual(zh ? 'AI 判定尚不确定后由玩家现场确认完成。' : 'Confirmed by the player after an inconclusive check.')
                  }
                >
                  {zh ? '我已在现场完成 —— 手动确认' : 'I did this — mark it myself'}
                </button>
              )}
            </div>
          )}

          {errored && !verdict && (
            <button
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 9 }}
              onClick={() => manual(zh ? 'AI 核验暂不可用，由玩家手动确认。' : 'AI check unavailable; confirmed by the player.')}
            >
              {zh ? 'AI 核验暂不可用 —— 手动标记完成' : 'Checking is unavailable — mark it myself'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
