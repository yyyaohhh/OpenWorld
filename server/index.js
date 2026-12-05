import './env.js'; // must be first: other modules read process.env at load time
import express from 'express';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as ai from './gemini.js';
import {
  dbCacheGet,
  dbCacheSet,
  exportBackupBundle,
  getDbStats,
  getPhotoBlob,
  getStoreFromDb,
  importBackupBundle,
  mergeStoreIntoDb,
  saveStoreToDb,
} from './db.js';
import {
  detectOpenAiCompatibleModels,
  getActiveAiConfig,
  getPublicAiSettings,
  saveUserAiSettings,
  testAiConnection,
} from './aiConfig.js';
import { hasLocalNeuralTts, resolveVoiceProfileKey, synthesizeGentleVoice, warmUpTts } from './tts.js';
import {
  nearby,
  nearbyMajorAirports,
  searchPlaces,
  wikiNearby,
  wikiSummary,
  hasPlaces,
  photoUrl,
  resolvePlaceImageUrl,
  resolvePlaceSpotPhotos,
  metresBetween,
  categoryOf,
  parseGeo,
  enrichCollections,
} from './places.js';
import { MAJOR_CIVIL_AIRPORTS } from './seed/majorAirports.js';
import {
  DEMO_LOCATIONS,
  WORLD_DEMO_LOCATIONS,
  UNESCO_LOCATIONS,
  AIRPORT_LOCATIONS,
  FALLBACK_PLACES,
} from './seed/landmarks.js';
import { buildDefaultPhotoSpots } from './seed/photoSpots.js';
import { QUESTS_ZH } from './seed/questsZh.js';

const here = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '28mb' }));

const SEED = JSON.parse(readFileSync(join(here, 'seed/quests.json'), 'utf8'));
const UNLOCK_RADIUS_M = Number(process.env.UNLOCK_RADIUS_M) || 150;

/* ---------- Two-tier TTL cache: L1 memory + L2 persistent SQLite (.data/terra.db) ---------- */
const cache = new Map();
const TTL = 6 * 60 * 60 * 1000;
const cacheGet = (k) => {
  const hit = cache.get(k);
  if (hit) {
    if (Date.now() - hit.at <= TTL) return hit.value;
    cache.delete(k);
  }
  const persisted = dbCacheGet('api', k);
  if (persisted !== null) {
    cache.set(k, { at: Date.now(), value: persisted });
    return persisted;
  }
  return null;
};
const cacheSet = (k, value) => {
  cache.set(k, { at: Date.now(), value });
  dbCacheSet('api', k, value, TTL);
  return value;
};

const fail = (res, e) => {
  const status = e?.status && e.status >= 400 && e.status < 600 ? e.status : 500;
  console.error('[terra]', status, e?.message || e);
  res.status(status).json({ error: String(e?.message || e).slice(0, 400) });
};

const pickLang = (req) => ((req.query?.lang || req.body?.lang) === 'zh' ? 'zh' : 'en');

const asPlace = (b = {}) => {
  const address = String(b.address || '').slice(0, 300);
  const parsed = parseGeo([], address);
  return enrichCollections({
    placeId: String(b.placeId || '').slice(0, 200),
    name: String(b.name || '').slice(0, 200),
    nameZh: b.nameZh ? String(b.nameZh).slice(0, 200) : undefined,
    address,
    area: String(b.area || parsed.area || '').slice(0, 120),
    areaZh: b.areaZh ? String(b.areaZh).slice(0, 120) : undefined,
    city: String(b.city || parsed.city || '').slice(0, 120),
    cityZh: b.cityZh ? String(b.cityZh).slice(0, 120) : undefined,
    country: String(b.country || parsed.country || '').slice(0, 120),
    countryZh: b.countryZh ? String(b.countryZh).slice(0, 120) : undefined,
    countryCode: String(b.countryCode || parsed.countryCode || '').slice(0, 8),
    continent: b.continent ? String(b.continent).slice(0, 40) : undefined,
    iata: b.iata ? String(b.iata).toUpperCase().slice(0, 4) : undefined,
    airportTier: b.airportTier === 'large' || b.airportTier === 'medium' ? b.airportTier : undefined,
    unescoRef: b.unescoRef ? String(b.unescoRef).slice(0, 24) : undefined,
    unescoYear: b.unescoYear ? Number(b.unescoYear) : undefined,
    kind: String(b.kind || '').slice(0, 120),
    category: String(b.category || '').slice(0, 40),
    blurb: String(b.blurb || '').slice(0, 400),
    lat: Number(b.lat),
    lng: Number(b.lng),
    photo: b.photo ? String(b.photo).slice(0, 600) : null,
    placePhotos: Array.isArray(b.placePhotos)
      ? b.placePhotos
          .slice(0, 8)
          .map((ph) => ({
            name: String(ph?.name || '').slice(0, 600),
            widthPx: Number(ph?.widthPx) || 0,
            heightPx: Number(ph?.heightPx) || 0,
            author: String(ph?.author || '').slice(0, 60),
            authorUri: String(ph?.authorUri || '').slice(0, 300),
          }))
          .filter((ph) => ph.name)
      : undefined,
    types: Array.isArray(b.types) ? b.types.slice(0, 8).map(String) : [],
  });
};

/* ---------- config the browser is allowed to know ---------- */
app.get('/api/config', (_req, res) => {
  res.json({
    mapsKey: process.env.MAPS_BROWSER_KEY || '',
    unlockRadiusM: UNLOCK_RADIUS_M,
    arrivalRadiusM: Math.max(60, Math.round(UNLOCK_RADIUS_M * 0.8)),
    hasGemini: ai.hasGemini(),
    aiSettings: getPublicAiSettings(),
    dbStats: getDbStats(),
    hasNeuralTts: hasLocalNeuralTts() || ai.hasGemini(),
    hasPlaces: hasPlaces(),
    demoLocations: DEMO_LOCATIONS,
    worldDemoLocations: WORLD_DEMO_LOCATIONS,
    unescoLocations: UNESCO_LOCATIONS,
    airportLocations: AIRPORT_LOCATIONS,
    xp: ai.XP,
    completionBonus: ai.COMPLETION_BONUS,
  });
});

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, ai: getActiveAiConfig().label, db: getDbStats(), gemini: ai.hasGemini(), places: hasPlaces() })
);

/* ---------- Local SQLite Database (.data/terra.db) store, photos & backup ---------- */
app.get('/api/db/stats', (_req, res) => {
  try {
    res.json(getDbStats());
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/db/store', (_req, res) => {
  try {
    res.json(getStoreFromDb());
  } catch (e) {
    fail(res, e);
  }
});

app.put('/api/db/store', (req, res) => {
  try {
    res.json(saveStoreToDb(req.body?.store || req.body));
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/db/sync', (req, res) => {
  try {
    res.json({ ...mergeStoreIntoDb(req.body?.store || req.body), migrated: true });
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/db/photos/:photoId', (req, res) => {
  try {
    const blob = getPhotoBlob(req.params.photoId);
    if (!blob) return res.status(404).end();
    res.setHeader('Content-Type', blob.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(blob.data);
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/db/export', (_req, res) => {
  try {
    const bundle = exportBackupBundle();
    const day = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="terra-incognita-backup-${day}.json"`);
    res.send(JSON.stringify(bundle, null, 2));
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/db/import', (req, res) => {
  try {
    const strategy = req.body?.strategy === 'replace' ? 'replace' : 'merge';
    const payload = req.body?.backup || req.body;
    res.json(importBackupBundle(payload, strategy));
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/ai-settings', (_req, res) => {
  res.json(getPublicAiSettings());
});

app.post('/api/ai-settings', (req, res) => {
  try {
    res.json(saveUserAiSettings(req.body || {}));
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/ai-settings/test', async (req, res) => {
  try {
    res.json(await testAiConnection(req.body || {}));
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/ai-settings/models', async (req, res) => {
  try {
    res.json(await detectOpenAiCompatibleModels(req.body?.baseUrl, req.body?.apiKey));
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/photo-spots', async (req, res) => {
  try {
    const lang = pickLang(req);
    const place = asPlace(req.body?.place || {});
    const photoSpots = buildDefaultPhotoSpots(place);
    const { spotPhotos, placePhotos } = await resolvePlaceSpotPhotos({ place, spots: photoSpots, lang });
    res.json({ photoSpots, spotPhotos, placePhotos });
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/place-photos', async (req, res) => {
  try {
    const lang = pickLang(req);
    const place = asPlace(req.body?.place || {});
    const spots = Array.isArray(req.body?.spots) ? req.body.spots.slice(0, 4) : [];
    const spotSig = spots.map((s) => String(s?.title || '').slice(0, 40)).join('|');
    const key = `place-photos:v2:${lang}:${place.placeId || `${place.name}:${place.lat?.toFixed(3)}`}:${spotSig}`;
    const cached = cacheGet(key);
    if (cached) return res.json(cached);
    const out = await resolvePlaceSpotPhotos({ place, spots, lang });
    res.json(cacheSet(key, out));
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- real places, worldwide ---------- */
async function globalFallbackNearby(lat, lng, radius = 4000, lang = 'en', filter = 'all') {
  if (filter === 'airport') {
    return { places: nearbyMajorAirports({ lat, lng, radius: Math.max(radius, 75000) }), source: 'verified-civil-airports' };
  }
  const localSeeds = FALLBACK_PLACES.filter((p) => p.category !== 'airport')
    .map((p) => ({
      ...p,
      distance: Math.round(metresBetween({ lat, lng }, p)),
      category: p.category || categoryOf(p.types),
    }))
    .filter((p) => p.distance <= Math.max(50000, radius * 4))
    .sort((a, b) => a.distance - b.distance);

  if (localSeeds.length >= 3) return { places: localSeeds, source: 'seed-fallback' };

  const wiki = await wikiNearby({ lat, lng, radius: Math.max(5000, radius), lang });
  const merged = [...localSeeds, ...wiki].sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  return { places: merged, source: wiki.length ? 'wiki-fallback' : 'seed-fallback' };
}

app.get('/api/places/nearby', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return res.status(400).json({ error: 'lat and lng are required' });
  const radius = Number(req.query.radius) || 3500;
  const filter = ['all', 'airport', 'unesco'].includes(String(req.query.filter)) ? String(req.query.filter) : 'all';
  const lang = pickLang(req);
  const key = `near:${lang}:${filter}:${lat.toFixed(3)}:${lng.toFixed(3)}:${radius}`;

  try {
    const cached = cacheGet(key);
    if (cached) return res.json(cached);
    if (!hasPlaces() && filter !== 'airport') return res.json(cacheSet(key, await globalFallbackNearby(lat, lng, radius, lang, filter)));
    const out = await nearby({ lat, lng, radius, filter, lang });
    if (out.places.length) return res.json(cacheSet(key, out));
    return res.json(cacheSet(key, await globalFallbackNearby(lat, lng, radius, lang, filter)));
  } catch (e) {
    console.error('[terra] places fell back:', e.message);
    res.json(await globalFallbackNearby(lat, lng, radius, lang, filter));
  }
});

app.get('/api/places/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ places: [], source: 'empty' });
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const lang = pickLang(req);
  const key = `search:${lang}:${q.toLowerCase()}:${Number.isFinite(lat) ? lat.toFixed(2) : ''}:${Number.isFinite(lng) ? lng.toFixed(2) : ''}`;

  try {
    const cached = cacheGet(key);
    if (cached) return res.json(cached);

    // Match built-in demo, UNESCO & Major Civil Airport catalogs (including Chinese names & 3-letter IATA codes like SIN / HND / NRT / PEK).
    const needle = q.toLowerCase();
    const majorHubPlaces = MAJOR_CIVIL_AIRPORTS.map((h) =>
      enrichCollections({
        placeId: `seed:airport-${h.iata.toLowerCase()}`,
        name: h.name,
        nameZh: h.nameZh,
        city: h.city,
        cityZh: h.cityZh,
        country: h.country,
        countryZh: h.countryZh,
        countryCode: h.countryCode,
        iata: h.iata,
        airportTier: 'large',
        category: 'airport',
        lat: h.lat,
        lng: h.lng,
        types: ['airport'],
      })
    );
    const catalogPool = [...FALLBACK_PLACES, ...majorHubPlaces];
    const seenIds = new Set();
    const seedHits = catalogPool.filter((p) => {
      if (seenIds.has(p.placeId)) return false;
      const hit =
        ((needle === 'unesco' || needle === '世界遗产' || needle === '世遗') && p.unescoRef) ||
        ((needle === 'airport' || needle === '机场') && p.category === 'airport') ||
        [p.name, p.nameZh, p.city, p.cityZh, p.country, p.countryZh, p.area, p.areaZh, p.iata].some(
          (s) => s && s.toLowerCase().includes(needle)
        );
      if (hit) seenIds.add(p.placeId);
      return hit;
    });

    const out = await searchPlaces({ query: q, lat, lng, limit: 8, lang });
    const seen = new Set(out.places.map((p) => p.placeId));
    const combined = [...out.places, ...seedHits.filter((s) => !seen.has(s.placeId))].slice(0, 10);
    res.json(cacheSet(key, { places: combined, source: out.source }));
  } catch (e) {
    fail(res, e);
  }
});

const placePhotoBufCache = new Map();
app.get('/api/places/photo', async (req, res) => {
  try {
    const photoName = String(req.query.name || '').slice(0, 700);
    const w = Math.min(1400, Math.max(240, Number(req.query.w) || 960));
    if (!photoName) return res.status(404).end();
    const cacheKey = `${photoName}|${w}`;
    const hit = placePhotoBufCache.get(cacheKey);
    if (hit) {
      res.set('content-type', hit.type).set('cache-control', 'public, max-age=86400').send(hit.buf);
      return;
    }

    const url = await photoUrl(photoName, w);
    if (!url) return res.status(404).end();

    const imgRes = await fetch(url, {
      headers: { Accept: 'image/*,*/*;q=0.8' },
      signal: AbortSignal.timeout(7000),
    });
    if (!imgRes.ok) return res.status(404).end();
    const type = imgRes.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length < 200 || buf.length > 8 * 1024 * 1024) return res.status(404).end();

    if (placePhotoBufCache.size >= 160) {
      const oldest = placePhotoBufCache.keys().next().value;
      if (oldest) placePhotoBufCache.delete(oldest);
    }
    placePhotoBufCache.set(cacheKey, { type, buf });
    res.set('content-type', type).set('cache-control', 'public, max-age=86400').send(buf);
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- Same-origin landmark image proxy for engraved Passport Stamps ---------- */
const stampImgCache = new Map();
app.get('/api/places/stamp-image', async (req, res) => {
  const placeId = String(req.query.placeId || '').slice(0, 180);
  const photo = String(req.query.photo || '').slice(0, 260);
  const name = String(req.query.name || '').slice(0, 180);
  const nameZh = String(req.query.nameZh || '').slice(0, 180);
  const city = String(req.query.city || '').slice(0, 120);
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const cacheKey = `${placeId}|${photo}|${name}|${nameZh}`;

  try {
    if (stampImgCache.has(cacheKey)) {
      const hit = stampImgCache.get(cacheKey);
      if (!hit) return res.status(404).end();
      res.set('content-type', hit.type).set('cache-control', 'public, max-age=86400').send(hit.buf);
      return;
    }

    const remoteUrl = await resolvePlaceImageUrl({ placeId, photo, name, nameZh, city, lat, lng });
    if (!remoteUrl) {
      stampImgCache.set(cacheKey, null);
      return res.status(404).end();
    }

    const imgRes = await fetch(remoteUrl, {
      headers: {
        'User-Agent': 'TerraIncognita/1.0 (https://github.com/yyyaohhh/Terra-Incognita)',
        Accept: 'image/*,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!imgRes.ok) {
      stampImgCache.set(cacheKey, null);
      return res.status(404).end();
    }
    const type = imgRes.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length < 200 || buf.length > 4 * 1024 * 1024) {
      return res.status(404).end();
    }
    if (stampImgCache.size >= 120) {
      const oldest = stampImgCache.keys().next().value;
      if (oldest) stampImgCache.delete(oldest);
    }
    stampImgCache.set(cacheKey, { type, buf });
    res.set('content-type', type).set('cache-control', 'public, max-age=86400').send(buf);
  } catch {
    res.status(404).end();
  }
});

/* ---------- A + B: story and quest ---------- */
app.post('/api/quest', async (req, res) => {
  try {
    const place = asPlace(req.body?.place);
    if (!place.name || !Number.isFinite(place.lat)) return res.status(400).json({ error: 'A place with a name and coordinates is required' });
    const profile = req.body?.profile || {};
    const fresh = Boolean(req.body?.fresh);
    const lang = pickLang(req);

    const seededEn = SEED[place.placeId];
    const seededZh = QUESTS_ZH[place.placeId];
    const serveSeed = () => {
      if (lang === 'zh' && seededZh) {
        return {
          story: seededZh.story,
          sources: seededEn?.sources || [],
          quest: ai.validateQuest(seededZh.quest, place, 'zh'),
          origin: 'seed-cache',
          grounded: (seededEn?.sources || []).length > 0,
          lang: 'zh',
        };
      }
      if (seededEn) {
        return {
          story: seededEn.story,
          sources: seededEn.sources || [],
          quest: ai.validateQuest(seededEn.quest, place, 'en'),
          origin: 'seed-cache',
          grounded: (seededEn.sources || []).length > 0,
          lang: 'en',
        };
      }
      return null;
    };

    if (!fresh) {
      const fromSeed = serveSeed();
      if (fromSeed) return res.json(fromSeed);
    }

    const key = `quest:${lang}:${place.placeId}:${(profile.interests || []).join(',')}:${profile.minutes || 30}`;
    if (!fresh) {
      const cached = cacheGet(key);
      if (cached) return res.json({ ...cached, origin: 'memory-cache', lang });
    }

    if (!ai.hasGemini()) {
      const fromSeed = serveSeed();
      if (fromSeed) return res.json(fromSeed);
      const wiki = await wikiSummary(place, lang);
      const fb = ai.atlasFallback(place, wiki, lang);
      return res.json(cacheSet(key, { ...fb, origin: 'atlas-fallback', lang }));
    }

    try {
      const wikiForAi = await wikiSummary(place, lang);
      const { story, sources, grounded, model: storyModel } = await ai.storyFor(place, lang, wikiForAi);
      const { quest, model: questModel } = await ai.questFor(place, story, profile, lang);
      const out = { story, sources, quest, grounded, lang, models: { story: storyModel, quest: questModel } };
      cacheSet(key, out);
      res.json({ ...out, origin: 'gemini-live' });
    } catch (e) {
      console.warn('[terra] live quest fell back to atlas survey:', e.message);
      const wiki = await wikiSummary(place, lang);
      const fb = ai.atlasFallback(place, wiki, lang);
      res.json({ ...fb, origin: 'atlas-fallback', lang });
    }
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- C: multimodal verification ---------- */
const MAX_BYTES = 10 * 1024 * 1024;
function media(body, field = 'image') {
  const m = body?.[field];
  const data = String(m?.data || '').replace(/^data:[^;]+;base64,/, '');
  if (!data) throw Object.assign(new Error(`No ${field} was uploaded`), { status: 400 });
  if (data.length * 0.75 > MAX_BYTES) throw Object.assign(new Error(`${field} is too large`), { status: 413 });
  return { data, mimeType: String(m?.mimeType || '').slice(0, 80) || 'application/octet-stream' };
}

app.post('/api/verify/photo', async (req, res) => {
  try {
    const { data, mimeType } = media(req.body, 'image');
    const lang = pickLang(req);
    const verdict = await ai.verifyPhoto({ task: req.body?.task || {}, place: req.body?.place || {}, data, mimeType, lang });
    res.json(verdict);
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/verify/sound', async (req, res) => {
  try {
    const { data, mimeType } = media(req.body, 'audio');
    const lang = pickLang(req);
    const verdict = await ai.verifySound({ task: req.body?.task || {}, place: req.body?.place || {}, data, mimeType, lang });
    res.json(verdict);
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- audio in: spoken note -> passport entry ---------- */
app.post('/api/journal', async (req, res) => {
  try {
    const { data, mimeType } = media(req.body, 'audio');
    const lang = pickLang(req);
    res.json(await ai.journal({ data, mimeType, placeName: String(req.body?.placeName || '').slice(0, 120), lang }));
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- audio out: Gentle Human Neural TTS (温柔女声 / 温柔男声) ---------- */
app.post('/api/narrate', async (req, res) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (!text) return res.status(400).json({ error: 'Nothing to read' });
    const lang = pickLang(req);
    const profileKey = resolveVoiceProfileKey(req.body?.voice);
    const hash = createHash('sha1').update(text).digest('hex').slice(0, 16);
    const key = `tts:v2:${profileKey}:${lang}:${hash}`;

    const cached = cacheGet(key);
    if (cached) {
      res
        .set('content-type', 'audio/wav')
        .set('x-voice-profile', profileKey)
        .set('x-voice-speaker', cached.speaker || profileKey)
        .set('cache-control', 'public, max-age=3600')
        .send(cached.wav);
      return;
    }

    const ac = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) ac.abort();
    });

    let wav;
    let speaker = profileKey;
    if (hasLocalNeuralTts()) {
      const out = await synthesizeGentleVoice({ text, voice: profileKey, lang, signal: ac.signal });
      wav = out.wav;
      speaker = out.speaker;
    } else {
      const geminiVoice = profileKey === 'gentle-male' ? 'Puck' : 'Aoede';
      wav = (await ai.narrate({ text, voice: geminiVoice })).wav;
    }

    cacheSet(key, { wav, speaker });
    if (ac.signal.aborted || res.writableEnded) return;
    res
      .set('content-type', 'audio/wav')
      .set('x-voice-profile', profileKey)
      .set('x-voice-speaker', speaker)
      .set('cache-control', 'public, max-age=3600')
      .send(wav);
  } catch (e) {
    if (e?.aborted || res.writableEnded) return;
    fail(res, e);
  }
});

/* ---------- D: recommendations over real candidates ---------- */
const BUCKET_ROTATION = ['near-you', 'historical', 'nature', 'hidden-gem', 'somewhere-new', 'collection'];
function bucketFor(place, index) {
  if (place.category === 'history') return 'historical';
  if (place.category === 'nature') return 'nature';
  if (place.category === 'culture' || place.category === 'sacred') return index % 2 === 0 ? 'hidden-gem' : 'collection';
  return BUCKET_ROTATION[index % BUCKET_ROTATION.length];
}

app.post('/api/recommend', async (req, res) => {
  try {
    const at = { lat: Number(req.body?.lat), lng: Number(req.body?.lng) };
    if (!Number.isFinite(at.lat)) return res.status(400).json({ error: 'lat and lng are required' });
    const done = new Set((req.body?.completed || []).map(String));
    const profile = req.body?.profile || {};
    const lang = pickLang(req);
    const zh = lang === 'zh';

    let pool = [];
    try {
      pool = hasPlaces() ? (await nearby({ lat: at.lat, lng: at.lng, radius: Number(req.body?.radius) || 4500, lang })).places : [];
    } catch (e) {
      console.error('[terra] recommend places fell back:', e.message);
    }
    if (!pool.length) {
      pool = (await globalFallbackNearby(at.lat, at.lng, 5000, lang)).places;
    }

    const candidates = pool.filter((p) => !done.has(p.placeId)).sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0)).slice(0, 18);
    if (!candidates.length) {
      return res.json({
        picks: [],
        note: zh
          ? '附近坐标均已解锁！平移地图或搜索另一座城市，继续开拓未知领域。'
          : 'Everything nearby is already unlocked. Pan or search a new city to explore further.',
      });
    }
    const fallbackPick = (p, idx) => ({
      ...p,
      bucket: bucketFor(p, idx),
      hook:
        p.blurb ||
        p.kind ||
        (zh
          ? `位于${p.cityZh || p.city || '附近区域'}的待解锁地标`
          : `Unmapped ${p.category || 'landmark'} in ${p.city || 'this area'}`),
      reason:
        p.distance != null
          ? zh
            ? `距当前位置 ${p.distance < 1000 ? `${p.distance} 米` : `${(p.distance / 1000).toFixed(1)} 公里`}。`
            : `${p.distance < 1000 ? `${p.distance} m` : `${(p.distance / 1000).toFixed(1)} km`} from your current position.`
          : zh
            ? '附近尚未拨开迷雾的坐标。'
            : 'Unexplored ground nearby.',
      minutes: 30,
    });

    if (!ai.hasGemini()) {
      return res.json({
        picks: candidates.slice(0, 6).map(fallbackPick),
        origin: 'distance-only',
      });
    }

    const { picks, model } = await ai.recommend({ candidates, profile, lang });
    res.json({
      picks: picks.length ? picks : candidates.slice(0, 6).map(fallbackPick),
      origin: 'gemini',
      model,
    });
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- static SPA ---------- */
const dist = join(here, '..', 'dist');
app.use(express.static(dist, { maxAge: '1h', index: false }));
app.get('*', (_req, res) => res.sendFile(join(dist, 'index.html'), (err) => err && res.status(404).send('Build the frontend first: npm run build')));

const port = process.env.PORT || 8080;
app.listen(port, () => {
  const aiCfg = getActiveAiConfig();
  const dbInfo = getDbStats();
  console.log(
    `[terra] listening on :${port}  db=${dbInfo.dbPath}(SQLite ${dbInfo.sqliteVersion}) ai=${aiCfg.label} neuralTts=${hasLocalNeuralTts()} places=${hasPlaces()} unlockRadius=${UNLOCK_RADIUS_M}m`
  );
  void warmUpTts();
});
