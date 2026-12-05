import { useState } from 'react';
import {
  Camera, Compass, Flower2, Landmark, Loader2, MapPin, Moon, Navigation, ScrollText, Sun, Trees, Waves,
} from 'lucide-react';
import type { Place } from '../types';

type Props = {
  demoLocations: Place[];
  onUseGps: () => void;
  onUseDemo: (place: Place) => void;
  gpsState: 'idle' | 'asking' | 'denied';
  onResetDemo?: () => void;
  canDismiss?: boolean;
  onDismiss?: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
};

const PLACE_ICON: Record<string, typeof MapPin> = {
  history: Landmark,
  culture: ScrollText,
  nature: Trees,
  sacred: Flower2,
  landmark: Waves,
};

/**
 * Judges open the deployed link from wherever they are, so Demo Mode is the front door
 * and real GPS is the opt-in. Three pictures instead of three paragraphs.
 */
export default function Splash({
  demoLocations, onUseGps, onUseDemo, gpsState, onResetDemo, canDismiss, onDismiss, theme, onToggleTheme,
}: Props) {
  const [picking, setPicking] = useState(false);

  return (
    <div className="splash">
      <button className="tool splash-theme" onClick={onToggleTheme} aria-label="Switch theme">
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="splash-in">
        <Compass size={36} color="var(--gold)" />
        <h1>The last unmapped place is <em>where you live</em>.</h1>

        <div className="rule-row">
          <div className="rule">
            <span className="rule-ico"><Navigation size={17} /></span>
            <b>Go</b>
            <span>somewhere real</span>
          </div>
          <span className="rule-arrow" aria-hidden>→</span>
          <div className="rule">
            <span className="rule-ico"><Camera size={17} /></span>
            <b>Prove it</b>
            <span>AI checks your photo</span>
          </div>
          <span className="rule-arrow" aria-hidden>→</span>
          <div className="rule">
            <span className="rule-ico gold"><Compass size={17} /></span>
            <b>Unlock</b>
            <span>the fog clears</span>
          </div>
        </div>

        <div className="or"><MapPin size={11} /> start standing here</div>

        <div className="pick-list">
          {demoLocations.map((d) => {
            const Icon = PLACE_ICON[d.category || 'landmark'] || MapPin;
            return (
              <button key={d.placeId} className="pick" onClick={() => onUseDemo(d)}>
                <span className="pick-ico"><Icon size={17} /></span>
                <span style={{ minWidth: 0 }}>
                  <b>{d.name}</b>
                  <span>{d.area}</span>
                </span>
                <span className="pick-go" aria-hidden>→</span>
              </button>
            );
          })}
        </div>

        <button className="btn btn-gold btn-wide" style={{ marginTop: 14 }} onClick={() => { setPicking(true); onUseGps(); }}>
          {gpsState === 'asking' || picking ? <><Loader2 size={15} className="spin" /> Finding you…</> : <><Navigation size={15} /> Use my real location</>}
        </button>

        {gpsState === 'denied' && (
          <p className="tiny faint" style={{ marginTop: 10, textAlign: 'center' }}>Location blocked — pick a landmark above.</p>
        )}

        <div className="splash-foot">
          {onResetDemo && <button className="btn btn-ghost btn-sm" onClick={onResetDemo}>Reset demo</button>}
          {canDismiss && <button className="btn btn-ghost btn-sm" onClick={onDismiss}>Back to map</button>}
        </div>

        <p className="tiny faint" style={{ marginTop: 14, textAlign: 'center' }}>
          Demo progress is saved separately and labelled simulated.
        </p>
      </div>
    </div>
  );
}
