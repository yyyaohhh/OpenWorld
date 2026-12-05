import { useEffect, useState } from 'react';
import { Clock, Compass, Flower2, Landmark, MapPin, RefreshCw, ScrollText, Sparkles, Trees, Waves, Zap } from 'lucide-react';
import type { Place, Save } from '../types';
import { BUCKETS, INTERESTS } from '../constants';
import { recommend } from '../api';
import { prettyDistance } from '../lib/geo';

/** A place with no Places photo still deserves a face. */
const CATEGORY_ICON: Record<string, typeof MapPin> = {
  history: Landmark,
  culture: ScrollText,
  nature: Trees,
  sacred: Flower2,
  landmark: Waves,
};

type Pick_ = Place & { bucket: string; hook: string; reason: string; minutes: number };

type Props = {
  at: { lat: number; lng: number };
  save: Save;
  onStart: (place: Place) => void;
  onInterests: (next: string[]) => void;
  onMinutes: (n: number) => void;
  onNote: (m: string, warn?: boolean) => void;
};

export default function Discover({ at, save, onStart, onInterests, onMinutes, onNote }: Props) {
  const [picks, setPicks] = useState<Pick_[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [origin, setOrigin] = useState<string>('');

  const fetchPicks = async () => {
    setBusy(true);
    try {
      const out = await recommend(at.lat, at.lng, Object.keys(save.records), {
        interests: save.interests,
        minutes: save.minutes,
        history: Object.values(save.records).map((r) => r.name),
      });
      setPicks(out.picks as Pick_[]);
      setOrigin(out.origin || '');
      if (out.note) onNote(out.note);
    } catch (e) {
      onNote((e as Error).message || 'Could not fetch recommendations', true);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { void fetchPicks(); }, [at.lat, at.lng]);

  const toggle = (i: string) =>
    onInterests(save.interests.includes(i) ? save.interests.filter((x) => x !== i) : [...save.interests, i]);

  const byBucket = BUCKETS.map((b) => ({ ...b, items: (picks || []).filter((p) => p.bucket === b.id) })).filter((b) => b.items.length);

  return (
    <div className="pane">
      <div className="pane-inner">
        <div className="pane-head">
          <span className="eyebrow">Where next</span>
          <h1>Discover</h1>
          <p className="muted tiny" style={{ margin: 0 }}>
            Real places from Google Places, chosen for you by Gemini. Nothing here is invented.
          </p>
        </div>

        <span className="eyebrow">What are you into</span>
        <div className="interest-row" style={{ marginTop: 8 }}>
          {INTERESTS.map((i) => (
            <button key={i} className={`interest ${save.interests.includes(i) ? 'on' : ''}`} onClick={() => toggle(i)}>
              {i}
            </button>
          ))}
        </div>

        <span className="eyebrow">How long have you got</span>
        <div className="interest-row" style={{ marginTop: 8 }}>
          {[20, 30, 60, 120].map((m) => (
            <button key={m} className={`interest ${save.minutes === m ? 'on' : ''}`} onClick={() => onMinutes(m)}>
              {m < 60 ? `${m} min` : `${m / 60} hr`}
            </button>
          ))}
        </div>

        <button className="btn btn-sm" style={{ marginBottom: 18 }} disabled={busy} onClick={fetchPicks}>
          <RefreshCw size={13} className={busy ? 'spin' : ''} /> {busy ? 'Thinking…' : 'Re-plan my day'}
        </button>

        {busy && !picks && (
          <div className="loader">
            <Sparkles size={20} color="#d9b35c" />
            <div className="dots"><i /><i /><i /></div>
            <div className="tiny faint">Reading what is around you…</div>
          </div>
        )}

        {picks && picks.length === 0 && (
          <div className="empty">
            <Compass size={28} />
            <h3>Nothing left nearby</h3>
            <p className="tiny">Everything within range is already unlocked. Travel further, or revisit to master a place.</p>
          </div>
        )}

        {byBucket.map((b) => (
          <div key={b.id}>
            <div className="group-label">{b.label}</div>
            {b.items.map((p) => (
              <button key={p.placeId} className="rec" onClick={() => onStart(p)}>
                <span className="rec-thumb">
                  {p.photo
                    ? <img src={`/api/places/photo?name=${encodeURIComponent(p.photo)}&w=200`} alt="" loading="lazy" />
                    : (() => { const I = CATEGORY_ICON[p.category || ''] || MapPin; return <I size={20} />; })()}
                </span>
                <span style={{ minWidth: 0, flex: 1 }}>
                  <h4>{p.name}</h4>
                  <span className="rec-hook">{p.hook}</span>
                  {p.reason && <span className="rec-why">{p.reason}</span>}
                  <span className="rec-foot">
                    <span>{prettyDistance(p.distance)}</span>
                    <span><Clock size={9} style={{ verticalAlign: -1 }} /> {p.minutes} min</span>
                    <span style={{ color: '#d9b35c' }}><Zap size={9} style={{ verticalAlign: -1 }} /> ~{90 + p.minutes} XP</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        ))}

        <p className="tiny faint" style={{ marginTop: 20, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
          Place data powered by Google. Places are fetched live and not stored beyond the place
          id of somewhere you unlocked.
        </p>

        {origin === 'distance-only' && (
          <p className="tiny faint" style={{ marginTop: 14 }}>
            Sorted by distance only — no Gemini key on the server, so these are not personalised.
          </p>
        )}
      </div>
    </div>
  );
}
