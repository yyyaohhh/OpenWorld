import { useMemo, useState } from 'react';
import { Award, BookMarked, Lock, MapPinned } from 'lucide-react';
import type { Place, Record_, Save } from '../types';
import { achievements } from '../store';
import { levelOf } from '../lib/levels';
import Stamp from './Stamp';
import RecordSheet from './RecordSheet';

type Props = {
  save: Save;
  suggestions: Place[];
  onChangeRecord: (next: Record_) => void;
  onStart: (place: Place) => void;
  onNote: (m: string, warn?: boolean) => void;
};

type GroupBy = 'date' | 'district' | 'category';

export default function Passport({ save, suggestions, onChangeRecord, onStart, onNote }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [groupBy, setGroupBy] = useState<GroupBy>('date');
  const records = useMemo(() => Object.values(save.records).sort((a, b) => b.unlockedAt - a.unlockedAt), [save.records]);
  const lv = levelOf(save.xp);
  const got = achievements(save);

  const groups = useMemo(() => {
    const map = new Map<string, Record_[]>();
    for (const r of records) {
      const key =
        groupBy === 'district' ? r.area || r.address?.split(',').slice(-2, -1)[0]?.trim() || 'Elsewhere'
        : groupBy === 'category' ? r.category
        : new Date(r.unlockedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      map.set(key, [...(map.get(key) || []), r]);
    }
    return [...map.entries()];
  }, [records, groupBy]);

  const districts = new Set(records.map((r) => r.area || 'unknown'));
  const tasks = records.reduce((n, r) => n + r.tasksDone, 0);

  return (
    <div className="pane">
      <div className="pane-inner">
        <div className="passport-cover">
          <BookMarked size={20} color="#f0d089" />
          <h2>EXPLORER'S PASSPORT</h2>
          <div className="eyebrow" style={{ color: '#9eb7a3' }}>{lv.title} · Level {lv.level}</div>
          <div className="pc-stats">
            <div><b>{records.length}</b><span>Places</span></div>
            <div><b>{districts.size}</b><span>Districts</span></div>
            <div><b>{tasks}</b><span>Tasks</span></div>
            <div><b>{save.xp}</b><span>XP</span></div>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="empty">
            <MapPinned size={30} />
            <h3>No stamps yet</h3>
            <p className="tiny">Unlock a place on the map and its stamp is pressed in here.</p>
          </div>
        ) : (
          <>
            <div className="interest-row">
              {(['date', 'district', 'category'] as GroupBy[]).map((g) => (
                <button key={g} className={`interest ${groupBy === g ? 'on' : ''}`} onClick={() => setGroupBy(g)}>
                  by {g}
                </button>
              ))}
            </div>

            {groups.map(([label, rs]) => (
              <div key={label}>
                <div className="group-label">{label}</div>
                <div className="stamp-grid">
                  {rs.map((r) => (
                    <button key={r.placeId} className="stamp-cell" onClick={() => setOpen(r.placeId)} title={r.name}>
                      <Stamp placeId={r.placeId} category={r.category} name={r.name} size={100} date={r.unlockedAt} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {suggestions.length > 0 && (
          <>
            <div className="group-label">Waiting to be stamped</div>
            <div className="stamp-grid">
              {suggestions.slice(0, 6).map((s) => (
                <button key={s.placeId} className="stamp-cell locked" onClick={() => onStart(s)}>
                  <Lock size={15} />
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="group-label">Achievements</div>
        {got.map((a) => (
          <div key={a.id} className="task" style={{ opacity: a.got ? 1 : 0.6 }}>
            <div className="task-row">
              <span className="tick" style={a.got ? { background: 'var(--gold)', borderColor: 'var(--gold)', color: 'var(--ink-900)' } : undefined}>
                <Award size={12} strokeWidth={2.6} />
              </span>
              <span className="task-main">
                <span className="task-title">{a.name}</span>
                <span className="task-desc">{a.hint}</span>
              </span>
              <span className="xp-tag">{a.progress}</span>
            </div>
          </div>
        ))}
      </div>

      {open && save.records[open] && (
        <RecordSheet
          record={save.records[open]}
          onChange={onChangeRecord}
          onClose={() => setOpen(null)}
          onNote={onNote}
        />
      )}
    </div>
  );
}
