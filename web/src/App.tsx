import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked, CheckCircle2, Compass, Crosshair, Globe2, Moon, ScrollText, Sparkles, Sun, Trophy, TriangleAlert,
} from 'lucide-react';

import type { Config, LatLng, Mode, Place, QuestBundle, Record_, Save, Task } from './types';
import { COMPLETION_BONUS, PERSONAL_XP } from './constants';
import * as api from './api';
import {
  addTask, allDone, doneCount, load, makeRecord, payOut, removeTask, requiredDone, requiredTasks, resetMode,
  save as persist, setTask, type Store,
} from './store';
import { metres } from './lib/geo';
import { thumbnail } from './lib/media';
import { levelOf } from './lib/levels';
import MapView from './components/MapView';
import QuestSheet from './components/QuestSheet';
import Passport from './components/Passport';
import Discover from './components/Discover';
import Splash from './components/Splash';
import Stamp from './components/Stamp';

type Tab = 'world' | 'quests' | 'passport' | 'discover';
type Toast = { id: number; text: string; warn?: boolean };

const MODE_KEY = 'terra-incognita/mode';
const SPOT_KEY = 'terra-incognita/spot';
const THEME_KEY = 'terra-incognita/theme';

type Theme = 'dark' | 'light';

/** The simulated standing point, so a reload mid-demo does not teleport you. */
const loadSpot = (): LatLng | null => {
  try {
    const raw = localStorage.getItem(SPOT_KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && Number.isFinite(v.lat) && Number.isFinite(v.lng) ? v : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [config, setConfig] = useState<Config | null>(null);
  const [store, setStore] = useState<Store>(() => load());
  const [mode, setMode] = useState<Mode | null>(() => (localStorage.getItem(MODE_KEY) as Mode) || null);
  const [centre, setCentre] = useState<LatLng | null>(() => (localStorage.getItem(MODE_KEY) === 'demo' ? loadSpot() : null));
  const [gpsState, setGpsState] = useState<'idle' | 'asking' | 'denied'>('idle');
  // Returning players go straight back to their map; first-timers meet Demo Mode.
  const [splash, setSplash] = useState(() => !localStorage.getItem(MODE_KEY));
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_KEY) as Theme | null;
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#efe8d8' : '#0a1018');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const [tab, setTab] = useState<Tab>('world');
  const [places, setPlaces] = useState<Place[]>([]);
  const [selected, setSelected] = useState<Place | null>(null);
  const [bundle, setBundle] = useState<QuestBundle | null>(null);
  const [questLoading, setQuestLoading] = useState(false);
  const [questError, setQuestError] = useState<string | null>(null);

  const [reveal, setReveal] = useState<{ placeId: string; at: number } | null>(null);
  const [veil, setVeil] = useState<Record_ | null>(null);
  const [recentreToken, setRecentre] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const lastFetch = useRef<LatLng | null>(null);
  /** Photos verified before the place is unlocked, waiting for a record to live in. */
  const pendingPhotos = useRef<Record<string, string[]>>({});

  const save: Save = store[mode ?? 'demo'];

  const note = useCallback((text: string, warn = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, warn }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const mutate = useCallback(
    (fn: (s: Save) => Save) => {
      setStore((prev) => {
        const m = (localStorage.getItem(MODE_KEY) as Mode) || 'demo';
        const next = { ...prev, [m]: fn(prev[m]) } as Store;
        persist(next);
        return next;
      });
    },
    []
  );

  /* ---------------- config ---------------- */
  useEffect(() => {
    api.getConfig().then(setConfig).catch(() => note('Could not reach the server', true));
  }, [note]);

  /* ---------------- position ---------------- */
  useEffect(() => {
    if (mode !== 'real') return;
    if (!navigator.geolocation) { setGpsState('denied'); return; }
    setGpsState('asking');
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsState('idle');
        setCentre({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => { setGpsState('denied'); note('Location is blocked. Demo mode still works.', true); },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [mode, note]);

  /* ---------------- nearby places ---------------- */
  useEffect(() => {
    if (!centre) return;
    const prev = lastFetch.current;
    if (prev && metres(prev, centre) < 400) return;
    lastFetch.current = centre;
    api.getNearby(centre.lat, centre.lng, 4000)
      .then((r) => setPlaces(r.places))
      .catch(() => note('Could not load nearby places', true));
  }, [centre, note]);

  /** Everything the map should draw: discovered POIs, demo landmarks and anything unlocked. */
  const mapPlaces = useMemo(() => {
    const byId = new Map<string, Place>();
    for (const p of config?.demoLocations || []) byId.set(p.placeId, p);
    for (const p of places) byId.set(p.placeId, p);
    for (const r of Object.values(save.records)) {
      byId.set(r.placeId, { placeId: r.placeId, name: r.name, lat: r.lat, lng: r.lng, area: r.area, address: r.address, category: r.category });
    }
    return [...byId.values()];
  }, [places, config?.demoLocations, save.records]);

  /* ---------------- opening a place ---------------- */
  const openPlace = useCallback(
    async (place: Place, fresh = false) => {
      setSelected(place);
      setTab('world');
      setQuestError(null);

      const cached = save.active[place.placeId];
      if (cached && !fresh) { setBundle(cached); return; }

      setBundle(null);
      setQuestLoading(true);
      try {
        const out = await api.getQuest(
          place,
          { interests: save.interests, minutes: save.minutes, history: Object.values(save.records).map((r) => r.name) },
          fresh
        );
        setBundle(out);
        mutate((s) => ({ ...s, active: { ...s.active, [place.placeId]: out } }));
      } catch (e) {
        setQuestError((e as Error).message);
      } finally {
        setQuestLoading(false);
      }
    },
    [save.active, save.interests, save.minutes, save.records, mutate]
  );

  const patchBundle = useCallback(
    (next: QuestBundle) => {
      setBundle(next);
      if (selected) mutate((s) => ({ ...s, active: { ...s.active, [selected.placeId]: next } }));
    },
    [selected, mutate]
  );

  /* ---------------- task completion ---------------- */
  const onTaskDone = useCallback(
    (task: Task, proof: NonNullable<Task['proof']>) => {
      if (!bundle || !selected) return;
      const next = setTask(bundle, task.id, { done: true, proof });
      patchBundle(next);
      mutate((s) => {
        const { save: paid, paid: amount } = payOut(s, selected.placeId, task.id, task.xp);
        if (amount) note(`+${amount} XP · ${task.title}`);
        // keep the record's task counters honest if the place is already unlocked
        const rec = paid.records[selected.placeId];
        if (!rec) return paid;
        return {
          ...paid,
          records: {
            ...paid.records,
            [selected.placeId]: { ...rec, tasksDone: doneCount(next.quest), mastered: allDone(next.quest), xp: rec.xp + amount },
          },
        };
      });
    },
    [bundle, selected, patchBundle, mutate, note]
  );

  const onTaskUndo = useCallback(
    (task: Task) => {
      if (!bundle) return;
      // XP already paid is never clawed back, and never paid twice.
      patchBundle(setTask(bundle, task.id, { done: false, proof: undefined }));
    },
    [bundle, patchBundle]
  );

  /* ---------------- unlocking ---------------- */
  const unlock = useCallback(() => {
    if (!bundle || !selected || !mode) return;
    if (!requiredDone(bundle.quest)) return;

    const staged = pendingPhotos.current[selected.placeId] || [];
    const record = makeRecord(selected, bundle, mode, save.records[selected.placeId], staged);
    delete pendingPhotos.current[selected.placeId];
    mutate((s) => {
      const { save: paid, paid: amount } = payOut(s, selected.placeId, '__complete', COMPLETION_BONUS);
      return { ...paid, records: { ...paid.records, [selected.placeId]: { ...record, xp: record.xp } }, };
    });
    setReveal({ placeId: selected.placeId, at: performance.now() });
    setVeil(record);
    setSelected(null);
    setBundle(null);
    setTimeout(() => setVeil(null), 2600);
  }, [bundle, selected, mode, save.records, mutate]);

  /* ---------------- mode choice ---------------- */
  const chooseDemo = (place: Place) => {
    localStorage.setItem(MODE_KEY, 'demo');
    localStorage.setItem(SPOT_KEY, JSON.stringify({ lat: place.lat, lng: place.lng }));
    setMode('demo');
    setCentre({ lat: place.lat, lng: place.lng });
    setSplash(false);
    setRecentre((n) => n + 1);
    note(`Standing at ${place.name} (simulated)`);
  };

  const chooseGps = () => {
    localStorage.setItem(MODE_KEY, 'real');
    setMode('real');
    setSplash(false);
  };

  useEffect(() => {
    // Returning player with a saved mode: skip the splash once we know where they are.
    if (!config) return;
    if (mode === 'demo' && !centre) {
      const saved = loadSpot();
      const first = saved || config.demoLocations[0];
      if (first) setCentre({ lat: first.lat, lng: first.lng });
    }
  }, [config, mode, centre]);

  const lv = levelOf(save.xp);
  const unlockedCount = Object.keys(save.records).length;
  const activeIds = Object.keys(save.active).filter((id) => !save.records[id]);
  const nearbyQuests = useMemo(
    () => (centre ? mapPlaces.filter((p) => !save.records[p.placeId] && metres(centre, p) < 3000).length : 0),
    [centre, mapPlaces, save.records]
  );
  const distanceTo = selected && centre ? metres(centre, selected) : null;

  if (!config) {
    return (
      <div className="app">
        <div className="loader" style={{ margin: 'auto' }}>
          <Compass size={26} color="var(--gold)" />
          <div className="dots"><i /><i /><i /></div>
        </div>
      </div>
    );
  }

  if (splash && (!mode || !centre)) {
    return (
      <Splash
        demoLocations={config.demoLocations}
        gpsState={gpsState}
        onUseGps={chooseGps}
        onUseDemo={chooseDemo}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onResetDemo={
          Object.keys(store.demo.records).length || store.demo.xp
            ? () => {
                const next = resetMode(store, 'demo');
                setStore(next);
                persist(next);
                note('Demo progress reset');
              }
            : undefined
        }
      />
    );
  }

  return (
    <div className="app">
      <div className="stage">
        {tab === 'world' && centre && (
          <>
            <MapView
              mapsKey={config.mapsKey}
              centre={centre}
              places={mapPlaces}
              records={save.records}
              activeIds={activeIds}
              unlockRadiusM={config.unlockRadiusM}
              recentreToken={recentreToken}
              reveal={reveal}
              onPick={(p) => void openPlace(p)}
              onMapError={(m) => note(m, true)}
              theme={theme}
            />

            <div className="hud">
              <div className="crest">
                <span className="crest-mark"><Compass size={15} /></span>
                <span>
                  <span className="crest-name">Terra Incognita</span>
                  <span className="crest-sub" style={{ display: 'block' }}>
                    {mode === 'demo' ? 'demo mode' : 'live GPS'}
                  </span>
                </span>
              </div>
              <button
                className="tool theme-switch"
                style={{ marginLeft: 'auto' }}
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Switch to daylight' : 'Switch to night'}
                title={theme === 'dark' ? 'Daylight' : 'Night'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <div className="level-pill" style={{ marginLeft: 0 }}>
                <div className="level-row">
                  <span className="level-num">Lv {lv.level}</span>
                  <span className="xp-num">{save.xp} XP</span>
                </div>
                <div className="bar"><i style={{ width: `${lv.progress * 100}%` }} /></div>
                <span className="eyebrow" style={{ fontSize: 9 }}>{lv.title}</span>
              </div>
            </div>

            {mode === 'demo' && (
              <button
                className="demo-flag"
                style={{ position: 'absolute', top: 92, left: 14, zIndex: 20 }}
                onClick={() => setSplash(true)}
              >
                <TriangleAlert size={10} /> simulated position · change
              </button>
            )}

            <div className="stats-strip">
              <div className="stat"><b>{unlockedCount}</b><span>Unlocked</span></div>
              <div className="stat"><b>{nearbyQuests}</b><span>Quests near</span></div>
              <div className="stat"><b>{config.unlockRadiusM}m</b><span>Clear radius</span></div>
            </div>
          </>
        )}

        {tab === 'world' && !centre && (
          <div className="empty" style={{ marginTop: 80 }}>
            <Crosshair size={28} />
            <h3>No position yet</h3>
            <button className="btn btn-gold btn-sm" style={{ marginTop: 12 }} onClick={() => setSplash(true)}>
              Choose where you are standing
            </button>
          </div>
        )}

        {tab === 'quests' && (
          <div className="pane">
            <div className="pane-inner">
              <div className="pane-head">
                <span className="eyebrow">In progress</span>
                <h1>Quests</h1>
              </div>
              {activeIds.length === 0 && unlockedCount === 0 && (
                <div className="empty">
                  <ScrollText size={28} />
                  <h3>Nothing started</h3>
                  <p className="tiny">Tap a question mark on the map to have Gemini write you a quest.</p>
                </div>
              )}
              {activeIds.map((id) => {
                const b = save.active[id];
                const place = mapPlaces.find((p) => p.placeId === id);
                if (!b || !place) return null;
                const req = requiredTasks(b.quest);
                return (
                  <button key={id} className="rec" onClick={() => void openPlace(place)}>
                    <span className="rec-thumb"><Sparkles size={17} /></span>
                    <span className="rec-body">
                      <h4>{b.quest.title}</h4>
                      <span className="rec-hook">{place.name}</span>
                      <span className="bar" style={{ marginTop: 6 }}>
                        <i style={{ width: `${(req.filter((t) => t.done).length / Math.max(1, req.length)) * 100}%` }} />
                      </span>
                      <span className="rec-foot">
                        <span>{req.filter((t) => t.done).length}/{req.length} required</span>
                        <span>·</span>
                        <span>{doneCount(b.quest)}/{b.quest.tasks.length} in all</span>
                      </span>
                    </span>
                  </button>
                );
              })}

              {unlockedCount > 0 && (
                <>
                  <div className="group-label">Completed</div>
                  {Object.values(save.records).sort((a, b) => b.unlockedAt - a.unlockedAt).map((r) => (
                    <button
                      key={r.placeId}
                      className="rec"
                      onClick={() => {
                        const place = mapPlaces.find((p) => p.placeId === r.placeId);
                        if (place) void openPlace(place);
                      }}
                    >
                      <span className="rec-thumb" style={{ background: 'transparent' }}>
                        <Stamp placeId={r.placeId} category={r.category} name={r.name} size={62} date={r.unlockedAt} />
                      </span>
                      <span className="rec-body">
                        <h4>{r.name}</h4>
                        <span className="rec-hook">{r.questTitle}</span>
                        <span className="rec-foot">
                          <span><CheckCircle2 size={10} style={{ verticalAlign: -1 }} /> {r.tasksDone}/{r.tasksTotal}</span>
                          <span style={{ color: 'var(--gold)', fontWeight: 600 }}>{r.xp} XP</span>
                          {r.mastered && <span><Trophy size={10} style={{ verticalAlign: -1 }} /> mastered</span>}
                        </span>
                      </span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'passport' && (
          <Passport
            save={save}
            suggestions={mapPlaces.filter((p) => !save.records[p.placeId]).slice(0, 6)}
            onChangeRecord={(next) => mutate((s) => ({ ...s, records: { ...s.records, [next.placeId]: next } }))}
            onStart={(p) => void openPlace(p)}
            onNote={note}
          />
        )}

        {tab === 'discover' && centre && (
          <Discover
            at={centre}
            save={save}
            onStart={(p) => void openPlace(p)}
            onInterests={(interests) => mutate((s) => ({ ...s, interests }))}
            onMinutes={(minutes) => mutate((s) => ({ ...s, minutes }))}
            onNote={note}
          />
        )}

        {/* ---- quest sheet: lives on the world tab, and waits there while you browse ---- */}
        {selected && tab === 'world' && (
          <QuestSheet
            place={selected}
            bundle={bundle}
            loading={questLoading}
            error={questError}
            distanceM={distanceTo}
            arrivalRadiusM={config.arrivalRadiusM}
            unlocked={Boolean(save.records[selected.placeId])}
            hasGemini={config.hasGemini}
            simulated={mode === 'demo'}
            onPatch={patchBundle}
            onTaskDone={onTaskDone}
            onTaskUndo={onTaskUndo}
            onAddTask={(title) => bundle && patchBundle(addTask(bundle, title, PERSONAL_XP))}
            onDeleteTask={(t) => bundle && patchBundle(removeTask(bundle, t.id))}
            onPhoto={(dataUrl) => {
              if (!selected) return;
              void thumbnail(dataUrl).then((small) => {
                const id = selected.placeId;
                pendingPhotos.current[id] = [...(pendingPhotos.current[id] || []), small].slice(-3);
                mutate((s) => {
                  const rec = s.records[id];
                  if (!rec) return s;
                  delete pendingPhotos.current[id];
                  return { ...s, records: { ...s.records, [id]: { ...rec, photos: [...rec.photos, small].slice(-3) } } };
                });
              });
            }}
            onUnlock={unlock}
            onRegenerate={() => selected && void openPlace(selected, true)}
            onClose={() => { setSelected(null); setBundle(null); setQuestError(null); }}
            onNote={note}
          />
        )}

        {/* ---- unlock celebration ---- */}
        {veil && (
          <div className="unlock-veil" onClick={() => setVeil(null)}>
            <div className="rays" />
            <div style={{ position: 'relative' }}>
              <div className="unlock-stamp" style={{ display: 'grid', placeItems: 'center' }}>
                <Stamp placeId={veil.placeId} category={veil.category} name={veil.name} size={168} date={veil.unlockedAt} />
              </div>
              <span className="eyebrow" style={{ display: 'block', marginTop: 22 }}>Fog cleared</span>
              <h2>{veil.name}</h2>
              <p className="muted" style={{ margin: 0 }}>{veil.questTitle}</p>
              <div className="unlock-xp">+{veil.xp} XP · stamp added to your passport</div>
              {veil.simulated && <div className="demo-flag" style={{ marginTop: 14 }}>simulated</div>}
            </div>
          </div>
        )}

        {/* ---- toasts ---- */}
        <div className="toast-rail">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.warn ? 'warn' : ''}`}>
              {t.warn ? <TriangleAlert size={14} color="var(--rose)" /> : <Sparkles size={14} color="var(--gold)" />}
              {t.text}
            </div>
          ))}
        </div>

        {splash && (
          <Splash
            demoLocations={config.demoLocations}
            gpsState={gpsState}
            onUseGps={chooseGps}
            onUseDemo={chooseDemo}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            canDismiss={Boolean(centre)}
            onDismiss={() => setSplash(false)}
            onResetDemo={
              Object.keys(store.demo.records).length || store.demo.xp
                ? () => {
                    const next = resetMode(store, 'demo');
                    setStore(next);
                    persist(next);
                    setSelected(null);
                    setBundle(null);
                    note('Demo progress reset');
                  }
                : undefined
            }
          />
        )}
      </div>

      <nav className="nav">
        {([
          ['world', 'World', Globe2],
          ['quests', 'Quests', ScrollText],
          ['passport', 'Passport', BookMarked],
          ['discover', 'Discover', Compass],
        ] as [Tab, string, typeof Globe2][]).map(([id, label, Icon]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            <Icon size={19} />
            <span>{label}</span>
            {id === 'quests' && activeIds.length > 0 && <i className="badge">{activeIds.length}</i>}
          </button>
        ))}
      </nav>
    </div>
  );
}
