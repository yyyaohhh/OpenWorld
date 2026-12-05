import './env.js'; // must be first: other modules read process.env at load time
import express from 'express';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as ai from './gemini.js';
import { nearby, hasPlaces, photoUrl, metresBetween, categoryOf } from './places.js';
import { DEMO_LOCATIONS, FALLBACK_PLACES } from './seed/landmarks.js';

const here = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '14mb' }));

const SEED = JSON.parse(readFileSync(join(here, 'seed/quests.json'), 'utf8'));
const UNLOCK_RADIUS_M = Number(process.env.UNLOCK_RADIUS_M) || 150;

/* ---------- tiny TTL cache: keeps the demo fast and the quota intact ---------- */
const cache = new Map();
const TTL = 60 * 60 * 1000;
const cacheGet = (k) => {
  const hit = cache.get(k);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL) return cache.delete(k), null;
  return hit.value;
};
const cacheSet = (k, value) => (cache.set(k, { at: Date.now(), value }), value);

const fail = (res, e) => {
  const status = e?.status && e.status >= 400 && e.status < 600 ? e.status : 500;
  console.error('[terra]', status, e?.message || e);
  res.status(status).json({ error: String(e?.message || e).slice(0, 400) });
};

const asPlace = (b = {}) => ({
  placeId: String(b.placeId || '').slice(0, 200),
  name: String(b.name || '').slice(0, 200),
  address: String(b.address || '').slice(0, 300),
  lat: Number(b.lat),
  lng: Number(b.lng),
  types: Array.isArray(b.types) ? b.types.slice(0, 8).map(String) : [],
});

/* ---------- config the browser is allowed to know ---------- */
app.get('/api/config', (_req, res) => {
  res.json({
    mapsKey: process.env.MAPS_BROWSER_KEY || '',
    unlockRadiusM: UNLOCK_RADIUS_M,
    arrivalRadiusM: Math.max(60, Math.round(UNLOCK_RADIUS_M * 0.8)),
    hasGemini: ai.hasGemini(),
    hasPlaces: hasPlaces(),
    demoLocations: DEMO_LOCATIONS,
    xp: ai.XP,
    completionBonus: ai.COMPLETION_BONUS,
  });
});

app.get('/api/health', (_req, res) => res.json({ ok: true, gemini: ai.hasGemini(), places: hasPlaces() }));

/* ---------- real places ---------- */
app.get('/api/places/nearby', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return res.status(400).json({ error: 'lat and lng are required' });
  const radius = Number(req.query.radius) || 3000;
  const key = `near:${lat.toFixed(3)}:${lng.toFixed(3)}:${radius}`;

  const fallback = () => ({
    places: FALLBACK_PLACES.map((p) => ({ ...p, distance: Math.round(metresBetween({ lat, lng }, p)), category: p.category || categoryOf(p.types) }))
      .sort((a, b) => a.distance - b.distance),
    source: 'seed-fallback',
  });

  try {
    const cached = cacheGet(key);
    if (cached) return res.json(cached);
    if (!hasPlaces()) return res.json(cacheSet(key, fallback()));
    const out = await nearby({ lat, lng, radius });
    res.json(cacheSet(key, out.places.length ? out : fallback()));
  } catch (e) {
    console.error('[terra] places fell back:', e.message);
    res.json(fallback());
  }
});

app.get('/api/places/photo', async (req, res) => {
  try {
    const url = await photoUrl(String(req.query.name || ''), Number(req.query.w) || 800);
    if (!url) return res.status(404).end();
    res.redirect(302, url);
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- A + B: story and quest ---------- */
app.post('/api/quest', async (req, res) => {
  try {
    const place = asPlace(req.body?.place);
    if (!place.name || !Number.isFinite(place.lat)) return res.status(400).json({ error: 'A place with a name and coordinates is required' });
    const profile = req.body?.profile || {};
    const fresh = Boolean(req.body?.fresh);

    const seeded = SEED[place.placeId];
    if (seeded && !fresh) {
      return res.json({
        story: seeded.story,
        sources: seeded.sources || [],
        quest: ai.validateQuest(seeded.quest, place),
        origin: 'seed-cache',
        grounded: false,
      });
    }

    const key = `quest:${place.placeId}:${(profile.interests || []).join(',')}:${profile.minutes || 30}`;
    if (!fresh) {
      const cached = cacheGet(key);
      if (cached) return res.json({ ...cached, origin: 'memory-cache' });
    }

    if (!ai.hasGemini()) {
      if (seeded) {
        return res.json({ story: seeded.story, sources: seeded.sources || [], quest: ai.validateQuest(seeded.quest, place), origin: 'seed-cache', grounded: false });
      }
      return res.status(503).json({ error: 'GEMINI_API_KEY is not set on the server, and this place has no cached quest.' });
    }

    const { story, sources, grounded, model: storyModel } = await ai.storyFor(place);
    const { quest, model: questModel } = await ai.questFor(place, story, profile);
    const out = { story, sources, quest, grounded, models: { story: storyModel, quest: questModel } };
    cacheSet(key, out);
    res.json({ ...out, origin: 'gemini-live' });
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
    const verdict = await ai.verifyPhoto({ task: req.body?.task || {}, place: req.body?.place || {}, data, mimeType });
    res.json(verdict);
  } catch (e) {
    fail(res, e);
  }
});

app.post('/api/verify/sound', async (req, res) => {
  try {
    const { data, mimeType } = media(req.body, 'audio');
    const verdict = await ai.verifySound({ task: req.body?.task || {}, place: req.body?.place || {}, data, mimeType });
    res.json(verdict);
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- audio in: spoken note -> passport entry ---------- */
app.post('/api/journal', async (req, res) => {
  try {
    const { data, mimeType } = media(req.body, 'audio');
    res.json(await ai.journal({ data, mimeType, placeName: String(req.body?.placeName || '').slice(0, 120) }));
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- audio out: Gemini TTS field recording ---------- */
app.post('/api/narrate', async (req, res) => {
  try {
    const text = String(req.body?.text || '');
    if (!text.trim()) return res.status(400).json({ error: 'Nothing to read' });
    const key = `tts:${req.body?.voice || ''}:${text.length}:${text.slice(0, 80)}`;
    const cached = cacheGet(key);
    const wav = cached || (await ai.narrate({ text, voice: req.body?.voice })).wav;
    if (!cached) cacheSet(key, wav);
    res.set('content-type', 'audio/wav').set('cache-control', 'public, max-age=3600').send(wav);
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- D: recommendations over real candidates ---------- */
app.post('/api/recommend', async (req, res) => {
  try {
    const at = { lat: Number(req.body?.lat), lng: Number(req.body?.lng) };
    if (!Number.isFinite(at.lat)) return res.status(400).json({ error: 'lat and lng are required' });
    const done = new Set((req.body?.completed || []).map(String));
    const profile = req.body?.profile || {};

    let pool = [];
    try {
      pool = hasPlaces() ? (await nearby({ lat: at.lat, lng: at.lng, radius: Number(req.body?.radius) || 4000 })).places : [];
    } catch (e) {
      console.error('[terra] recommend places fell back:', e.message);
    }
    if (!pool.length) {
      pool = FALLBACK_PLACES.map((p) => ({ ...p, distance: Math.round(metresBetween(at, p)), category: p.category || categoryOf(p.types) }));
    }

    const candidates = pool.filter((p) => !done.has(p.placeId)).sort((a, b) => a.distance - b.distance).slice(0, 18);
    if (!candidates.length) return res.json({ picks: [], note: 'Everything nearby is already unlocked. Widen the radius.' });
    if (!ai.hasGemini()) {
      return res.json({
        picks: candidates.slice(0, 6).map((p) => ({ ...p, bucket: 'near-you', hook: p.blurb || p.kind || 'Still under fog', reason: '', minutes: 30 })),
        origin: 'distance-only',
      });
    }

    const { picks, model } = await ai.recommend({ candidates, profile });
    res.json({ picks: picks.length ? picks : candidates.slice(0, 6).map((p) => ({ ...p, bucket: 'near-you', hook: p.blurb || '', reason: `${p.distance} m away.`, minutes: 30 })), origin: 'gemini', model });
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
  console.log(`[terra] listening on :${port}  gemini=${ai.hasGemini()} places=${hasPlaces()} unlockRadius=${UNLOCK_RADIUS_M}m`);
});
