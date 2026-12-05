import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, RotateCcw, Square, X } from 'lucide-react';
import type { Record_ } from '../types';
import { getQuest, sendJournal } from '../api';
import { resolvePlaceGeo } from '../store';
import { startRecording, type Recorder } from '../lib/media';
import { LangSwitch, localizeQuestTitle, useI18n } from '../i18n';
import Narration from './Narration';
import PhotoGuide from './PhotoGuide';
import Stamp from './Stamp';

type Props = {
  record: Record_;
  onChange: (next: Record_) => void;
  onReplayStamp?: (record: Record_) => void;
  onClose: () => void;
  onNote: (m: string, warn?: boolean) => void;
};

/** The passport page for one place: the stamp, city & country, story, photos, and personal journal. */
export default function RecordSheet({ record, onChange, onReplayStamp, onClose, onNote }: Props) {
  const { lang, zh, placeName, placeArea, placeCity, placeCountry } = useI18n();
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [localizedCopy, setLocalizedCopy] = useState<{ questTitle: string; story: string } | null>(null);
  const recRef = useRef<Recorder | null>(null);

  const geo = resolvePlaceGeo(record);
  const dispName = placeName(record);
  const dispArea = placeArea(record);
  const dispCity = placeCity({ ...record, city: geo.city });
  const dispCountry = placeCountry({ ...record, country: geo.country, countryCode: geo.countryCode });
  const locLine = [dispArea, dispCity, dispCountry]
    .filter(
      (v, i, a) =>
        v &&
        v !== 'Unknown City' &&
        v !== 'Unknown Country' &&
        v !== '未知城市' &&
        v !== '未知国家' &&
        a.indexOf(v) === i
    )
    .join(zh ? ' · ' : ', ');

  // Keep seeded passport records bilingual when toggling 中 / EN
  useEffect(() => {
    if (!record.placeId.startsWith('seed:')) {
      setLocalizedCopy(null);
      return;
    }
    let cancelled = false;
    void getQuest(
      {
        placeId: record.placeId,
        name: record.name,
        nameZh: record.nameZh,
        lat: record.lat,
        lng: record.lng,
        city: record.city,
        country: record.country,
        countryCode: record.countryCode,
        category: record.category,
        iata: record.iata,
        unescoRef: record.unescoRef,
      },
      { interests: [], minutes: 30, history: [] },
      false,
      lang
    )
      .then((b) => {
        if (!cancelled) setLocalizedCopy({ questTitle: b.quest.title, story: b.story });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [record.placeId, lang]);

  const toggle = async () => {
    if (recording) {
      setRecording(false);
      setBusy(true);
      try {
        const clip = await recRef.current!.stop();
        const out = await sendJournal({ data: clip.data, mimeType: clip.mimeType }, dispName, lang);
        if (!out.caption && !out.transcript) {
          onNote(zh ? '未能识别出清晰语音，请靠近麦克风重试' : 'Could not make out any speech', true);
        } else {
          onChange({ ...record, voice: out, note: record.note || out.transcript });
        }
      } catch (e) {
        onNote((e as Error).message || (zh ? '无法解析这段语音记录' : 'Could not read that recording'), true);
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      recRef.current = await startRecording();
      setRecording(true);
    } catch {
      onNote(zh ? '录制语音随笔需要开启麦克风权限' : 'Microphone permission is needed to leave a spoken note', true);
    }
  };

  const shownQuestTitle = localizeQuestTitle(localizedCopy?.questTitle || record.questTitle, zh);
  const shownStory = localizedCopy?.story || record.story;

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet record-sheet">
        <button className="sheet-close" onClick={onClose} aria-label={zh ? '关闭' : 'Close'}><X size={16} /></button>
        <div className="sheet-scroll">
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
            <Stamp
              placeId={record.placeId}
              category={record.category}
              name={dispName}
              nameZh={record.nameZh}
              city={record.city || geo.city}
              countryCode={record.countryCode || geo.countryCode}
              iata={record.iata}
              unescoRef={record.unescoRef}
              photo={record.photos?.[0]}
              lat={record.lat}
              lng={record.lng}
              size={94}
              date={record.unlockedAt}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <h2>{dispName}</h2>
              <div className="rs-meta">
                {locLine ? `${locLine} · ` : ''}
                {new Date(record.unlockedAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </div>
              <p className="rs-meta" style={{ marginTop: 6 }}>
                {[
                  record.unescoRef ? (zh ? `世界遗产 #${record.unescoRef}` : `UNESCO #${record.unescoRef}`) : null,
                  record.iata ? record.iata : null,
                  `${record.xp} XP`,
                  zh ? `${record.tasksDone}/${record.tasksTotal} 项挑战` : `${record.tasksDone}/${record.tasksTotal} tasks`,
                  record.mastered ? (zh ? '完美精通' : 'Mastered') : zh ? '已解锁' : 'Explored',
                  record.simulated ? (zh ? '模拟漫游' : 'Simulated') : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 9, flexWrap: 'wrap', alignItems: 'center' }}>
                {onReplayStamp && (
                  <button className="btn btn-sm" onClick={() => onReplayStamp(record)}>
                    <RotateCcw size={12} /> {zh ? '重放 3D 盖章' : '3D Stamp Press'}
                  </button>
                )}
                <LangSwitch />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="rs-meta">{shownQuestTitle}</div>
            {shownStory && <Narration text={shownStory} onNote={onNote} />}
          </div>
          <hr />

          <div className="rs-story">
            {shownStory.split(/\n{2,}/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>

          {record.sources?.length > 0 && (
            <div className="sources" style={{ marginTop: 4 }}>
              {record.sources.map((s) => (
                <a key={s.uri} href={s.uri} target="_blank" rel="noreferrer noopener">{s.title}</a>
              ))}
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <PhotoGuide
              place={{
                placeId: record.placeId,
                name: record.name,
                nameZh: record.nameZh,
                city: record.city,
                cityZh: record.cityZh,
                country: record.country,
                countryZh: record.countryZh,
                category: record.category,
                iata: record.iata,
                unescoRef: record.unescoRef,
                lat: record.lat,
                lng: record.lng,
              }}
              spots={record.photoSpots}
            />
          </div>

          {record.photos.length > 0 && (
            <>
              <hr />
              <div className="rs-meta" style={{ marginBottom: 9 }}>{zh ? '你的现场实拍' : 'Your photographs'}</div>
              <div className="photo-strip">
                {record.photos.map((src, i) => <img key={i} src={src} alt={dispName} />)}
              </div>
            </>
          )}

          <hr />
          <div className="rs-meta" style={{ marginBottom: 9 }}>{zh ? '个人手记与旅途回忆' : 'Personal notes & memories'}</div>

          {record.voice?.caption && (
            <p style={{ fontFamily: 'var(--serif)', fontSize: 18, fontStyle: 'italic', margin: '0 0 10px' }}>
              “{record.voice.caption}”
              <span className="rs-meta" style={{ display: 'block', fontStyle: 'normal', marginTop: 4 }}>
                {zh
                  ? `现场语音手记 · 语调${record.voice.mood || '沉静'}`
                  : `spoken aloud · sounded ${record.voice.mood || 'thoughtful'}`}
              </span>
            </p>
          )}

          <textarea
            className="field"
            rows={3}
            placeholder={
              zh
                ? '写下你在此地的独家记忆，或点击下方麦克风口述留声…'
                : 'Write down a memory from this place, or hold the mic and say it out loud.'
            }
            value={record.note}
            onChange={(e) => onChange({ ...record, note: e.target.value.slice(0, 1200) })}
          />
          <button className="btn btn-sm" style={{ marginTop: 9 }} disabled={busy} onClick={toggle}>
            {busy ? (
              <>
                <Loader2 size={14} className="spin" /> {zh ? 'AI 正在转录语音…' : 'AI is listening…'}
              </>
            ) : recording ? (
              <>
                <Square size={12} /> {zh ? '停止并保存语音手记' : 'Stop and keep it'}
              </>
            ) : (
              <>
                <Mic size={14} /> {zh ? '语音口述回忆' : 'Say it out loud'}
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
