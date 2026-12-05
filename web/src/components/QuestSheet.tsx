import { useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, Link2, Navigation, Plus, RefreshCw, Sparkles, Trash2, Trophy, X } from 'lucide-react';
import type { Place, QuestBundle, Task } from '../types';
import { PERSONAL_XP } from '../constants';
import { allDone, doneCount, requiredDone, requiredTasks, resolvePlaceGeo } from '../store';
import { prettyDistance } from '../lib/geo';
import { LangSwitch, useI18n } from '../i18n';
import Narration from './Narration';
import PhotoGuide from './PhotoGuide';
import TaskItem from './TaskItem';

type Props = {
  place: Place;
  bundle: QuestBundle | null;
  loading: boolean;
  error: string | null;
  distanceM: number | null;
  arrivalRadiusM: number;
  unlocked: boolean;
  hasGemini: boolean;
  simulated: boolean;
  onTeleportDemo?: () => void;
  onPatch: (next: QuestBundle) => void;
  onTaskDone: (task: Task, proof: NonNullable<Task['proof']>) => void;
  onTaskUndo: (task: Task) => void;
  onAddTask: (title: string) => void;
  onEditTask: (task: Task, title: string) => void;
  onDeleteTask: (task: Task) => void;
  onPhoto: (dataUrl: string) => void;
  onUnlock: () => void;
  onRegenerate: () => void;
  onRemoveQuest?: () => void;
  onClose: () => void;
  onNote: (m: string, warn?: boolean) => void;
};

const ORIGIN_LABEL_EN: Record<string, string> = {
  'seed-cache': 'curated quest',
  'memory-cache': 'cached quest',
  'gemini-live': 'generated live by Gemini',
  'atlas-fallback': 'field survey',
};

const ORIGIN_LABEL_ZH: Record<string, string> = {
  'seed-cache': '精选考据任务',
  'memory-cache': '已缓存任务',
  'gemini-live': 'Gemini 实时生成',
  'atlas-fallback': '实地踏勘模式',
};

const DIFF_ZH: Record<string, string> = {
  easy: '轻松漫步',
  standard: '标准探索',
  expedition: '深度远征',
};

export default function QuestSheet(p: Props) {
  const { place, bundle } = p;
  const { lang, zh, placeName, placeArea, placeCity, placeCountry } = useI18n();
  const [storyRead, setStoryRead] = useState(false);
  const [newTask, setNewTask] = useState('');

  const geo = resolvePlaceGeo(place);
  const dispName = placeName(place);
  const dispArea = placeArea(place);
  const dispCity = placeCity({ ...place, city: geo.city });
  const dispCountry = placeCountry({ ...place, country: geo.country, countryCode: geo.countryCode });
  const kickerLoc =
    [dispArea, dispCity, dispCountry]
      .filter(
        (v, i, a) =>
          v &&
          v !== 'Unknown City' &&
          v !== 'Unknown Country' &&
          v !== '未知城市' &&
          v !== '未知国家' &&
          a.indexOf(v) === i
      )
      .join(zh ? ' · ' : ', ') ||
    place.address?.split(',')[0] ||
    (zh ? '未知探索坐标' : 'Unmapped ground');

  const groups = useMemo(() => {
    if (!bundle) return { main: [] as Task[], side: [] as Task[] };
    return {
      main: bundle.quest.tasks.filter((t) => t.required),
      side: bundle.quest.tasks.filter((t) => !t.required),
    };
  }, [bundle]);

  const canUnlock = bundle ? requiredDone(bundle.quest) && !p.unlocked : false;
  const farInDemo = p.simulated && p.distanceM != null && p.distanceM > p.arrivalRadiusM && p.onTeleportDemo;

  return (
    <>
      <div className="scrim" onClick={p.onClose} />
      <div className="sheet">
        <button className="sheet-close" onClick={p.onClose} aria-label={zh ? '关闭面板' : 'Close'}>
          <X size={16} />
        </button>
        <div className="sheet-scroll">
          <div className="sheet-topbar">
            <span className="meta-ledger">
              {kickerLoc}
              {place.unescoRef ? (zh ? ` · 世界遗产 #${place.unescoRef}` : ` · UNESCO #${place.unescoRef}`) : ''}
              {place.iata ? ` · ${place.iata}` : ''}
              {p.distanceM != null ? (zh ? ` · 距此 ${prettyDistance(p.distanceM, lang)}` : ` · ${prettyDistance(p.distanceM, lang)} away`) : ''}
              {p.simulated ? (zh ? ' · 模拟漫游' : ' · Simulated') : ''}
            </span>
            <span className="sheet-topbar-actions">
              {p.onRemoveQuest && !p.unlocked && (
                <button
                  type="button"
                  className="sheet-remove-icon"
                  onClick={p.onRemoveQuest}
                  aria-label={zh ? '移除此探索任务' : 'Remove this quest'}
                  title={zh ? '移除此探索任务' : 'Remove this quest'}
                >
                  <Trash2 size={14} />
                </button>
              )}
              <LangSwitch />
            </span>
          </div>

          {farInDemo && (
            <button className="btn btn-sm" style={{ marginBottom: 12 }} onClick={p.onTeleportDemo}>
              <Navigation size={13} />{' '}
              {zh ? `模拟空降至 ${dispName}（演示模式）` : `Simulate standing at ${dispName} (Demo)`}
            </button>
          )}

          {p.loading && (
            <div className="loader">
              <Sparkles size={22} color="var(--gold)" />
              <div className="dots"><i /><i /><i /></div>
              <div className="tiny faint">
                {zh
                  ? `Gemini 正在考证「${dispName}」的历史细节并生成专属任务…`
                  : `Gemini is reading up on ${dispName} and writing your quest…`}
              </div>
            </div>
          )}

          {p.error && !bundle && (
            <div className="verdict fail" style={{ marginTop: 14 }}>
              <div className="verdict-head">
                <AlertTriangle size={15} color="var(--rose)" />{' '}
                {zh ? '暂时无法生成此地任务' : 'Could not build a quest here'}
              </div>
              <div className="tiny">{p.error}</div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={p.onRegenerate}>
                <RefreshCw size={13} /> {zh ? '重试' : 'Try again'}
              </button>
            </div>
          )}

          {bundle && (
            <>
              <h2 className="quest-title">{bundle.quest.title}</h2>
              <p className="meta-ledger" style={{ margin: '0 0 12px' }}>
                {zh ? DIFF_ZH[bundle.quest.difficulty] || bundle.quest.difficulty : bundle.quest.difficulty}
                {' · '}
                {bundle.quest.minutes} {zh ? '分钟' : 'min'}
                {' · '}
                <strong style={{ color: 'var(--gold)' }}>
                  {zh ? `最高 ${bundle.quest.totalXp} XP` : `Up to ${bundle.quest.totalXp} XP`}
                </strong>
                {' · '}
                {(zh ? ORIGIN_LABEL_ZH[bundle.origin] : ORIGIN_LABEL_EN[bundle.origin]) || bundle.origin}
              </p>

              <p className="quest-intro">{bundle.quest.intro}</p>

              <div className="story">
                <div className="story-head">
                  <h3 className="story-heading">
                    {zh
                      ? `实地历史考据${bundle.grounded ? '（史料核证）' : ''}`
                      : `Historical field notes${bundle.grounded ? ' (grounded)' : ''}`}
                  </h3>
                  <Narration text={bundle.story} hasGemini={p.hasGemini} onNote={p.onNote} />
                </div>
                {(() => {
                  const paras = bundle.story.split(/\n{2,}/).filter(Boolean);
                  const shown = storyRead ? paras : paras.slice(0, 1);
                  const hidden = paras.length - shown.length;
                  return (
                    <>
                      {shown.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                      {!storyRead && (
                        <button className="btn btn-ghost btn-sm" style={{ marginTop: 4 }} onClick={() => setStoryRead(true)}>
                          <ChevronDown size={13} />{' '}
                          {hidden > 0
                            ? zh
                              ? `展开全文 · 还有 ${hidden} 段`
                              : `Read on · ${hidden} more`
                            : zh
                              ? '我已阅读完毕'
                              : 'I have read this'}
                        </button>
                      )}
                    </>
                  );
                })()}
                {bundle.sources.length > 0 && (
                  <>
                    <div className="meta-ledger" style={{ marginTop: 13 }}>
                      {zh ? '史料参考来源' : 'Checked against'}
                    </div>
                    <div className="sources">
                      {bundle.sources.map((s) => (
                        <a key={s.uri} href={s.uri} target="_blank" rel="noreferrer noopener">
                          <Link2 size={10} /> {s.title}
                        </a>
                      ))}
                    </div>
                  </>
                )}
                <p className="tiny faint" style={{ margin: '11px 0 0' }}>
                  {zh
                    ? '上方历史与风物考据均源自真实史料；下方的探索挑战为游戏化体验设计。'
                    : 'History above is drawn from real sources. The quest framing around it is a game.'}
                </p>
              </div>

              <PhotoGuide
                place={place}
                spots={bundle.quest.photoSpots}
                arrived={p.distanceM != null && p.distanceM <= p.arrivalRadiusM * 2}
                existingTaskTitles={bundle.quest.tasks.map((t) => t.title)}
                onAddChallenge={(title) => {
                  p.onAddTask(title);
                  p.onNote(
                    zh
                      ? `已加入机位打卡挑战 · 完成后奖励 +${PERSONAL_XP} XP`
                      : `Added photo challenge · +${PERSONAL_XP} XP when done`
                  );
                }}
              />

              <div className="task-group-head">
                <h3>{zh ? '主线任务 · 完成后驱散迷雾' : 'Main quest · clears the fog'}</h3>
                <span className="tiny faint">
                  {requiredTasks(bundle.quest).filter((t) => t.done).length}/{requiredTasks(bundle.quest).length}
                </span>
              </div>
              {groups.main.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  place={place}
                  distanceM={p.distanceM}
                  arrivalRadiusM={p.arrivalRadiusM}
                  storyRead={storyRead}
                  onTeleportDemo={farInDemo ? p.onTeleportDemo : undefined}
                  onDone={p.onTaskDone}
                  onUndo={p.onTaskUndo}
                  onPhoto={p.onPhoto}
                  onNote={p.onNote}
                />
              ))}

              <div className="task-group-head">
                <h3>{zh ? '选做与个人挑战 · 额外经验奖励' : 'Optional & personal challenges · extra XP'}</h3>
                <span className="tiny faint">{groups.side.filter((t) => t.done).length}/{groups.side.length}</span>
              </div>
              {groups.side.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  place={place}
                  distanceM={p.distanceM}
                  arrivalRadiusM={p.arrivalRadiusM}
                  storyRead={storyRead}
                  onDone={p.onTaskDone}
                  onUndo={p.onTaskUndo}
                  onEdit={p.onEditTask}
                  onDelete={p.onDeleteTask}
                  onPhoto={p.onPhoto}
                  onNote={p.onNote}
                />
              ))}

              <div className="add-row">
                <input
                  className="field"
                  placeholder={
                    zh
                      ? '添加你的专属小目标（如：尝一道当地小吃、速写一处建筑细节）…'
                      : 'Add a personal challenge (e.g. try a local dish, sketch a detail)…'
                  }
                  value={newTask}
                  maxLength={90}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newTask.trim()) { p.onAddTask(newTask.trim()); setNewTask(''); }
                  }}
                />
                <button
                  className="btn btn-sm"
                  disabled={!newTask.trim()}
                  onClick={() => { p.onAddTask(newTask.trim()); setNewTask(''); }}
                >
                  <Plus size={14} /> +{PERSONAL_XP}
                </button>
              </div>

              <div style={{ marginTop: 20 }}>
                {p.unlocked ? (
                  <div className="verdict pass">
                    <div className="verdict-head">
                      <Trophy size={15} color="var(--gold)" />{' '}
                      {allDone(bundle.quest) ? (zh ? '完美精通' : 'Mastered') : zh ? '已解锁' : 'Unlocked'}
                    </div>
                    <div className="tiny">
                      {zh
                        ? `已完成 ${doneCount(bundle.quest)} / ${bundle.quest.tasks.length} 项任务，专属印章已收入你的探索护照。${
                            !allDone(bundle.quest) ? ' 继续完成全部选做与个人挑战即可达成「精通」。' : ''
                          }`
                        : `${doneCount(bundle.quest)} of ${bundle.quest.tasks.length} tasks done. The stamp is in your passport.${
                            !allDone(bundle.quest) ? ' Finish the optional & personal challenges to master this location.' : ''
                          }`}
                    </div>
                  </div>
                ) : (
                  <button className="btn btn-gold btn-wide" disabled={!canUnlock} onClick={p.onUnlock}>
                    <Trophy size={16} />
                    {canUnlock
                      ? zh
                        ? '拨开战争迷雾 · 盖下专属印章'
                        : 'Clear the fog and claim the stamp'
                      : zh
                        ? `请先完成主线任务 (${requiredTasks(bundle.quest).filter((t) => t.done).length}/${requiredTasks(bundle.quest).length})`
                        : `Finish the main quest (${requiredTasks(bundle.quest).filter((t) => t.done).length}/${requiredTasks(bundle.quest).length})`}
                  </button>
                )}
              </div>

              {(p.hasGemini || (p.onRemoveQuest && !p.unlocked)) && (
                <div className="quest-foot-actions">
                  {p.hasGemini && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={p.onRegenerate}>
                      <RefreshCw size={13} /> {zh ? '重新生成任务' : 'Regenerate quest'}
                    </button>
                  )}
                  {p.onRemoveQuest && !p.unlocked && (
                    <button type="button" className="btn btn-danger-ghost btn-sm" onClick={p.onRemoveQuest}>
                      <Trash2 size={13} /> {zh ? '移除此探索任务' : 'Remove quest'}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
