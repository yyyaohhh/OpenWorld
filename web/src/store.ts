import type { Mode, Place, Quest, QuestBundle, Record_, Save, Task } from './types';
import type { Lang } from './i18n';
import { COMPLETION_BONUS } from './constants';
import { resolveCountryCode } from './components/CountryFlag';

const KEY = 'terra-incognita/v1';

const blankSave = (): Save => ({
  xp: 0,
  active: {},
  awarded: [],
  records: {},
  interests: ['history', 'architecture', 'hidden gems'],
  minutes: 30,
});

export type Store = { real: Save; demo: Save };

const CONTINENT_BY_CC: Record<string, string> = {
  SG: 'Asia', JP: 'Asia', CN: 'Asia', HK: 'Asia', TW: 'Asia', KR: 'Asia', IN: 'Asia',
  TH: 'Asia', VN: 'Asia', MY: 'Asia', ID: 'Asia', PH: 'Asia', KH: 'Asia', AE: 'Asia',
  QA: 'Asia', SA: 'Asia', TR: 'Asia', IL: 'Asia', NP: 'Asia', LK: 'Asia',
  GB: 'Europe', FR: 'Europe', IT: 'Europe', DE: 'Europe', ES: 'Europe', PT: 'Europe',
  GR: 'Europe', NL: 'Europe', BE: 'Europe', CH: 'Europe', AT: 'Europe', IE: 'Europe',
  SE: 'Europe', NO: 'Europe', DK: 'Europe', FI: 'Europe', PL: 'Europe', CZ: 'Europe',
  US: 'North America', CA: 'North America', MX: 'North America', CR: 'North America', PA: 'North America',
  PE: 'South America', BR: 'South America', AR: 'South America', CL: 'South America', CO: 'South America',
  EG: 'Africa', MA: 'Africa', ZA: 'Africa', KE: 'Africa', TZ: 'Africa', ET: 'Africa', NG: 'Africa',
  AU: 'Oceania', NZ: 'Oceania', FJ: 'Oceania',
};

const KNOWN_META: Record<string, { unescoRef?: string; unescoYear?: number; iata?: string; airportTier?: 'large' | 'medium' }> = {
  'seed:botanic-gardens': { unescoRef: '1483', unescoYear: 2015 },
  'seed:colosseum': { unescoRef: '91', unescoYear: 1980 },
  'seed:giza': { unescoRef: '86', unescoYear: 1979 },
  'seed:sydney-opera': { unescoRef: '166', unescoYear: 2007 },
  'seed:unesco-angkor': { unescoRef: '668', unescoYear: 1992 },
  'seed:unesco-kiyomizu': { unescoRef: '688', unescoYear: 1994 },
  'seed:unesco-mutianyu': { unescoRef: '438', unescoYear: 1987 },
  'seed:unesco-taj-mahal': { unescoRef: '252', unescoYear: 1983 },
  'seed:unesco-acropolis': { unescoRef: '404', unescoYear: 1987 },
  'seed:unesco-stonehenge': { unescoRef: '373', unescoYear: 1986 },
  'seed:unesco-statue-liberty': { unescoRef: '307', unescoYear: 1984 },
  'seed:unesco-machu-picchu': { unescoRef: '274', unescoYear: 1983 },
  'seed:airport-sin': { iata: 'SIN', airportTier: 'large' },
  'seed:airport-hnd': { iata: 'HND', airportTier: 'large' },
  'seed:airport-nrt': { iata: 'NRT', airportTier: 'large' },
  'seed:airport-pek': { iata: 'PEK', airportTier: 'large' },
  'seed:airport-pkx': { iata: 'PKX', airportTier: 'large' },
  'seed:airport-pvg': { iata: 'PVG', airportTier: 'large' },
  'seed:airport-sha': { iata: 'SHA', airportTier: 'large' },
  'seed:airport-hkg': { iata: 'HKG', airportTier: 'large' },
  'seed:airport-icn': { iata: 'ICN', airportTier: 'large' },
  'seed:airport-dxb': { iata: 'DXB', airportTier: 'large' },
  'seed:airport-lhr': { iata: 'LHR', airportTier: 'large' },
  'seed:airport-lgw': { iata: 'LGW', airportTier: 'large' },
  'seed:airport-cdg': { iata: 'CDG', airportTier: 'large' },
  'seed:airport-jfk': { iata: 'JFK', airportTier: 'large' },
  'seed:airport-syd': { iata: 'SYD', airportTier: 'large' },
};

export function inferContinent(countryCode?: string, country?: string): string {
  const cc = (countryCode || '').trim().toUpperCase();
  if (CONTINENT_BY_CC[cc]) return CONTINENT_BY_CC[cc];
  const c = (country || '').toLowerCase();
  if (/singapore|japan|china|india|cambodia|thailand|vietnam|korea|indonesia|malaysia|emirates|dubai|qatar|turkey/.test(c)) return 'Asia';
  if (/italy|france|united kingdom|england|scotland|germany|spain|greece|portugal|switzerland|netherlands|austria/.test(c)) return 'Europe';
  if (/united states|usa|canada|mexico/.test(c)) return 'North America';
  if (/peru|brazil|argentina|chile|colombia|ecuador/.test(c)) return 'South America';
  if (/egypt|morocco|south africa|kenya|tanzania/.test(c)) return 'Africa';
  if (/australia|new zealand|fiji/.test(c)) return 'Oceania';
  return '';
}

/** Infer city, country & continent from formattedAddress for legacy records. */
export function resolvePlaceGeo(p: {
  area?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  continent?: string;
  address?: string;
}) {
  let city = p.city?.trim() || '';
  let country = p.country?.trim() || '';
  const countryCode = p.countryCode?.trim() || '';

  if ((!city || !country) && p.address) {
    const parts = p.address
      .split(',')
      .map((s) => s.replace(/\b\d{4,7}\b/g, '').trim())
      .filter(Boolean);
    if (!country && parts.length >= 1) country = parts[parts.length - 1];
    if (!city && parts.length >= 2) city = parts[parts.length - 2];
  }
  if (!city && p.area) city = p.area;
  if (!city && country) city = country;
  const resolvedCode = resolveCountryCode(countryCode, country) || countryCode;
  const continent = p.continent?.trim() || inferContinent(resolvedCode, country);
  return {
    city: city || 'Unknown City',
    country: country || 'Unknown Country',
    countryCode: resolvedCode,
    continent,
  };
}

function hydrateSave(raw?: Partial<Save>): Save {
  const base = { ...blankSave(), ...raw };
  const records: Record<string, Record_> = {};
  for (const [k, r] of Object.entries(base.records || {})) {
    const geo = resolvePlaceGeo(r);
    const meta = KNOWN_META[k] || {};
    records[k] = {
      ...r,
      city: r.city || geo.city,
      country: r.country || geo.country,
      countryCode: r.countryCode || geo.countryCode,
      continent: r.continent || geo.continent || undefined,
      unescoRef: r.unescoRef || meta.unescoRef,
      unescoYear: r.unescoYear || meta.unescoYear,
      iata: r.iata || meta.iata,
      airportTier: r.airportTier || meta.airportTier,
    };
  }
  return { ...base, records };
}

export function hydrateStore(raw?: Partial<Store>): Store {
  return { real: hydrateSave(raw?.real), demo: hydrateSave(raw?.demo) };
}

export function hasAnyLocalProgress(store: Store): boolean {
  return (
    Object.keys(store.real.records).length > 0 ||
    Object.keys(store.demo.records).length > 0 ||
    Object.keys(store.real.active).length > 0 ||
    Object.keys(store.demo.active).length > 0 ||
    store.real.xp > 0 ||
    store.demo.xp > 0
  );
}

export function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { real: blankSave(), demo: blankSave() };
    const parsed = JSON.parse(raw) as Partial<Store>;
    return hydrateStore(parsed);
  } catch {
    return { real: blankSave(), demo: blankSave() };
  }
}

export function save(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (e) {
    // Quota is usually photos. Drop the oldest photos and try once more.
    try {
      const trimmed: Store = JSON.parse(JSON.stringify(store));
      for (const mode of ['real', 'demo'] as Mode[]) {
        for (const r of Object.values(trimmed[mode].records)) r.photos = r.photos.slice(-1);
      }
      localStorage.setItem(KEY, JSON.stringify(trimmed));
    } catch {
      console.warn('Could not persist progress', e);
    }
  }
}

export const resetMode = (store: Store, mode: Mode): Store => ({ ...store, [mode]: blankSave() });

/* ---------------- XP, paid at most once per task ---------------- */
export function awardKey(placeId: string, taskId: string) {
  return `${placeId}:${taskId}`;
}

export function payOut(save_: Save, placeId: string, taskId: string, xp: number): { save: Save; paid: number } {
  const key = awardKey(placeId, taskId);
  if (save_.awarded.includes(key)) return { save: save_, paid: 0 };
  return { save: { ...save_, xp: save_.xp + xp, awarded: [...save_.awarded, key] }, paid: xp };
}

/* ---------------- quest progress ---------------- */
export const requiredTasks = (q: Quest) => q.tasks.filter((t) => t.required);
export const requiredDone = (q: Quest) => requiredTasks(q).every((t) => t.done);
export const allDone = (q: Quest) => q.tasks.every((t) => t.done);
export const doneCount = (q: Quest) => q.tasks.filter((t) => t.done).length;

export function setTask(bundle: QuestBundle, taskId: string, patch: Partial<Task>): QuestBundle {
  return { ...bundle, quest: { ...bundle.quest, tasks: bundle.quest.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) } };
}

export function addTask(bundle: QuestBundle, title: string, xp: number, lang: Lang = 'en'): QuestBundle {
  const id = `p${Date.now().toString(36)}`;
  const zh = lang === 'zh';
  const task: Task = {
    id,
    title: title.slice(0, 90),
    description: zh ? '你在此地设定的专属探索小目标。' : 'Your own personal challenge for this place.',
    type: 'personal',
    criteria: zh ? '由你亲自确认完成。' : 'Marked complete by you.',
    required: false,
    xp,
    source: 'player',
    done: false,
  };
  return { ...bundle, quest: { ...bundle.quest, tasks: [...bundle.quest.tasks, task] } };
}

export function editTask(bundle: QuestBundle, taskId: string, title: string): QuestBundle {
  const clean = title.trim().slice(0, 90);
  if (!clean) return bundle;
  return setTask(bundle, taskId, { title: clean });
}

export function removeTask(bundle: QuestBundle, taskId: string): QuestBundle {
  return { ...bundle, quest: { ...bundle.quest, tasks: bundle.quest.tasks.filter((t) => t.id !== taskId) } };
}

/* ---------------- unlocking ---------------- */
export function makeRecord(
  place: Place,
  bundle: QuestBundle,
  mode: Mode,
  existing?: Record_,
  photos: string[] = [],
  unlockRadiusM?: number
): Record_ {
  const q = bundle.quest;
  const geo = resolvePlaceGeo(place);
  const meta = KNOWN_META[place.placeId] || {};
  return {
    placeId: place.placeId,
    name: place.name,
    nameZh: place.nameZh || existing?.nameZh,
    area: place.area,
    areaZh: place.areaZh || existing?.areaZh,
    city: place.city || existing?.city || geo.city,
    cityZh: place.cityZh || existing?.cityZh,
    country: place.country || existing?.country || geo.country,
    countryZh: place.countryZh || existing?.countryZh,
    countryCode: place.countryCode || existing?.countryCode || geo.countryCode,
    continent: place.continent || existing?.continent || geo.continent || undefined,
    iata: place.iata || existing?.iata || meta.iata,
    airportTier: place.airportTier || existing?.airportTier || meta.airportTier,
    unescoRef: place.unescoRef || existing?.unescoRef || meta.unescoRef,
    unescoYear: place.unescoYear || existing?.unescoYear || meta.unescoYear,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
    category: place.category || (meta.iata ? 'airport' : 'landmark'),
    questTitle: q.title,
    story: bundle.story,
    sources: bundle.sources || [],
    unlockedAt: existing?.unlockedAt ?? Date.now(),
    unlockRadiusM: existing?.unlockRadiusM ?? unlockRadiusM,
    xp: q.tasks.filter((t) => t.done).reduce((n, t) => n + t.xp, 0) + COMPLETION_BONUS,
    tasksDone: doneCount(q),
    tasksTotal: q.tasks.length,
    mastered: allDone(q),
    photos: [...(existing?.photos ?? []), ...photos].slice(-12),
    photoSpots: q.photoSpots?.length ? q.photoSpots : existing?.photoSpots,
    note: existing?.note ?? '',
    voice: existing?.voice,
    simulated: mode === 'demo',
  };
}

/**
 * Create a permanent Passport & Fog-of-War unlock record for a place the user has already
 * visited in real life (manual footprint check-in).
 */
export function makeVisitedRecord(
  place: Place,
  opts: {
    mode: Mode;
    lang?: Lang;
    visitedAt?: number;
    unlockRadiusM?: number;
    note?: string;
    existing?: Record_;
  }
): Record_ {
  const { mode, lang = 'zh', visitedAt, unlockRadiusM, note = '', existing } = opts;
  const zh = lang === 'zh';
  const geo = resolvePlaceGeo(place);
  const meta = KNOWN_META[place.placeId] || {};
  const dispName = zh ? place.nameZh || place.name : place.name;
  const where = [
    zh ? place.cityZh || place.city || geo.city : place.city || geo.city,
    zh ? place.countryZh || place.country || geo.country : place.country || geo.country,
  ]
    .filter((v, i, a) => v && v !== 'Unknown City' && v !== 'Unknown Country' && a.indexOf(v) === i)
    .join(zh ? ' · ' : ', ');

  const defaultStory = place.blurb
    ? `${place.blurb}\n\n${
        zh
          ? `这处位于${where || '远方'}的坐标已由你凭真实旅行足迹点亮，周边的战争迷雾随之永久消散。`
          : `Unlocked from your personal travel history in ${where || 'the world'}, clearing the surrounding fog of war.`
      }`
    : zh
      ? `你曾亲自踏足${dispName}${where ? `（${where}）` : ''}。这枚过往足迹已正式收入你的探险家数字护照，并为你永久拨开了这片土地上的战争迷雾。\n\n你可以随时在下方的「个人旅行随笔」或语音记录中写下当时的旅途回忆与故事。`
      : `You have visited ${dispName}${where ? ` (${where})` : ''}. This personal travel footprint is now embossed in your Explorer's Passport and permanently clears the fog of war around these coordinates.\n\nAdd your own travel notes, spoken memories, or photographs below anytime.`;

  return {
    placeId: place.placeId,
    name: place.name,
    nameZh: place.nameZh || existing?.nameZh,
    area: place.area,
    areaZh: place.areaZh || existing?.areaZh,
    city: place.city || existing?.city || geo.city,
    cityZh: place.cityZh || existing?.cityZh,
    country: place.country || existing?.country || geo.country,
    countryZh: place.countryZh || existing?.countryZh,
    countryCode: place.countryCode || existing?.countryCode || geo.countryCode,
    continent: place.continent || existing?.continent || geo.continent || undefined,
    iata: place.iata || existing?.iata || meta.iata,
    airportTier: place.airportTier || existing?.airportTier || meta.airportTier,
    unescoRef: place.unescoRef || existing?.unescoRef || meta.unescoRef,
    unescoYear: place.unescoYear || existing?.unescoYear || meta.unescoYear,
    address: place.address || existing?.address,
    lat: place.lat,
    lng: place.lng,
    category: place.category || (meta.iata ? 'airport' : 'landmark'),
    questTitle: existing?.questTitle || (zh ? '过往足迹点亮 · 迷雾已驱散' : 'Visited Footprint · Fog Cleared'),
    story: existing?.story || defaultStory,
    sources: existing?.sources || [],
    unlockedAt: visitedAt ?? existing?.unlockedAt ?? Date.now(),
    unlockRadiusM: unlockRadiusM ?? existing?.unlockRadiusM ?? 250,
    xp: existing?.xp ?? COMPLETION_BONUS,
    tasksDone: Math.max(1, existing?.tasksDone ?? 1),
    tasksTotal: Math.max(1, existing?.tasksTotal ?? 1),
    mastered: existing?.mastered ?? false,
    photos: existing?.photos ?? [],
    photoSpots: existing?.photoSpots,
    note: note.trim() ? note.trim() : existing?.note ?? '',
    voice: existing?.voice,
    simulated: mode === 'demo',
  };
}

/* ---------------- collection statistics (Places Been style) ---------------- */
export function collectionStats(save_: Save) {
  const rs = Object.values(save_.records);
  const continents = new Set<string>();
  const countries = new Set<string>();
  const countryCodes = new Set<string>();
  const cities = new Set<string>();

  let unescoSites = 0;
  let largeAirports = 0;
  let mediumAirports = 0;
  const airportCountrySet = new Set<string>();

  for (const r of rs) {
    const geo = resolvePlaceGeo(r);
    const iso = resolveCountryCode(r.countryCode || geo.countryCode, r.country || geo.country);
    const countryKey = iso || geo.country;
    if (geo.continent) continents.add(geo.continent);
    if (geo.country && geo.country !== 'Unknown Country' && countryKey) countries.add(countryKey);
    if (iso) countryCodes.add(iso);
    if (geo.city && geo.city !== 'Unknown City') cities.add(geo.city);
    if (r.unescoRef) unescoSites++;
    if (r.category === 'airport' || r.iata) {
      if (r.airportTier === 'medium') mediumAirports++;
      else largeAirports++;
      if (countryKey && geo.country !== 'Unknown Country') airportCountrySet.add(countryKey);
    }
  }

  // % of the 195 UN sovereign countries visited
  const worldPct = Number(((countries.size / 195) * 100).toFixed(2));

  return {
    places: rs.length,
    continents: continents.size,
    countries: countries.size,
    countryCodes: [...countryCodes],
    cities: cities.size,
    unescoSites,
    largeAirports,
    mediumAirports,
    totalAirports: largeAirports + mediumAirports,
    airportCountries: airportCountrySet.size,
    worldPct,
  };
}

/* ---------------- global achievements ---------------- */
export type Achievement = { id: string; name: string; hint: string; got: boolean; progress: string };

export function achievements(save_: Save, lang: Lang = 'en'): Achievement[] {
  const rs = Object.values(save_.records);
  const stats = collectionStats(save_);
  const by = (cat: string) => rs.filter((r) => r.category === cat).length;
  const zh = lang === 'zh';

  const mk = (id: string, name: string, hint: string, have: number, need: number): Achievement => ({
    id,
    name,
    hint,
    got: have >= need,
    progress: `${Math.min(have, need)}/${need}`,
  });
  return [
    mk('first', zh ? '初踏征途' : 'First Adventure', zh ? '在全球任意地点解锁第一枚探索印章' : 'Complete your first location anywhere in the world', rs.length, 1),
    mk('globetrotter', zh ? '环球行者' : 'Globetrotter', zh ? '在至少 2 个不同国家或地区解锁探索坐标' : 'Explore and unlock locations in multiple countries', stats.countries, 2),
    mk('unesco', zh ? '世遗守护者' : 'World Heritage Keeper', zh ? '解锁 3 处联合国教科文组织世界遗产' : 'Unlock 3 UNESCO World Heritage Sites', stats.unescoSites, 3),
    mk('skyfarer', zh ? '云端航行家' : 'Skyfarer', zh ? '收集 3 枚全球机场 IATA 航空印章' : 'Collect 3 Airport flight stamps around the world', stats.totalAirports, 3),
    mk('heritage', zh ? '古迹寻踪人' : 'Heritage Hunter', zh ? '探索并解锁 5 处历史古迹地标' : 'Explore 5 historical landmarks', by('history'), 5),
    mk('nature', zh ? '山野博物家' : 'Nature Explorer', zh ? '探索并解锁 5 处自然公园或生态景点' : 'Explore 5 natural attractions or parks', by('nature'), 5),
    mk('urban', zh ? '城市漫游家' : 'Urban Wanderer', zh ? '累计解锁 10 处城市探索坐标' : 'Explore 10 locations across cities', rs.length, 10),
    mk('master', zh ? '传奇大制图师' : 'Master Cartographer', zh ? '在一处地点完成全部必做与选做挑战（精通）' : 'Master a location by completing every optional & personal challenge', rs.filter((r) => r.mastered).length, 1),
  ];
}
