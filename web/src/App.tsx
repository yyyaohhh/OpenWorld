import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked, CheckCircle2, Compass, Cpu, Crosshair, Globe2, Landmark, Loader2, MapPinned, Moon, Navigation, Plane, Radar, ScrollText, Search, Sparkles, Sun, Trash2, Trophy, TriangleAlert, X,
} from 'lucide-react';

import type { AiSettings, Config, DbStats, LatLng, Mode, Place, QuestBundle, Record_, Save, Task } from './types';
import { COMPLETION_BONUS, PERSONAL_XP } from './constants';
import * as api from './api';
import {
  addTask, allDone, doneCount, editTask, hasAnyLocalProgress, hydrateStore, load, makeRecord, makeVisitedRecord, payOut, removeTask, requiredDone, requiredTasks, resetMode,
  resolvePlaceGeo, save as persist, setTask, type Store,
} from './store';
import { metres } from './lib/geo';
import { thumbnail } from './lib/media';
import { levelOf } from './lib/levels';
import { LangSwitch, localizeQuestTitle, useI18n } from './i18n';
import { PlaceQIcon } from './lib/mapIcons';
import CountryFlag, { resolveCountryCode } from './components/CountryFlag';
import MapView from './components/MapView';
import QuestSheet from './components/QuestSheet';
import Passport from './components/Passport';
import Discover from './components/Discover';
import Splash from './components/Splash';
import Stamp from './components/Stamp';
import StampPress3D from './components/StampPress3D';
import VisitedModal, { type VisitedUnlockOptions } from './components/VisitedModal';
import AiSettingsModal from './components/AiSettingsModal';

type Tab = 'world' | 'quests' | 'passport' | 'discover';
type MapLayer = 'all' | 'unesco' | 'airport';
type Toast = { id: number; text: string; warn?: boolean };

const MODE_KEY = 'terra-incognita/mode';
const SPOT_KEY = 'terra-incognita/spot';
const THEME_KEY = 'terra-incognita/theme';
const DB_MIGRATED_KEY = 'terra-incognita/db-migrated';
const RADIUS_OPTIONS = [100, 150, 250, 500];

type Theme = 'dark' | 'light';

const loadSpot = (): LatLng | null => {
  try {
    const raw = localStorage.getItem(SPOT_KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && Number.isFinite(v.lat) && Number.isFinite(v.lng) ? v : null;
  } catch {
    return null;
  }
};

/** Merge existing task completion + custom player tasks onto a freshly translated QuestBundle. */
function mergeQuestProgress(incoming: QuestBundle, prev?: QuestBundle | null): QuestBundle {
  if (!prev) return incoming;
  const prevById = new Map(prev.quest.tasks.map((t) => [t.id, t]));
  const playerTasks = prev.quest.tasks.filter((t) => t.source === 'player');
  const mergedTasks = [
    ...incoming.quest.tasks.map((t, idx) => {
      const old = prevById.get(t.id) || prev.quest.tasks[idx];
      if (old && old.type === t.type && old.done) {
        return { ...t, done: true, proof: old.proof };
      }
      return t;
    }),
    ...playerTasks,
  ];
  return {
    ...incoming,
    quest: {
      ...incoming.quest,
      tasks: mergedTasks,
    },
  };
}

export default function App() {
  const { lang, zh, placeName, placeCity, placeCountry } = useI18n();
  const [config, setConfig] = useState<Config | null>(null);
  const [store, setStore] = useState<Store>(() => load());
  const [mode, setMode] = useState<Mode | null>(() => (localStorage.getItem(MODE_KEY) as Mode) || null);
  const [centre, setCentre] = useState<LatLng | null>(() => (localStorage.getItem(MODE_KEY) === 'demo' ? loadSpot() : null));
  const [gpsState, setGpsState] = useState<'idle' | 'asking' | 'denied'>('idle');
  const [splash, setSplash] = useState(() => !localStorage.getItem(MODE_KEY));
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_KEY) as Theme | null;
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#eef2f6' : '#06121c');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const [tab, setTab] = useState<Tab>('world');
  /** Accumulated places discovered across any cities/countries scanned during this session. */
  const [places, setPlaces] = useState<Place[]>([]);
  const [selected, setSelected] = useState<Place | null>(null);
  const [bundle, setBundle] = useState<QuestBundle | null>(null);
  const [questLoading, setQuestLoading] = useState(false);
  const [questError, setQuestError] = useState<string | null>(null);

  const [reveal, setReveal] = useState<{ placeId: string; at: number } | null>(null);
  const [veil, setVeil] = useState<Record_ | null>(null);
  const [replayStamp, setReplayStamp] = useState<Record_ | null>(null);
  const [mapFilter, setMapFilter] = useState<MapLayer>('all');
  const [recentreToken, setRecentre] = useState(0);
  const [focusTarget, setFocusTarget] = useState<{ centre: LatLng; zoom?: number; token: number } | null>(null);
  const [viewport, setViewport] = useState<{ centre: LatLng; zoom: number } | null>(null);
  const [scanningArea, setScanningArea] = useState(false);

  // Global search bar overlay on World Map
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchHits, setSearchHits] = useState<Place[] | null>(null);
  const [visitedOpen, setVisitedOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [dbStats, setDbStats] = useState<DbStats | null>(null);
  const [dbSyncing, setDbSyncing] = useState(false);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const lastFetch = useRef<{ ll: LatLng; lang: string } | null>(null);
  const lastScan = useRef<LatLng | null>(null);
  const pendingPhotos = useRef<Record<string, string[]>>({});
  const dbSaveTimer = useRef<number | null>(null);

  const save: Save = store[mode ?? 'demo'];
  const effectiveRadiusM = save.unlockRadiusM || config?.unlockRadiusM || 150;

  const mergePlaces = useCallback((incoming: Place[]) => {
    setPlaces((prev) => {
      const byId = new Map<string, Place>();
      for (const p of prev) byId.set(p.placeId, p);
      for (const p of incoming) {
        const old = byId.get(p.placeId);
        byId.set(p.placeId, old ? { ...old, ...p, nameZh: p.nameZh || old.nameZh, cityZh: p.cityZh || old.cityZh, countryZh: p.countryZh || old.countryZh } : p);
      }
      return [...byId.values()];
    });
  }, []);

  const note = useCallback((text: string, warn = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, warn }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const handleAiSaved = useCallback(
    (next: AiSettings) => {
      setConfig((prev) => (prev ? { ...prev, hasGemini: next.enabled, aiSettings: next } : prev));
      note(zh ? `AI 引擎已切换为：${next.labelZh || next.label}` : `AI provider set to ${next.label}`);
    },
    [note, zh]
  );

  const commitStore = useCallback((next: Store, immediate = false) => {
    persist(next);
    if (dbSaveTimer.current) window.clearTimeout(dbSaveTimer.current);
    const run = () => {
      setDbSyncing(true);
      api
        .saveDbStore(next)
        .then((res) => {
          const hydrated = hydrateStore(res.store);
          persist(hydrated);
          setDbStats(res.stats);
          const hadDataUrl = [...Object.values(next.real.records), ...Object.values(next.demo.records)].some((r) =>
            r.photos?.some((p) => p.startsWith('data:'))
          );
          if (hadDataUrl) setStore(hydrated);
        })
        .catch(() => {})
        .finally(() => setDbSyncing(false));
    };
    if (immediate) run();
    else dbSaveTimer.current = window.setTimeout(run, 250);
  }, []);

  const mutate = useCallback(
    (fn: (s: Save) => Save) => {
      setStore((prev) => {
        const m = (localStorage.getItem(MODE_KEY) as Mode) || 'demo';
        const next = { ...prev, [m]: fn(prev[m]) } as Store;
        commitStore(next);
        return next;
      });
    },
    [commitStore]
  );

  const handleExportBackup = useCallback(async () => {
    try {
      await api.downloadDbBackup();
      note(zh ? '本地数据库备份已导出 (.json)' : 'Database backup exported (.json)');
    } catch (e) {
      note((e as Error).message || (zh ? '导出备份失败' : 'Could not export backup'), true);
    }
  }, [note, zh]);

  const handleImportBackup = useCallback(
    async (raw: unknown) => {
      setDbSyncing(true);
      try {
        const res = await api.importDbBackup(raw, 'merge');
        const hydrated = hydrateStore(res.store);
        setStore(hydrated);
        persist(hydrated);
        setDbStats(res.stats);
        localStorage.setItem(DB_MIGRATED_KEY, '1');
        note(
          zh
            ? `备份恢复成功 · 当前共收录 ${res.stats.recordsCount} 枚印章`
            : `Backup restored · ${res.stats.recordsCount} stamps in SQLite`
        );
      } catch (e) {
        note((e as Error).message || (zh ? '备份文件格式无效' : 'Invalid backup file'), true);
      } finally {
        setDbSyncing(false);
      }
    },
    [note, zh]
  );

  /* ---------------- config & SQLite bootstrap ---------------- */
  useEffect(() => {
    api
      .getConfig()
      .then((cfg) => {
        setConfig(cfg);
        if (cfg.dbStats) setDbStats((prev) => prev || cfg.dbStats!);
      })
      .catch(() => note(zh ? '无法连接至服务器' : 'Could not reach the server', true));
  }, [note]);

  useEffect(() => {
    const local = load();
    const alreadyMigrated = localStorage.getItem(DB_MIGRATED_KEY) === '1';
    if (!alreadyMigrated && hasAnyLocalProgress(local)) {
      setDbSyncing(true);
      void api
        .syncDbStore(local)
        .then((res) => {
          const hydrated = hydrateStore(res.store);
          setStore(hydrated);
          persist(hydrated);
          setDbStats(res.stats);
          localStorage.setItem(DB_MIGRATED_KEY, '1');
        })
        .catch(() => {})
        .finally(() => setDbSyncing(false));
      return;
    }

    void api
      .getDbStore()
      .then((res) => {
        setDbStats(res.stats);
        localStorage.setItem(DB_MIGRATED_KEY, '1');
        if (res.hasData) {
          const hydrated = hydrateStore(res.store);
          setStore(hydrated);
          persist(hydrated);
        } else if (hasAnyLocalProgress(local)) {
          void api.syncDbStore(local).then((seeded) => {
            const hydrated = hydrateStore(seeded.store);
            setStore(hydrated);
            persist(hydrated);
            setDbStats(seeded.stats);
          });
        }
      })
      .catch(() => {});
  }, []);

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
      () => {
        setGpsState('denied');
        note(zh ? '无法获取定位权限，你仍可使用模拟漫游模式。' : 'Location is blocked. Demo mode still works.', true);
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [mode, note, zh]);

  /* ---------------- nearby places around player ---------------- */
  useEffect(() => {
    if (!centre) return;
    const prev = lastFetch.current;
    if (prev && prev.lang === lang && metres(prev.ll, centre) < 400) return;
    lastFetch.current = { ll: centre, lang };
    lastScan.current = centre;
    api.getNearby(centre.lat, centre.lng, 4000, 'all', lang)
      .then((r) => mergePlaces(r.places))
      .catch(() => note(zh ? '加载附近探索地点失败' : 'Could not load nearby places', true));
  }, [centre, lang, mergePlaces, note, zh]);

  const scanAt = useCallback(
    async (target: LatLng, zoom = 14, filter: MapLayer = mapFilter) => {
      setScanningArea(true);
      try {
        const radius = filter === 'airport' ? 35000 : zoom <= 11 ? 25000 : zoom <= 13 ? 10000 : 4000;
        const r = await api.getNearby(target.lat, target.lng, radius, filter, lang);
        mergePlaces(r.places);
        lastScan.current = target;
        note(
          r.places.length
            ? zh
              ? `在此区域发现了 ${r.places.length} 处${filter === 'airport' ? '机场坐标' : '探索地点'}`
              : `Discovered ${r.places.length} ${filter === 'airport' ? 'airports' : 'places'} in this area`
            : zh
              ? '这片区域暂未发现地标，试试放大到城镇或公园区域'
              : 'No landmarks found right here. Try zooming into a town or park'
        );
      } catch {
        note(zh ? '扫描该区域失败' : 'Could not scan this area', true);
      } finally {
        setScanningArea(false);
      }
    },
    [mergePlaces, note, mapFilter, lang, zh]
  );

  const selectMapLayer = useCallback(
    (layer: MapLayer, fromPassport = false) => {
      setMapFilter(layer);
      setTab('world');
      const ref = viewport?.centre || centre;
      if (layer === 'airport' && ref) {
        void api.getNearby(ref.lat, ref.lng, 35000, 'airport', lang).then((r) => mergePlaces(r.places)).catch(() => {});
      }
      if (fromPassport && ref) {
        setFocusTarget((prev) => ({ centre: ref, zoom: layer === 'all' ? 14 : 3, token: (prev?.token || 0) + 1 }));
      }
    },
    [viewport, centre, mergePlaces, lang]
  );

  /** Everything the map knows about: discovered POIs, global UNESCO & Airport collections, demo landmarks, and unlocked records. */
  const mapPlaces = useMemo(() => {
    const byId = new Map<string, Place>();
    if (mode === 'demo') {
      for (const p of config?.demoLocations || []) byId.set(p.placeId, p);
      for (const p of config?.worldDemoLocations || []) byId.set(p.placeId, p);
    }
    for (const p of config?.unescoLocations || []) byId.set(p.placeId, p);
    for (const p of config?.airportLocations || []) byId.set(p.placeId, p);
    for (const p of places) {
      const prev = byId.get(p.placeId);
      byId.set(p.placeId, prev ? { ...prev, ...p, nameZh: p.nameZh || prev.nameZh, cityZh: p.cityZh || prev.cityZh, countryZh: p.countryZh || prev.countryZh } : p);
    }
    for (const b of Object.values(save.active)) {
      if (b?.place && !byId.has(b.place.placeId)) byId.set(b.place.placeId, b.place);
    }
    for (const r of Object.values(save.records)) {
      const prev = byId.get(r.placeId);
      byId.set(r.placeId, {
        ...prev,
        placeId: r.placeId,
        name: r.name,
        nameZh: r.nameZh ?? prev?.nameZh,
        lat: r.lat,
        lng: r.lng,
        area: r.area,
        areaZh: r.areaZh ?? prev?.areaZh,
        city: r.city,
        cityZh: r.cityZh ?? prev?.cityZh,
        country: r.country,
        countryZh: r.countryZh ?? prev?.countryZh,
        countryCode: r.countryCode,
        continent: r.continent,
        iata: r.iata ?? prev?.iata,
        airportTier: r.airportTier ?? prev?.airportTier,
        unescoRef: r.unescoRef ?? prev?.unescoRef,
        unescoYear: r.unescoYear ?? prev?.unescoYear,
        address: r.address,
        category: r.category,
      });
    }
    return [...byId.values()];
  }, [mode, places, config?.demoLocations, config?.worldDemoLocations, config?.unescoLocations, config?.airportLocations, save.active, save.records]);

  const visibleMapPlaces = useMemo(() => {
    if (mapFilter === 'unesco') return mapPlaces.filter((p) => Boolean(p.unescoRef));
    if (mapFilter === 'airport') return mapPlaces.filter((p) => p.category === 'airport' || Boolean(p.iata));
    return mapPlaces;
  }, [mapPlaces, mapFilter]);

  /* ---------------- opening a place ---------------- */
  const openPlace = useCallback(
    async (place: Place, fresh = false) => {
      setSelected(place);
      setTab('world');
      setQuestError(null);
      setFocusTarget((prev) => ({ centre: { lat: place.lat, lng: place.lng }, zoom: 16, token: (prev?.token || 0) + 1 }));

      const cached = save.active[place.placeId];
      if (cached && !fresh && (cached.lang || 'en') === lang) {
        setBundle(cached);
        return;
      }

      setBundle(cached || null);
      setQuestLoading(!cached || fresh);
      try {
        const out = await api.getQuest(
          place,
          { interests: save.interests, minutes: save.minutes, history: Object.values(save.records).map((r) => r.name) },
          fresh,
          lang
        );
        const merged = { ...(!fresh && cached ? mergeQuestProgress(out, cached) : out), place };
        setBundle(merged);
        mutate((s) => ({ ...s, active: { ...s.active, [place.placeId]: merged } }));
      } catch (e) {
        if (!cached) setQuestError((e as Error).message);
      } finally {
        setQuestLoading(false);
      }
    },
    [save.active, save.interests, save.minutes, save.records, mutate, lang]
  );

  // Live-translate an open quest sheet immediately when the player toggles 中 / EN
  useEffect(() => {
    if (!selected || !bundle) return;
    if ((bundle.lang || 'en') === lang) return;
    let cancelled = false;
    void api
      .getQuest(
        selected,
        { interests: save.interests, minutes: save.minutes, history: Object.values(save.records).map((r) => r.name) },
        false,
        lang
      )
      .then((out) => {
        if (cancelled) return;
        const merged = { ...mergeQuestProgress(out, bundle), place: selected };
        setBundle(merged);
        mutate((s) => ({ ...s, active: { ...s.active, [selected.placeId]: merged } }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lang, selected?.placeId]);

  const patchBundle = useCallback(
    (next: QuestBundle) => {
      const withPlace = selected ? { ...next, place: selected } : next;
      setBundle(withPlace);
      if (selected) mutate((s) => ({ ...s, active: { ...s.active, [selected.placeId]: withPlace } }));
    },
    [selected, mutate]
  );

  const removeQuest = useCallback(
    (placeId: string, label?: string) => {
      delete pendingPhotos.current[placeId];
      mutate((s) => {
        const nextActive = { ...s.active };
        delete nextActive[placeId];
        return { ...s, active: nextActive };
      });
      if (selected?.placeId === placeId) {
        setSelected(null);
        setBundle(null);
        setQuestError(null);
      }
      note(
        zh
          ? `已移除探索任务${label ? `「${label}」` : ''}`
          : `Removed exploration quest${label ? `: ${label}` : ''}`
      );
    },
    [mutate, selected?.placeId, note, zh]
  );

  const clearActiveQuests = useCallback(
    () => {
      mutate((s) => {
        const kept: Save['active'] = {};
        for (const [id, b] of Object.entries(s.active)) {
          if (s.records[id]) kept[id] = b;
        }
        return { ...s, active: kept };
      });
      if (selected && !save.records[selected.placeId]) {
        setSelected(null);
        setBundle(null);
        setQuestError(null);
      }
      note(zh ? '已清空全部进行中的探索任务' : 'Cleared all active quests');
    },
    [mutate, selected, save.records, note, zh]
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
      patchBundle(setTask(bundle, task.id, { done: false, proof: undefined }));
    },
    [bundle, patchBundle]
  );

  /* ---------------- unlocking ---------------- */
  const unlock = useCallback(() => {
    if (!bundle || !selected || !mode) return;
    if (!requiredDone(bundle.quest)) return;

    const staged = pendingPhotos.current[selected.placeId] || [];
    const record = makeRecord(selected, bundle, mode, save.records[selected.placeId], staged, effectiveRadiusM);
    delete pendingPhotos.current[selected.placeId];
    mutate((s) => {
      const { save: paid } = payOut(s, selected.placeId, '__complete', COMPLETION_BONUS);
      return { ...paid, records: { ...paid.records, [selected.placeId]: { ...record, xp: record.xp } } };
    });
    setReveal({ placeId: selected.placeId, at: performance.now() });
    setVeil(record);
    setSelected(null);
    setBundle(null);
  }, [bundle, selected, mode, save.records, effectiveRadiusM, mutate]);

  /* ---------------- manual unlock of already-visited places ---------------- */
  const unlockVisitedPlaces = useCallback(
    (list: Place[], opts: VisitedUnlockOptions) => {
      if (!list.length) return;
      const activeMode: Mode = mode ?? 'demo';
      mergePlaces(list);

      let latestRecord: Record_ | null = null;
      const builtRecords: Record<string, Record_> = {};

      for (const p of list) {
        const rec = makeVisitedRecord(p, {
          mode: activeMode,
          lang,
          visitedAt: opts.visitedAt,
          unlockRadiusM: opts.unlockRadiusM,
          note: opts.note,
          existing: save.records[p.placeId],
        });
        builtRecords[p.placeId] = rec;
        latestRecord = rec;
      }

      mutate((s) => {
        let nextSave = s;
        const mergedRecords = { ...s.records };
        for (const p of list) {
          const alreadyCompleted = nextSave.awarded.includes(`${p.placeId}:__complete`);
          if (!alreadyCompleted) {
            nextSave = payOut(nextSave, p.placeId, '__visited', COMPLETION_BONUS).save;
          }
          mergedRecords[p.placeId] = builtRecords[p.placeId];
        }
        return { ...nextSave, records: mergedRecords };
      });

      setVisitedOpen(false);
      setSearchOpen(false);
      setTab('world');

      const last = list[list.length - 1];
      const zoom = opts.unlockRadiusM >= 2000 ? 12.2 : opts.unlockRadiusM >= 800 ? 13.6 : 15.2;
      setFocusTarget((prev) => ({
        centre: { lat: last.lat, lng: last.lng },
        zoom,
        token: (prev?.token || 0) + 1,
      }));
      setReveal({ placeId: last.placeId, at: performance.now() });
      if (latestRecord) setVeil(latestRecord);

      note(
        list.length === 1
          ? zh
            ? `已点亮「${placeName(last)}」并驱散周边迷雾！`
            : `Unlocked "${placeName(last)}" and cleared surrounding fog!`
          : zh
            ? `已点亮 ${list.length} 处过往足迹并驱散迷雾！`
            : `Unlocked ${list.length} visited places & cleared fog!`
      );
    },
    [mode, lang, save.records, mergePlaces, mutate, note, zh, placeName]
  );

  /* ---------------- mode & global teleport ---------------- */
  const chooseDemo = (place: Place) => {
    localStorage.setItem(MODE_KEY, 'demo');
    localStorage.setItem(SPOT_KEY, JSON.stringify({ lat: place.lat, lng: place.lng }));
    setMode('demo');
    mergePlaces([place]);
    setCentre({ lat: place.lat, lng: place.lng });
    setSplash(false);
    setSearchOpen(false);
    setRecentre((n) => n + 1);
    const pName = placeName(place);
    const where = [placeCity(place), placeCountry(place)].filter(Boolean).join(zh ? ' · ' : ', ');
    note(
      zh
        ? `已模拟空降至 ${pName}${where ? `（${where}）` : ''}`
        : `Standing at ${pName}${where ? ` (${where})` : ''} · simulated`
    );
  };

  const teleportDemoHere = (ll: LatLng, label?: string) => {
    localStorage.setItem(MODE_KEY, 'demo');
    localStorage.setItem(SPOT_KEY, JSON.stringify(ll));
    setMode('demo');
    setCentre(ll);
    lastFetch.current = null;
    note(
      zh
        ? `已将模拟位置移动至${label || '当前位置'}`
        : `Simulated position moved${label ? ` to ${label}` : ''}`
    );
  };

  const chooseGps = () => {
    localStorage.setItem(MODE_KEY, 'real');
    setMode('real');
    setSplash(false);
  };

  const cycleRadius = () => {
    const idx = RADIUS_OPTIONS.indexOf(effectiveRadiusM);
    const nextR = RADIUS_OPTIONS[(idx + 1) % RADIUS_OPTIONS.length];
    mutate((s) => ({ ...s, unlockRadiusM: nextR }));
    note(zh ? `迷雾解锁半径已设为 ${nextR} 米` : `Fog unlock radius set to ${nextR}m`);
  };

  const runGlobalSearch = async () => {
    const q = searchQ.trim();
    if (!q) return;
    setSearchBusy(true);
    try {
      const out = await api.searchPlaces(q, viewport?.centre.lat ?? centre?.lat, viewport?.centre.lng ?? centre?.lng, lang);
      setSearchHits(out.places);
    } catch {
      setSearchHits([]);
    } finally {
      setSearchBusy(false);
    }
  };

  useEffect(() => {
    if (!config) return;
    if (mode === 'demo' && !centre) {
      const saved = loadSpot();
      const first = saved || config.worldDemoLocations?.[0] || config.demoLocations[0];
      if (first) setCentre({ lat: first.lat, lng: first.lng });
    }
  }, [config, mode, centre]);

  const lv = levelOf(save.xp, lang);
  const unlockedCount = Object.keys(save.records).length;
  const countriesCount = useMemo(
    () => new Set(Object.values(save.records).map((r) => resolvePlaceGeo(r).country).filter((c) => c && c !== 'Unknown Country')).size,
    [save.records]
  );
  const activeIds = Object.keys(save.active).filter((id) => !save.records[id]);
  const refCentre = viewport?.centre || centre;
  const nearbyQuests = useMemo(
    () => (refCentre ? mapPlaces.filter((p) => !save.records[p.placeId] && metres(refCentre, p) < 5000).length : 0),
    [refCentre, mapPlaces, save.records]
  );
  const distanceTo = selected && centre ? metres(centre, selected) : null;

  const canScanViewport = useMemo(() => {
    if (!viewport || viewport.zoom < 9) return false;
    const ref = lastScan.current || centre;
    if (!ref) return true;
    return metres(ref, viewport.centre) > 900;
  }, [viewport, centre]);

  const canTeleportViewport = useMemo(() => {
    if (mode !== 'demo' || !viewport || !centre || viewport.zoom < 11) return false;
    return metres(centre, viewport.centre) > 220;
  }, [mode, viewport, centre]);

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
      <>
        <Splash
          demoLocations={config.demoLocations}
          worldDemoLocations={config.worldDemoLocations}
          unescoLocations={config.unescoLocations}
          airportLocations={config.airportLocations}
          gpsState={gpsState}
          onUseGps={chooseGps}
          onUseDemo={chooseDemo}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenAiSettings={() => setAiOpen(true)}
          onResetDemo={
            Object.keys(store.demo.records).length || store.demo.xp
              ? () => {
                  const next = resetMode(store, 'demo');
                  setStore(next);
                  commitStore(next, true);
                  note(zh ? '模拟存档已重置' : 'Demo progress reset');
                }
              : undefined
          }
        />
        {aiOpen && (
          <AiSettingsModal
            initial={config.aiSettings}
            onSaved={handleAiSaved}
            onClose={() => setAiOpen(false)}
          />
        )}
      </>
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
              places={visibleMapPlaces}
              records={save.records}
              activeIds={activeIds}
              unlockRadiusM={effectiveRadiusM}
              recentreToken={recentreToken}
              focusTarget={focusTarget}
              reveal={reveal}
              mapFilter={mapFilter}
              onPick={(p) => void openPlace(p)}
              onViewportChange={(c, z) => setViewport({ centre: c, zoom: z })}
              onMapError={(m) => note(m, true)}
              theme={theme}
            />

            <div className="hud">
              <div className="crest">
                <span className="crest-mark"><Compass size={16} /></span>
                <span className="crest-copy">
                  <span className="crest-name">{zh ? '未知之地' : 'Terra Incognita'}</span>
                  <span className="crest-sub">
                    {mode === 'demo' ? (zh ? '模拟漫游' : 'Simulated') : zh ? '实时定位' : 'Live GPS'}
                    {countriesCount > 0
                      ? zh
                        ? ` · ${countriesCount} 国`
                        : ` · ${countriesCount} ${countriesCount === 1 ? 'nation' : 'nations'}`
                      : ''}
                  </span>
                </span>
              </div>
              <button
                className={`tool ${searchOpen ? 'on' : ''}`}
                style={{ marginLeft: 'auto' }}
                onClick={() => setSearchOpen((o) => !o)}
                aria-label={zh ? '搜索全球任意地点' : 'Search anywhere in the world'}
                title={zh ? '搜索全球任意城市或地标' : 'Search any city or landmark'}
              >
                <Search size={17} />
              </button>
              <button
                className={`tool ai-tool ${config.hasGemini ? 'ai-on' : ''}`}
                onClick={() => setAiOpen(true)}
                aria-label={zh ? '自定义 AI API Key 与本地大模型设置' : 'AI Provider & Local LLM Settings'}
                title={
                  zh
                    ? `AI 模型设置（当前：${config.aiSettings?.labelZh || config.aiSettings?.label || '纯离线图鉴'}）`
                    : `AI Provider & Local LLM (${config.aiSettings?.label || 'Offline Atlas'})`
                }
              >
                <Cpu size={16} />
              </button>
              <LangSwitch />
              <button
                className="tool theme-switch"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? (zh ? '切换极昼石白主题' : 'Switch to mineral light') : zh ? '切换深海星盘主题' : 'Switch to pelagic night'}
                title={theme === 'dark' ? (zh ? '极昼石白' : 'Mineral light') : zh ? '深海星盘' : 'Pelagic night'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <div className="level-pill" style={{ marginLeft: 0 }}>
                <div className="level-row">
                  <span className="level-num">Lv {lv.level}</span>
                  <span className="xp-num">{save.xp} XP</span>
                </div>
                <div className="bar"><i style={{ width: `${lv.progress * 100}%` }} /></div>
              </div>
            </div>

            {searchOpen && (
              <div className="world-search-panel">
                <div className="add-row" style={{ marginTop: 0 }}>
                  <input
                    className="field"
                    autoFocus
                    placeholder={zh ? '跳转至全球任意城市、街区或地标…' : 'Jump to any city, street or landmark…'}
                    value={searchQ}
                    onChange={(e) => { setSearchQ(e.target.value); if (!e.target.value.trim()) setSearchHits(null); }}
                    onKeyDown={(e) => e.key === 'Enter' && void runGlobalSearch()}
                  />
                  <button className="btn btn-sm" disabled={searchBusy || !searchQ.trim()} onClick={() => void runGlobalSearch()}>
                    {searchBusy ? <Loader2 size={14} className="spin" /> : <Search size={14} />}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSearchOpen(false)} aria-label={zh ? '关闭搜索' : 'Close search'}>
                    <X size={14} />
                  </button>
                </div>
                {searchHits && (
                  <div className="world-search-results">
                    {searchHits.length === 0 ? (
                      <div className="tiny faint" style={{ padding: '8px 4px' }}>
                        {zh ? '未找到匹配地点，试试输入城市或地标名。' : 'No places matched. Try a city or landmark name.'}
                      </div>
                    ) : (
                      searchHits.slice(0, 6).map((hit) => {
                        const geo = resolvePlaceGeo(hit);
                        const iso = resolveCountryCode(hit.countryCode || geo.countryCode, hit.country || geo.country);
                        const loc = [placeCity({ ...hit, city: geo.city }), placeCountry({ ...hit, country: geo.country, countryCode: iso })]
                          .filter((v, i, a) => v && v !== 'Unknown City' && v !== 'Unknown Country' && a.indexOf(v) === i)
                          .join(zh ? ' · ' : ', ') || hit.address;
                        const already = Boolean(save.records[hit.placeId]);
                        return (
                          <div key={hit.placeId} className="world-search-item">
                            <button
                              className="world-search-main"
                              onClick={() => {
                                mergePlaces([hit]);
                                setFocusTarget((prev) => ({ centre: { lat: hit.lat, lng: hit.lng }, zoom: 15, token: (prev?.token || 0) + 1 }));
                                void scanAt({ lat: hit.lat, lng: hit.lng }, 15);
                                setSearchOpen(false);
                              }}
                            >
                              <PlaceQIcon place={hit} size={28} />
                              <span style={{ minWidth: 0 }}>
                                <b>{hit.iata ? `${hit.iata} · ${placeName(hit)}` : placeName(hit)}</b>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                  {iso && <CountryFlag code={iso} country={hit.country || geo.country} width={13} />}
                                  <span>{loc}</span>
                                </span>
                              </span>
                            </button>
                            <button
                              className={`chip ${already ? 'moss' : 'gold'}`}
                              onClick={() =>
                                unlockVisitedPlaces([hit], {
                                  unlockRadiusM: Math.max(effectiveRadiusM, 500),
                                  note: '',
                                })
                              }
                              title={zh ? '标记为已经去过并立即驱散迷雾' : 'Mark as already visited & clear fog'}
                            >
                              {already ? (zh ? '已去过' : 'Visited') : zh ? '去过·驱雾' : 'Mark Visited'}
                            </button>
                            {mode === 'demo' && (
                              <button
                                className="chip"
                                onClick={() => chooseDemo(hit)}
                                title={zh ? '在模拟模式中空降至此' : 'Simulate standing here in Demo Mode'}
                              >
                                {zh ? '空降' : 'Stand'}
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="map-subhud">
              <div className="layer-bar" role="group" aria-label={zh ? '地图图层筛选' : 'Map collection filter'}>
                <button
                  className={`layer-btn ${mapFilter === 'all' ? 'on' : ''}`}
                  onClick={() => selectMapLayer('all')}
                >
                  {zh ? '全部' : 'All'}
                </button>
                <button
                  className={`layer-btn ${mapFilter === 'unesco' ? 'on' : ''}`}
                  onClick={() => selectMapLayer('unesco', true)}
                >
                  <Landmark size={11} /> {zh ? '世遗' : 'UNESCO'}
                </button>
                <button
                  className={`layer-btn airport ${mapFilter === 'airport' ? 'on' : ''}`}
                  onClick={() => selectMapLayer('airport', true)}
                >
                  <Plane size={11} /> {zh ? '机场' : 'Airports'}
                </button>
              </div>
              <button
                type="button"
                className="scan-pill visited-trigger-pill"
                onClick={() => setVisitedOpen(true)}
                title={zh ? '手动输入已去过的地方，直接驱散迷雾并盖章' : 'Enter places you have already visited to clear fog'}
              >
                <MapPinned size={12} />
                <span>{zh ? '点亮去过的地方' : 'Log Visited'}</span>
              </button>
              {mode === 'demo' && (
                <button className="demo-flag" onClick={() => setSplash(true)}>
                  <TriangleAlert size={10} /> {zh ? '模拟位置 · 切换地标' : 'simulated · switch landmark'}
                </button>
              )}
              {canScanViewport && viewport && (
                <button
                  className="scan-pill"
                  disabled={scanningArea}
                  onClick={() => void scanAt(viewport.centre, viewport.zoom)}
                >
                  {scanningArea ? <Loader2 size={12} className="spin" /> : <Radar size={12} />}
                  {scanningArea ? (zh ? '扫描中…' : 'Scanning…') : zh ? '扫描此区域' : 'Scan this area'}
                </button>
              )}
              {canTeleportViewport && viewport && (
                <button
                  className="scan-pill"
                  onClick={() => teleportDemoHere(viewport.centre, zh ? '地图中心' : 'map centre')}
                  title={zh ? '将模拟漫游位置移动至当前地图中心' : 'Move simulated Demo position to current map centre'}
                >
                  <Navigation size={11} /> {zh ? '移步至此（模拟）' : 'Stand here (demo)'}
                </button>
              )}
            </div>

            <div className="stats-strip">
              <div className="stat"><b>{unlockedCount}</b><span>{zh ? '已解锁' : 'Unlocked'}</span></div>
              <div className="stat"><b>{nearbyQuests}</b><span>{zh ? '附近任务' : 'Quests near'}</span></div>
              <button className="stat stat-btn" onClick={cycleRadius} title={zh ? '点击切换迷雾解锁半径' : 'Click to adjust fog unlock radius'}>
                <b>{zh ? `${effectiveRadiusM}米` : `${effectiveRadiusM}m`}</b>
                <span>{zh ? '驱雾半径 ↻' : 'Clear radius ↻'}</span>
              </button>
            </div>
          </>
        )}

        {tab === 'world' && !centre && (
          <div className="empty" style={{ marginTop: 80 }}>
            <Crosshair size={28} />
            <h3>{zh ? '尚未选择起始位置' : 'No position yet'}</h3>
            <button className="btn btn-gold btn-sm" style={{ marginTop: 12 }} onClick={() => setSplash(true)}>
              {zh ? '选择你的出发坐标' : 'Choose where you are standing'}
            </button>
          </div>
        )}

        {tab === 'quests' && (
          <div className="pane">
            <div className="pane-inner">
              <div className="pane-head">
                <div className="pane-head-top">
                  <h1>{zh ? '探索任务日志' : 'Field Quests'}</h1>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className={`tool ai-tool ${config.hasGemini ? 'ai-on' : ''}`}
                      onClick={() => setAiOpen(true)}
                      aria-label={zh ? 'AI 模型设置' : 'AI Provider Settings'}
                      title={zh ? '自定义 AI 接口与本地大模型' : 'AI Provider & Local LLM'}
                    >
                      <Cpu size={15} />
                    </button>
                    <LangSwitch />
                  </div>
                </div>
                <p className="muted" style={{ margin: '4px 0 0' }}>
                  {zh ? '跟进进行中的实地任务，或重温已盖章解锁的探索坐标。' : 'Track active field quests and revisit unlocked coordinates.'}
                </p>
              </div>
              {activeIds.length === 0 && unlockedCount === 0 && (
                <div className="empty">
                  <ScrollText size={28} />
                  <h3>{zh ? '尚无进行中的任务' : 'Nothing started'}</h3>
                  <p className="tiny">
                    {zh
                      ? '在世界地图上点击任意问号标记，即可由 AI 为该地点生成实地探索任务。'
                      : 'Tap any question mark anywhere on the world map to generate a quest.'}
                  </p>
                </div>
              )}
              {activeIds.length > 0 && (
                <div className="group-label quest-active-head" style={{ marginTop: 4 }}>
                  <span>{zh ? `进行中的探索任务 (${activeIds.length})` : `Active quests (${activeIds.length})`}</span>
                  {activeIds.length >= 2 && (
                    <button type="button" className="quest-clear-all" onClick={clearActiveQuests}>
                      <Trash2 size={12} />
                      <span>{zh ? '全部移除' : 'Remove all'}</span>
                    </button>
                  )}
                </div>
              )}
              {activeIds.map((id) => {
                const b = save.active[id];
                if (!b) return null;
                const place = mapPlaces.find((p) => p.placeId === id) || b.place;
                const req = requiredTasks(b.quest);
                const loc = place ? [placeCity(place), placeCountry(place)].filter(Boolean).join(zh ? ' · ' : ', ') : '';
                const dispTitle = place ? placeName(place) : b.quest.title;
                return (
                  <div key={id} className="rec rec-quest-item">
                    <button
                      type="button"
                      className="rec-quest-main"
                      disabled={!place}
                      onClick={() => place && void openPlace(place)}
                    >
                      <span className="rec-thumb">
                        {place ? <PlaceQIcon place={place} size={38} /> : <ScrollText size={22} color="var(--gold)" />}
                      </span>
                      <span className="rec-body">
                        <h4>{b.quest.title}</h4>
                        <span className="rec-hook">
                          {place ? `${dispTitle}${loc ? ` · ${loc}` : ''}` : b.quest.intro}
                        </span>
                        <span className="bar" style={{ marginTop: 6 }}>
                          <i style={{ width: `${(req.filter((t) => t.done).length / Math.max(1, req.length)) * 100}%` }} />
                        </span>
                        <span className="rec-foot">
                          <span>
                            {zh
                              ? `必做 ${req.filter((t) => t.done).length}/${req.length}`
                              : `${req.filter((t) => t.done).length}/${req.length} required`}
                          </span>
                          <span>·</span>
                          <span>
                            {zh
                              ? `总进度 ${doneCount(b.quest)}/${b.quest.tasks.length}`
                              : `${doneCount(b.quest)}/${b.quest.tasks.length} in all`}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="quest-remove-btn"
                      onClick={() => removeQuest(id, dispTitle)}
                      aria-label={zh ? `移除探索任务：${dispTitle}` : `Remove quest: ${dispTitle}`}
                      title={zh ? '移除此探索任务' : 'Remove this quest'}
                    >
                      <Trash2 size={14} />
                      <span>{zh ? '移除' : 'Remove'}</span>
                    </button>
                  </div>
                );
              })}

              {unlockedCount > 0 && (
                <>
                  <div className="group-label">{zh ? '已完成探索' : 'Completed'}</div>
                  {Object.values(save.records).sort((a, b) => b.unlockedAt - a.unlockedAt).map((r) => {
                    const geo = resolvePlaceGeo(r);
                    const dispCity = placeCity({ ...r, city: geo.city });
                    const dispCountry = placeCountry({ ...r, country: geo.country, countryCode: geo.countryCode });
                    return (
                      <button
                        key={r.placeId}
                        className="rec"
                        onClick={() => {
                          const place = mapPlaces.find((p) => p.placeId === r.placeId);
                          if (place) void openPlace(place);
                        }}
                      >
                        <span className="rec-thumb" style={{ background: 'transparent' }}>
                          <Stamp
                            placeId={r.placeId}
                            category={r.category}
                            name={placeName(r)}
                            nameZh={r.nameZh}
                            city={r.city || geo.city}
                            countryCode={resolveCountryCode(r.countryCode || geo.countryCode, r.country || geo.country)}
                            iata={r.iata}
                            unescoRef={r.unescoRef}
                            lat={r.lat}
                            lng={r.lng}
                            size={58}
                            date={r.unlockedAt}
                          />
                        </span>
                        <span className="rec-body">
                          <h4>{placeName(r)}</h4>
                          <span className="rec-hook">
                            {localizeQuestTitle(r.questTitle, zh)} · {[dispCity, dispCountry].filter((v, i, a) => v && a.indexOf(v) === i).join(zh ? ' · ' : ', ')}
                          </span>
                          <span className="rec-foot">
                            <span><CheckCircle2 size={10} style={{ verticalAlign: -1 }} /> {r.tasksDone}/{r.tasksTotal}</span>
                            <span style={{ color: 'var(--gold)', fontWeight: 600 }}>{r.xp} XP</span>
                            {r.mastered ? (
                              <span><Trophy size={10} style={{ verticalAlign: -1 }} /> {zh ? '已精通' : 'mastered'}</span>
                            ) : (
                              <span>{zh ? '已解锁' : 'explored'}</span>
                            )}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'passport' && (
          <Passport
            save={save}
            suggestions={mapPlaces.filter((p) => !save.records[p.placeId]).slice(0, 6)}
            unescoCatalog={config.unescoLocations}
            airportCatalog={config.airportLocations}
            dbStats={dbStats || config.dbStats}
            dbSyncing={dbSyncing}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onChangeRecord={(next) => mutate((s) => ({ ...s, records: { ...s.records, [next.placeId]: next } }))}
            onStart={(p) => { mergePlaces([p]); void openPlace(p); }}
            onGoToMapLayer={(layer) => selectMapLayer(layer, true)}
            onOpenVisited={() => setVisitedOpen(true)}
            onReplayStamp={(rec) => setReplayStamp(rec)}
            onNote={note}
          />
        )}

        {tab === 'discover' && (viewport?.centre || centre) && (
          <Discover
            at={(viewport?.centre && viewport.zoom >= 10 ? viewport.centre : centre)!}
            save={save}
            onStart={(p) => { mergePlaces([p]); void openPlace(p); }}
            onInterests={(interests) => mutate((s) => ({ ...s, interests }))}
            onMinutes={(minutes) => mutate((s) => ({ ...s, minutes }))}
            onNote={note}
          />
        )}

        {selected && tab === 'world' && (
          <QuestSheet
            place={selected}
            bundle={bundle}
            loading={questLoading}
            error={questError}
            distanceM={distanceTo}
            arrivalRadiusM={Math.max(60, Math.round(effectiveRadiusM * 0.8))}
            unlocked={Boolean(save.records[selected.placeId])}
            hasGemini={config.hasGemini}
            simulated={mode === 'demo'}
            onTeleportDemo={mode === 'demo' ? () => chooseDemo(selected) : undefined}
            onPatch={patchBundle}
            onTaskDone={onTaskDone}
            onTaskUndo={onTaskUndo}
            onAddTask={(title) => bundle && patchBundle(addTask(bundle, title, PERSONAL_XP, lang))}
            onEditTask={(t, title) => bundle && patchBundle(editTask(bundle, t.id, title))}
            onDeleteTask={(t) => bundle && patchBundle(removeTask(bundle, t.id))}
            onPhoto={(dataUrl) => {
              if (!selected) return;
              void thumbnail(dataUrl).then((small) => {
                const id = selected.placeId;
                pendingPhotos.current[id] = [...(pendingPhotos.current[id] || []), small].slice(-12);
                mutate((s) => {
                  const rec = s.records[id];
                  if (!rec) return s;
                  delete pendingPhotos.current[id];
                  return { ...s, records: { ...s.records, [id]: { ...rec, photos: [...rec.photos, small].slice(-12) } } };
                });
              });
            }}
            onUnlock={unlock}
            onRegenerate={() => selected && void openPlace(selected, true)}
            onRemoveQuest={
              save.active[selected.placeId] && !save.records[selected.placeId]
                ? () => removeQuest(selected.placeId, placeName(selected))
                : undefined
            }
            onClose={() => { setSelected(null); setBundle(null); setQuestError(null); }}
            onNote={note}
          />
        )}

        {visitedOpen && (
          <VisitedModal
            save={save}
            demoLocations={config.demoLocations}
            worldDemoLocations={config.worldDemoLocations}
            unescoLocations={config.unescoLocations}
            airportLocations={config.airportLocations}
            refLat={viewport?.centre.lat ?? centre?.lat}
            refLng={viewport?.centre.lng ?? centre?.lng}
            onUnlockPlaces={unlockVisitedPlaces}
            onClose={() => setVisitedOpen(false)}
          />
        )}

        {aiOpen && (
          <AiSettingsModal
            initial={config.aiSettings}
            onSaved={handleAiSaved}
            onClose={() => setAiOpen(false)}
          />
        )}

        {veil && (
          <StampPress3D
            record={veil}
            onClose={() => setVeil(null)}
            onOpenPassport={() => {
              setVeil(null);
              setTab('passport');
            }}
          />
        )}

        {replayStamp && !veil && (
          <StampPress3D
            record={replayStamp}
            isReplay
            onClose={() => setReplayStamp(null)}
          />
        )}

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
            worldDemoLocations={config.worldDemoLocations}
            unescoLocations={config.unescoLocations}
            airportLocations={config.airportLocations}
            gpsState={gpsState}
            onUseGps={chooseGps}
            onUseDemo={chooseDemo}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            onOpenAiSettings={() => setAiOpen(true)}
            canDismiss={Boolean(centre)}
            onDismiss={() => setSplash(false)}
            onResetDemo={
              Object.keys(store.demo.records).length || store.demo.xp
                ? () => {
                    const next = resetMode(store, 'demo');
                    setStore(next);
                    commitStore(next, true);
                    setSelected(null);
                    setBundle(null);
                    note(zh ? '模拟存档已重置' : 'Demo progress reset');
                  }
                : undefined
            }
          />
        )}
      </div>

      <nav className="nav">
        {([
          ['world', zh ? '世界' : 'World', Globe2],
          ['quests', zh ? '任务' : 'Quests', ScrollText],
          ['passport', zh ? '护照' : 'Passport', BookMarked],
          ['discover', zh ? '发现' : 'Discover', Compass],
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
