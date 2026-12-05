import { useMemo, useState } from 'react';
import { AlertTriangle, Clock, Link2, Plus, RefreshCw, Sparkles, Trophy, X, Zap, ChevronDown } from 'lucide-react';
import type { Place, QuestBundle, Task } from '../types';
import { PERSONAL_XP } from '../constants';
import { allDone, doneCount, requiredDone, requiredTasks } from '../store';
import { prettyDistance } from '../lib/geo';
import Narration from './Narration';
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
  onPatch: (next: QuestBundle) => void;
  onTaskDone: (task: Task, proof: NonNullable<Task['proof']>) => void;
  onTaskUndo: (task: Task) => void;
  onAddTask: (title: string) => void;
  onDeleteTask: (task: Task) => void;
  onPhoto: (dataUrl: string) => void;
  onUnlock: () => void;
  onRegenerate: () => void;
  onClose: () => void;
  onNote: (m: string, warn?: boolean) => void;
};

const ORIGIN_LABEL: Record<string, string> = {
  'seed-cache': 'cached quest',
  'memory-cache': 'cached quest',
  'gemini-live': 'generated live by Gemini',
};

export default function QuestSheet(p: Props) {
  const { place, bundle } = p;
  const [storyRead, setStoryRead] = useState(false);
  const [newTask, setNewTask] = useState('');

  const groups = useMemo(() => {
    if (!bundle) return { main: [] as Task[], side: [] as Task[] };
    return {
      main: bundle.quest.tasks.filter((t) => t.required),
      side: bundle.quest.tasks.filter((t) => !t.required),
    };
  }, [bundle]);

  const canUnlock = bundle ? requiredDone(bundle.quest) && !p.unlocked : false;

  return (
    <>
      <div className="scrim" onClick={p.onClose} />
      <div className="sheet">
        <button className="sheet-close" onClick={p.onClose} aria-label="Close"><X size={16} /></button>
        <div className="sheet-scroll">
          <div className="quest-kicker">
            <span className="eyebrow">{place.area || place.address?.split(',')[0] || 'Unmapped ground'}</span>
            {p.distanceM != null && <span className="chip">{prettyDistance(p.distanceM)} away</span>}
            {p.simulated && <span className="chip gold">simulated</span>}
          </div>

          {p.loading && (
            <div className="loader">
              <Sparkles size={22} color="var(--gold)" />
              <div className="dots"><i /><i /><i /></div>
              <div className="tiny faint">Gemini is reading up on {place.name} and writing your quest…</div>
            </div>
          )}

          {p.error && !bundle && (
            <div className="verdict fail" style={{ marginTop: 14 }}>
              <div className="verdict-head"><AlertTriangle size={15} color="var(--rose)" /> Could not build a quest here</div>
              <div className="tiny">{p.error}</div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={p.onRegenerate}>
                <RefreshCw size={13} /> Try again
              </button>
            </div>
          )}

          {bundle && (
            <>
              <h2 className="quest-title">{bundle.quest.title}</h2>
              <div className="quest-kicker" style={{ marginBottom: 14 }}>
                <span className="chip">{bundle.quest.difficulty}</span>
                <span className="chip"><Clock size={10} /> {bundle.quest.minutes} min</span>
                <span className="chip gold"><Zap size={10} /> up to {bundle.quest.totalXp} XP</span>
                <span className="chip">{ORIGIN_LABEL[bundle.origin] || bundle.origin}</span>
              </div>

              <p className="quest-intro">{bundle.quest.intro}</p>

              <div className="story">
                <div className="story-head">
                  <span className="eyebrow">Field notes{bundle.grounded ? ' · grounded in search' : ''}</span>
                  <Narration text={bundle.story} onNote={p.onNote} />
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
                          <ChevronDown size={13} /> {hidden > 0 ? `Read on · ${hidden} more` : 'I have read this'}
                        </button>
                      )}
                    </>
                  );
                })()}
                {bundle.sources.length > 0 && (
                  <>
                    <div className="eyebrow" style={{ marginTop: 13 }}>Checked against</div>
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
                  History above is drawn from real sources. The quest framing around it is a game.
                </p>
              </div>

              <div className="task-group-head">
                <h3>Main quest · clears the fog</h3>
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
                  onDone={p.onTaskDone}
                  onUndo={p.onTaskUndo}
                  onPhoto={p.onPhoto}
                  onNote={p.onNote}
                />
              ))}

              <div className="task-group-head">
                <h3>Side challenges · extra XP</h3>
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
                  onDelete={p.onDeleteTask}
                  onPhoto={p.onPhoto}
                  onNote={p.onNote}
                />
              ))}

              <div className="add-row">
                <input
                  className="field"
                  placeholder="Add your own challenge here"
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
                    <div className="verdict-head"><Trophy size={15} color="var(--gold)" /> {allDone(bundle.quest) ? 'Mastered' : 'Unlocked'}</div>
                    <div className="tiny">
                      {doneCount(bundle.quest)} of {bundle.quest.tasks.length} tasks done. The stamp is in your passport.
                      {!allDone(bundle.quest) && ' Finish the side challenges to master this place.'}
                    </div>
                  </div>
                ) : (
                  <button className="btn btn-gold btn-wide" disabled={!canUnlock} onClick={p.onUnlock}>
                    <Trophy size={16} />
                    {canUnlock ? 'Clear the fog and claim the stamp' : `Finish the main quest (${requiredTasks(bundle.quest).filter((t) => t.done).length}/${requiredTasks(bundle.quest).length})`}
                  </button>
                )}
              </div>

              {p.hasGemini && (
                <button className="btn btn-ghost btn-sm btn-wide" style={{ marginTop: 9 }} onClick={p.onRegenerate}>
                  <RefreshCw size={13} /> Regenerate with Gemini
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
