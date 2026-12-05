import Database from 'better-sqlite3';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = join(here, '..', '.data');
export const DB_FILE = join(DATA_DIR, 'terra.db');

mkdirSync(DATA_DIR, { recursive: true });

export const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('foreign_keys = ON');

const SQLITE_VERSION = db.prepare('SELECT sqlite_version() AS v').get()?.v || '3.x';

db.exec(`
  CREATE TABLE IF NOT EXISTS explorer_profiles (
    mode TEXT PRIMARY KEY CHECK (mode IN ('real', 'demo')),
    xp INTEGER NOT NULL DEFAULT 0,
    awarded_json TEXT NOT NULL DEFAULT '[]',
    interests_json TEXT NOT NULL DEFAULT '["history","architecture","hidden gems"]',
    minutes INTEGER NOT NULL DEFAULT 30,
    unlock_radius_m INTEGER,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS passport_records (
    mode TEXT NOT NULL CHECK (mode IN ('real', 'demo')),
    place_id TEXT NOT NULL,
    name TEXT NOT NULL,
    name_zh TEXT,
    city TEXT,
    city_zh TEXT,
    country TEXT,
    country_zh TEXT,
    country_code TEXT,
    continent TEXT,
    iata TEXT,
    airport_tier TEXT,
    unesco_ref TEXT,
    unesco_year INTEGER,
    lat REAL NOT NULL DEFAULT 0,
    lng REAL NOT NULL DEFAULT 0,
    category TEXT NOT NULL DEFAULT 'landmark',
    unlocked_at INTEGER NOT NULL,
    unlock_radius_m INTEGER,
    xp INTEGER NOT NULL DEFAULT 0,
    tasks_done INTEGER NOT NULL DEFAULT 0,
    tasks_total INTEGER NOT NULL DEFAULT 0,
    mastered INTEGER NOT NULL DEFAULT 0,
    note TEXT NOT NULL DEFAULT '',
    simulated INTEGER NOT NULL DEFAULT 0,
    record_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (mode, place_id)
  );

  CREATE INDEX IF NOT EXISTS idx_passport_records_unlocked
    ON passport_records (mode, unlocked_at DESC);

  CREATE INDEX IF NOT EXISTS idx_passport_records_country
    ON passport_records (mode, country_code);

  CREATE TABLE IF NOT EXISTS record_photos (
    photo_id TEXT PRIMARY KEY,
    mode TEXT NOT NULL,
    place_id TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    data BLOB NOT NULL,
    byte_size INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_record_photos_place
    ON record_photos (mode, place_id);

  CREATE TABLE IF NOT EXISTS active_quests (
    mode TEXT NOT NULL CHECK (mode IN ('real', 'demo')),
    place_id TEXT NOT NULL,
    quest_title TEXT,
    difficulty TEXT,
    total_xp INTEGER NOT NULL DEFAULT 0,
    bundle_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (mode, place_id)
  );

  CREATE TABLE IF NOT EXISTS kv_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS http_cache (
    cache_key TEXT PRIMARY KEY,
    namespace TEXT NOT NULL,
    value_json TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_http_cache_expires
    ON http_cache (expires_at);
`);

const MODES = ['real', 'demo'];

function blankSave() {
  return {
    xp: 0,
    active: {},
    awarded: [],
    records: {},
    interests: ['history', 'architecture', 'hidden gems'],
    minutes: 30,
  };
}

function safeJsonParse(str, fallback) {
  if (!str || typeof str !== 'string') return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

/* ---------------- KV Settings ---------------- */

const stmtGetKv = db.prepare('SELECT value_json FROM kv_settings WHERE key = ?');
const stmtSetKv = db.prepare(`
  INSERT INTO kv_settings (key, value_json, updated_at)
  VALUES (?, ?, ?)
  ON CONFLICT(key) DO UPDATE SET
    value_json = excluded.value_json,
    updated_at = excluded.updated_at
`);
const stmtDelKv = db.prepare('DELETE FROM kv_settings WHERE key = ?');

export function getKv(key, fallback = null) {
  const row = stmtGetKv.get(String(key));
  return row ? safeJsonParse(row.value_json, fallback) : fallback;
}

export function setKv(key, value) {
  stmtSetKv.run(String(key), JSON.stringify(value ?? null), Date.now());
  return value;
}

export function deleteKv(key) {
  stmtDelKv.run(String(key));
}

/* ---------------- Persistent TTL Cache ---------------- */

const stmtCacheGet = db.prepare('SELECT value_json, expires_at FROM http_cache WHERE cache_key = ?');
const stmtCacheDel = db.prepare('DELETE FROM http_cache WHERE cache_key = ?');
const stmtCacheSet = db.prepare(`
  INSERT INTO http_cache (cache_key, namespace, value_json, created_at, expires_at)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(cache_key) DO UPDATE SET
    namespace = excluded.namespace,
    value_json = excluded.value_json,
    created_at = excluded.created_at,
    expires_at = excluded.expires_at
`);
const stmtCachePrune = db.prepare('DELETE FROM http_cache WHERE expires_at <= ?');

let writesSincePrune = 0;

export function dbCacheGet(namespace, rawKey) {
  const fullKey = `${namespace}:${rawKey}`;
  const row = stmtCacheGet.get(fullKey);
  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    stmtCacheDel.run(fullKey);
    return null;
  }
  return safeJsonParse(row.value_json, null);
}

export function dbCacheSet(namespace, rawKey, value, ttlMs = 60 * 60 * 1000) {
  const now = Date.now();
  const fullKey = `${namespace}:${rawKey}`;
  stmtCacheSet.run(fullKey, String(namespace), JSON.stringify(value), now, now + ttlMs);
  if (++writesSincePrune >= 50) {
    writesSincePrune = 0;
    try {
      stmtCachePrune.run(now);
    } catch {
      // ignore background prune errors
    }
  }
  return value;
}

export function pruneExpiredCache() {
  stmtCachePrune.run(Date.now());
}

/* ---------------- Binary Photo Storage ---------------- */

const DATA_URL_RE = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\r\n]+)$/;
const DB_PHOTO_URL_RE = /^\/api\/db\/photos\/([a-f0-9]{16,64})$/i;

const stmtInsertPhoto = db.prepare(`
  INSERT OR IGNORE INTO record_photos (photo_id, mode, place_id, mime_type, data, byte_size, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
const stmtGetPhoto = db.prepare('SELECT mime_type, data FROM record_photos WHERE photo_id = ?');

export function storePhotoIfDataUrl(photoStr, mode, placeId) {
  if (typeof photoStr !== 'string' || !photoStr) return null;
  const trimmed = photoStr.trim();
  if (DB_PHOTO_URL_RE.test(trimmed)) return trimmed;

  const m = DATA_URL_RE.exec(trimmed);
  if (!m) {
    // Already an external or relative URL
    return trimmed.slice(0, 2000);
  }
  const mimeType = m[1].toLowerCase();
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > 12 * 1024 * 1024) return null;

  const photoId = createHash('sha256').update(buf).digest('hex').slice(0, 32);
  stmtInsertPhoto.run(photoId, mode, String(placeId || ''), mimeType, buf, buf.length, Date.now());
  return `/api/db/photos/${photoId}`;
}

export function getPhotoBlob(photoId) {
  const cleanId = String(photoId || '').trim().toLowerCase();
  if (!/^[a-f0-9]{16,64}$/.test(cleanId)) return null;
  const row = stmtGetPhoto.get(cleanId);
  if (!row) return null;
  return { mimeType: row.mime_type, data: row.data };
}

function photoUrlToDataUrl(photoStr) {
  const m = DB_PHOTO_URL_RE.exec(String(photoStr || '').trim());
  if (!m) return photoStr;
  const blob = getPhotoBlob(m[1]);
  if (!blob) return photoStr;
  return `data:${blob.mimeType};base64,${blob.data.toString('base64')}`;
}

/* ---------------- Explorer Store Persistence ---------------- */

const stmtGetProfile = db.prepare('SELECT * FROM explorer_profiles WHERE mode = ?');
const stmtUpsertProfile = db.prepare(`
  INSERT INTO explorer_profiles (mode, xp, awarded_json, interests_json, minutes, unlock_radius_m, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(mode) DO UPDATE SET
    xp = excluded.xp,
    awarded_json = excluded.awarded_json,
    interests_json = excluded.interests_json,
    minutes = excluded.minutes,
    unlock_radius_m = excluded.unlock_radius_m,
    updated_at = excluded.updated_at
`);

const stmtGetRecordsByMode = db.prepare('SELECT record_json FROM passport_records WHERE mode = ? ORDER BY unlocked_at DESC');
const stmtDeleteRecordsByMode = db.prepare('DELETE FROM passport_records WHERE mode = ?');
const stmtInsertRecord = db.prepare(`
  INSERT INTO passport_records (
    mode, place_id, name, name_zh, city, city_zh, country, country_zh, country_code, continent,
    iata, airport_tier, unesco_ref, unesco_year, lat, lng, category, unlocked_at, unlock_radius_m,
    xp, tasks_done, tasks_total, mastered, note, simulated, record_json, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?
  )
`);

const stmtGetActiveByMode = db.prepare('SELECT place_id, bundle_json FROM active_quests WHERE mode = ?');
const stmtDeleteActiveByMode = db.prepare('DELETE FROM active_quests WHERE mode = ?');
const stmtInsertActive = db.prepare(`
  INSERT INTO active_quests (mode, place_id, quest_title, difficulty, total_xp, bundle_json, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

function readSaveForMode(mode) {
  const base = blankSave();
  const prof = stmtGetProfile.get(mode);
  if (prof) {
    base.xp = Number(prof.xp) || 0;
    base.awarded = safeJsonParse(prof.awarded_json, []);
    base.interests = safeJsonParse(prof.interests_json, base.interests);
    base.minutes = Number(prof.minutes) || 30;
    if (prof.unlock_radius_m != null) base.unlockRadiusM = Number(prof.unlock_radius_m);
  }

  for (const row of stmtGetRecordsByMode.all(mode)) {
    const rec = safeJsonParse(row.record_json, null);
    if (rec && rec.placeId) {
      base.records[rec.placeId] = rec;
    }
  }

  for (const row of stmtGetActiveByMode.all(mode)) {
    const bundle = safeJsonParse(row.bundle_json, null);
    if (bundle && row.place_id) {
      base.active[row.place_id] = bundle;
    }
  }

  return base;
}

function normalizeSaveForWrite(rawSave, mode) {
  const s = { ...blankSave(), ...(rawSave && typeof rawSave === 'object' ? rawSave : {}) };
  const xp = Math.max(0, Math.floor(Number(s.xp) || 0));
  const awarded = Array.isArray(s.awarded) ? [...new Set(s.awarded.map((x) => String(x)))] : [];
  const interests = Array.isArray(s.interests) && s.interests.length
    ? s.interests.map((x) => String(x).slice(0, 40)).slice(0, 12)
    : ['history', 'architecture', 'hidden gems'];
  const minutes = Math.max(10, Math.min(240, Number(s.minutes) || 30));
  const unlockRadiusM = s.unlockRadiusM && Number.isFinite(Number(s.unlockRadiusM))
    ? Math.max(50, Math.min(5000, Math.round(Number(s.unlockRadiusM))))
    : undefined;

  const records = {};
  if (s.records && typeof s.records === 'object') {
    for (const [key, rawRec] of Object.entries(s.records)) {
      if (!rawRec || typeof rawRec !== 'object') continue;
      const placeId = String(rawRec.placeId || key).slice(0, 200);
      if (!placeId) continue;
      const rawPhotos = Array.isArray(rawRec.photos) ? rawRec.photos : [];
      const storedPhotos = rawPhotos
        .map((ph) => storePhotoIfDataUrl(ph, mode, placeId))
        .filter(Boolean)
        .slice(-12);
      records[placeId] = {
        ...rawRec,
        placeId,
        photos: storedPhotos,
      };
    }
  }

  const active = {};
  if (s.active && typeof s.active === 'object') {
    for (const [key, bundle] of Object.entries(s.active)) {
      if (!bundle || typeof bundle !== 'object' || !bundle.quest) continue;
      const placeId = String(key).slice(0, 200);
      if (!placeId) continue;
      active[placeId] = bundle;
    }
  }

  const normalized = { xp, active, awarded, records, interests, minutes };
  if (unlockRadiusM !== undefined) normalized.unlockRadiusM = unlockRadiusM;
  return normalized;
}

const txWriteStore = db.transaction((rawStore) => {
  const now = Date.now();
  const out = {};

  for (const mode of MODES) {
    const save = normalizeSaveForWrite(rawStore?.[mode], mode);
    out[mode] = save;

    stmtUpsertProfile.run(
      mode,
      save.xp,
      JSON.stringify(save.awarded),
      JSON.stringify(save.interests),
      save.minutes,
      save.unlockRadiusM ?? null,
      now
    );

    stmtDeleteRecordsByMode.run(mode);
    for (const r of Object.values(save.records)) {
      stmtInsertRecord.run(
        mode,
        r.placeId,
        String(r.name || 'Unnamed Place'),
        r.nameZh || null,
        r.city || null,
        r.cityZh || null,
        r.country || null,
        r.countryZh || null,
        r.countryCode || null,
        r.continent || null,
        r.iata || null,
        r.airportTier || null,
        r.unescoRef || null,
        r.unescoYear != null ? Number(r.unescoYear) : null,
        Number(r.lat) || 0,
        Number(r.lng) || 0,
        String(r.category || 'landmark'),
        Number(r.unlockedAt) || now,
        r.unlockRadiusM != null ? Number(r.unlockRadiusM) : null,
        Number(r.xp) || 0,
        Number(r.tasksDone) || 0,
        Number(r.tasksTotal) || 0,
        r.mastered ? 1 : 0,
        String(r.note || ''),
        r.simulated ? 1 : 0,
        JSON.stringify(r),
        now
      );
    }

    stmtDeleteActiveByMode.run(mode);
    for (const [placeId, bundle] of Object.entries(save.active)) {
      stmtInsertActive.run(
        mode,
        placeId,
        bundle?.quest?.title ? String(bundle.quest.title) : null,
        bundle?.quest?.difficulty ? String(bundle.quest.difficulty) : null,
        Number(bundle?.quest?.totalXp) || 0,
        JSON.stringify(bundle),
        now
      );
    }
  }

  return out;
});

function mergeRecords(dbRec, clientRec) {
  if (!dbRec) return clientRec;
  if (!clientRec) return dbRec;
  const photos = [...new Set([...(dbRec.photos || []), ...(clientRec.photos || [])])].slice(-12);
  const note = (clientRec.note || '').length > (dbRec.note || '').length ? clientRec.note : dbRec.note;
  return {
    ...clientRec,
    ...dbRec,
    nameZh: dbRec.nameZh || clientRec.nameZh,
    cityZh: dbRec.cityZh || clientRec.cityZh,
    countryZh: dbRec.countryZh || clientRec.countryZh,
    unlockedAt: Math.min(Number(dbRec.unlockedAt) || Date.now(), Number(clientRec.unlockedAt) || Date.now()),
    xp: Math.max(Number(dbRec.xp) || 0, Number(clientRec.xp) || 0),
    tasksDone: Math.max(Number(dbRec.tasksDone) || 0, Number(clientRec.tasksDone) || 0),
    tasksTotal: Math.max(Number(dbRec.tasksTotal) || 0, Number(clientRec.tasksTotal) || 0),
    mastered: Boolean(dbRec.mastered || clientRec.mastered),
    photos,
    note,
    voice: dbRec.voice || clientRec.voice,
  };
}

function mergeBundles(dbBundle, clientBundle) {
  if (!dbBundle) return clientBundle;
  if (!clientBundle) return dbBundle;
  const dbDone = (dbBundle.quest?.tasks || []).filter((t) => t.done).length;
  const clientDone = (clientBundle.quest?.tasks || []).filter((t) => t.done).length;
  return clientDone > dbDone ? clientBundle : dbBundle;
}

function mergeSingleSave(dbSave, clientSave) {
  const a = dbSave || blankSave();
  const b = clientSave || blankSave();

  const records = {};
  for (const id of new Set([...Object.keys(a.records || {}), ...Object.keys(b.records || {})])) {
    records[id] = mergeRecords(a.records?.[id], b.records?.[id]);
  }

  const active = {};
  for (const id of new Set([...Object.keys(a.active || {}), ...Object.keys(b.active || {})])) {
    active[id] = mergeBundles(a.active?.[id], b.active?.[id]);
  }

  const awarded = [...new Set([...(a.awarded || []), ...(b.awarded || [])])];
  const xp = Math.max(Number(a.xp) || 0, Number(b.xp) || 0);
  const interests = (a.interests && a.interests.length ? a.interests : b.interests) || ['history', 'architecture', 'hidden gems'];
  const minutes = a.minutes || b.minutes || 30;
  const unlockRadiusM = a.unlockRadiusM ?? b.unlockRadiusM;

  const merged = { xp, active, awarded, records, interests, minutes };
  if (unlockRadiusM !== undefined) merged.unlockRadiusM = unlockRadiusM;
  return merged;
}

export function getDbStats() {
  const recordsCount = db.prepare('SELECT COUNT(*) AS c FROM passport_records').get()?.c || 0;
  const activeQuestsCount = db.prepare('SELECT COUNT(*) AS c FROM active_quests').get()?.c || 0;
  const photosCount = db.prepare('SELECT COUNT(*) AS c FROM record_photos').get()?.c || 0;
  const cacheCount = db.prepare('SELECT COUNT(*) AS c FROM http_cache WHERE expires_at > ?').get(Date.now())?.c || 0;
  const updatedAt = db.prepare('SELECT MAX(updated_at) AS u FROM explorer_profiles').get()?.u || null;

  let sizeBytes = 0;
  for (const suffix of ['', '-wal', '-shm']) {
    const f = `${DB_FILE}${suffix}`;
    try {
      if (existsSync(f)) sizeBytes += statSync(f).size;
    } catch {
      // ignore stat errors
    }
  }

  return {
    engine: 'SQLite',
    sqliteVersion: SQLITE_VERSION,
    journalMode: 'WAL',
    dbPath: '.data/terra.db',
    sizeBytes,
    recordsCount,
    activeQuestsCount,
    photosCount,
    cacheCount,
    updatedAt,
  };
}

export function getStoreFromDb() {
  const store = {
    real: readSaveForMode('real'),
    demo: readSaveForMode('demo'),
  };
  const stats = getDbStats();
  const hasData =
    stats.recordsCount > 0 ||
    stats.activeQuestsCount > 0 ||
    store.real.xp > 0 ||
    store.demo.xp > 0;
  return { store, hasData, stats };
}

export function saveStoreToDb(store) {
  const saved = txWriteStore(store);
  return { store: saved, stats: getDbStats() };
}

export function mergeStoreIntoDb(clientStore) {
  const txMerge = db.transaction((incoming) => {
    const current = {
      real: readSaveForMode('real'),
      demo: readSaveForMode('demo'),
    };
    const merged = {
      real: mergeSingleSave(current.real, incoming?.real),
      demo: mergeSingleSave(current.demo, incoming?.demo),
    };
    return txWriteStore(merged);
  });
  const saved = txMerge(clientStore);
  return { store: saved, stats: getDbStats() };
}

export function exportBackupBundle() {
  const { store, stats } = getStoreFromDb();
  const portableStore = JSON.parse(JSON.stringify(store));

  // Re-inline SQLite binary photos back as portable data URLs so a single JSON file restores everything anywhere
  for (const mode of MODES) {
    for (const rec of Object.values(portableStore[mode]?.records || {})) {
      if (Array.isArray(rec.photos)) {
        rec.photos = rec.photos.map((ph) => photoUrlToDataUrl(ph));
      }
    }
  }

  return {
    schema: 'terra-incognita-sqlite-backup/v1',
    exportedAt: new Date().toISOString(),
    stats,
    store: portableStore,
  };
}

export function importBackupBundle(payload, strategy = 'merge') {
  const incomingStore = payload?.store && typeof payload.store === 'object' ? payload.store : payload;
  if (!incomingStore || (!incomingStore.real && !incomingStore.demo)) {
    throw Object.assign(new Error('Invalid Terra Incognita backup file'), { status: 400 });
  }
  if (strategy === 'replace') {
    return saveStoreToDb(incomingStore);
  }
  return mergeStoreIntoDb(incomingStore);
}
