# Terra Incognita

**Don't just visit the world. Unlock it.**

Terra Incognita covers the entire real world in fog. You clear it by physically going
somewhere — in your own neighbourhood or on the other side of Earth — learning what actually
happened on that ground, and proving you were there. Then the map is yours and a country
stamp is pressed into your passport.

Built for **JustBuildLah with Gemini 4** (Singapore, 5 December 2026). Gemini is the game
engine, not a chat box.

| | |
|---|---|
| **Live** | _paste your Cloud Run URL here_ |
| **Video** | _paste your 3-minute video link here_ |
| **Stack** | Gemini 4 · Maps JavaScript API · Places API (New) · Cloud Run |

---

## For a judge with 60 seconds

Open the live link on a phone or in a narrow browser window. You do not need to be in
Singapore and you do not need to grant location access.

1. Pick **Fort Canning Park** on the opening screen.
2. Tap the gold marker on the map.
3. Read the field notes, press **Listen**, and work down the checklist.

That is the whole product. Everything is labelled `simulated` while you are in Demo Mode,
and demo progress is kept in its own save slot, separate from real exploration.

## The one working flow

1. Open the app. Pick where you are standing — a real GPS fix, or a Demo Mode landmark.
2. The map goes dark. Unexplored places are question marks under the fog; the city shows
   through as a ghost, just enough to know it is there.
3. Tap one. Gemini looks the place up with Google Search grounding and writes **field
   notes**: short paragraphs of checked history, with the sources it used.
4. Press **Listen** and Gemini reads the notes aloud in a field-recording voice.
5. Gemini also writes a **quest**: arrive, read, photograph a specific thing, answer a
   question about what you just read, record what the place sounds like.
6. You photograph the thing. Gemini looks at your photo, judges it against the rubric it
   wrote, and tells you what it saw.
7. Finish the required tasks and the fog blows open in a 150 m circle around you — for good.
   A stamp lands in your passport, and your XP and level go up.
8. **Discover** reads the real places around you and says which one to unlock next, and why.

## Where Gemini does the work

| Job | What it does | How |
|---|---|---|
| **Field notes** | Real history of a real place, with sources | Google Search grounding when the key has grounding quota; `groundingMetadata` surfaced as links. Without that quota the notes are written ungrounded, the UI drops the "grounded in search" badge, and no sources are claimed |
| **Quest generation** | Title, narrative, 3–5 tasks with machine-checkable rubrics | Structured output (`responseSchema`), then validated again server-side |
| **Photo verification** | Judges your photo against the rubric, says what it saw | Multimodal vision + structured verdict (`pass`, `confidence`, `saw`, `feedback`) |
| **Soundscape verification** | Judges a recording of the place's ambient sound | Multimodal **audio understanding** |
| **Spoken passport notes** | You talk; it transcribes and distils one line for the stamp | Multimodal audio understanding |
| **Narration** | Reads the field notes aloud | Gemini **TTS**, PCM wrapped to WAV server-side |
| **Recommendations** | Picks your next place out of real candidates and says why | Structured output over a Google Places result set |

Other Google services: **Maps JavaScript API** (the map), **Places API (New)** (every real
place in the game), **Cloud Run** (deployment).

**Gemini never invents a place.** Candidates always come from Places first; the model may
only choose among `placeId`s it was handed. Field notes are grounded and labelled as fact;
the quest framing around them is labelled as a game.

---

## Run it locally

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in the keys (see below — it runs without any of them), then:

```bash
npm run build && npm start
```

That serves the whole thing on <http://localhost:8080>. For hot reload, `npm run dev` runs
Vite on 5173 with `/api` proxied to the server on 8080.

## Deploy to Cloud Run

From a machine with `gcloud` — Cloud Shell works and needs nothing installed:

```bash
gcloud run deploy terra-incognita --source . --region asia-southeast1 --allow-unauthenticated --set-env-vars "GEMINI_API_KEY=...,MAPS_BROWSER_KEY=...,PLACES_SERVER_KEY=...,UNLOCK_RADIUS_M=150"
```

The `Dockerfile` is a two-stage Node 22 build and honours Cloud Run's `PORT`. After the
first deploy, add the service URL to the Maps key's referrer restrictions.

## Keys, and what to enable

In one Google Cloud project, enable **Maps JavaScript API** and **Places API (New)**. Get a
Gemini key from AI Studio.

| Variable | Where it lives | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Server only | Never reaches the browser |
| `PLACES_SERVER_KEY` | Server only | Restrict to Places API (New) |
| `MAPS_BROWSER_KEY` | **The browser, by design** | Restrict by HTTP referrer to your Cloud Run domain plus `http://localhost:8080/*`, and by API to Maps JavaScript only |

`.env` is gitignored. No key is committed to this repository.

### It degrades instead of dying

Every missing key has a working path behind it, so a demo cannot die on stage:

- No `MAPS_BROWSER_KEY` → the **fallback map**: OpenStreetMap raster tiles tinted into the
  game's palette, with the same fog, markers, drag and zoom.
- No `PLACES_SERVER_KEY` → a seeded list of Singapore places.
- No `GEMINI_API_KEY` → the five cached Singapore quests still play end to end.
- Gemini verification unreachable → the task offers self-confirmation, and the record
  stores that it was self-confirmed rather than AI-verified.

### Models, as measured on 5 December 2026

Model ids live in `.env` as comma-separated fallback lists. The server tries each in turn
and falls through on **404** (retired), **429** (out of quota) and **503** (overloaded); a
model that refuses is parked for five minutes, so an unavailable model costs one slow call
rather than one per request.

| Model | Result |
|---|---|
| `gemini-4-hydrogen` | Works. Best writing. ~11–15 s for a full quest. Default for text. |
| `gemini-3.5-flash` | Works. ~1.6 s on short structured calls. Default for vision and audio. |
| `gemini-3-flash-preview` | Works, ~4.8 s. Last resort. |
| `gemini-3.8-flash-tts` | Works, ~4 s, returns a finished WAV. |
| `gemini-2.5-flash` | **Retired — 404.** Do not use it as a fallback. |
| `gemini-4-argon` | Retired. `gemini-4-carbon` and `gemini-4-neon` were out of quota. |

Two findings worth repeating. **Thinking is off on the short structured calls** —
`thinkingBudget: 0` took one of them from 17 s to 1.6 s. And **search grounding needs its
own quota**: on an event key it returns 429 on every model, so the app treats grounding as
a bonus — it tries the grounded call first, and on refusal writes the notes without search,
reports `grounded: false`, and shows no sources rather than an empty "verified" badge.

---

## How the photo judge was checked

Vision models are agreeable. The interesting question is not whether it accepts a correct
photo, it is whether it **refuses a wrong one**.

```bash
npm run eval
```

Drop labelled photos into `eval/fixtures` — `pass--grave-wall.jpg` should be accepted,
`fail--grave-wall.jpg` should be rejected. `eval/run.js` posts each one to the live
`/api/verify/photo` with the real rubric from `eval/cases.json` and prints expected vs
actual, with the model's confidence and what it said it saw.

The `fail--` rows are the ones that matter: a screenshot, a photo of a screen, or the right
subject in the wrong place should all be rejected. The prompt names those cases explicitly.
Last run: **3/3 correct rejections at confidence 1.00**, with accurate descriptions of what
was actually in frame.

Verification is never a dead end either. Below 0.6 confidence the player can confirm the
task themselves, and the record keeps `method: 'manual'` so a self-confirmed task is never
presented as an AI-verified one.

## Safety

Every quest prompt carries hard rules: nothing that requires trespassing, climbing,
entering restricted or private areas, going off-trail, crossing barriers, acting at night
or in traffic, photographing or approaching other people, or spending money to finish a
required task. Places of worship, memorials and cemeteries get observational tasks only.

## Worldwide Demo Mode & Global Search

GPS indoors is unreliable, so Demo Mode is the front door:

- **World Landmarks** across six continents (Rome, Tokyo, Paris, New York, London, Giza, Sydney) plus the five **Singapore** hackathon landmarks (Fort Canning Park, Merlion Park, Chinatown, Singapore Botanic Gardens, Kampong Glam) — all with hand-checked pre-generated quests (`server/seed/quests.json`).
- **Global Search & Area Scan**: search any city, street or landmark on Earth from the splash screen or World Map HUD, or pan anywhere on the globe and tap **Scan this area** to discover real POIs via Google Places (with OpenStreetMap Nominatim + Wikipedia Geosearch fallbacks).
- **Country & City Passport**: stamps record city, country and ISO country code, group by **Country**, **City**, **Category** or **Date**, and track multi-country achievements like **Globetrotter**.
- Demo progress lives in a **separate save slot** from real GPS exploration and is labelled `simulated` everywhere.

---

## Architecture

```
server/
  env.js          Dependency-free .env loader, imported first; Cloud Run's env always wins
  index.js        Express: API + static SPA. All private keys stay here.
  gemini.js       The game engine: grounding, structured quests, vision, audio, TTS, picks
  places.js       Google Places (New) -> normalised candidates
  seed/           Demo landmarks + pre-generated quests
web/src/
  App.tsx         Modes, theme, saves, the unlock transaction
  store.ts        localStorage saves, XP ledger, achievements
  lib/
    geo.ts        Web Mercator projection shared by both map renderers
    maps.ts       Maps JS loader + the dark and light map styles
    tiles.ts      OSM raster tiles for the fallback map, cached and palette-tinted
  components/
    MapView.tsx   Canvas fog of war over Google Maps, with the tile fallback behind it
    QuestSheet.tsx / TaskItem.tsx   The checklist and every verification path
    Passport.tsx / RecordSheet.tsx  Stamps, grouping, photos, spoken memories
    Discover.tsx  Recommendations
eval/             The photo-judge eval harness
```

**Fog of war.** A full-screen canvas is painted dark, then each unlocked place is punched
out with a soft radial gradient using `destination-out` compositing. Overlapping circles
merge correctly by construction, which a polygon-with-holes approach does not manage.
Unlocked circles are stored as `{lat, lng}` on the saved record, so the cleared map is
rebuilt from the save on every load and never drifts. Swapping the circle for an H3 cell
set means changing what `records` stores and what the draw loop punches out; nothing else
moves.

**One projection, two renderers.** `geo.ts` owns the Web Mercator maths, so the fog, the
markers and the hit-testing are identical whether the basemap is Google's or the tile
fallback. The fallback is not a placeholder: it drags, zooms, and renders real streets and
coastline, so the fog always sits on a real city.

**XP can only be paid once.** Every award writes `"<placeId>:<taskId>"` into a ledger on the
save, and `payOut` refuses a key it has already seen. Un-ticking a task does not refund, and
re-ticking does not pay twice.

**Persistence** is `localStorage` under one key, with the two save slots inside it. The
shape is a plain serialisable object with no DOM nodes or class instances in it, so moving
it to Firestore is a swap of `load`/`save` in `store.ts`.

**Theme.** Light and dark are a `data-theme` attribute and one palette block. The map is
part of it: Google Maps gets a different `styles` array, the tiles get a different CSS
filter, and the fog gradient changes with them.

## Third-party data

The fallback map draws raster tiles from OpenStreetMap, © OpenStreetMap contributors,
available under the [Open Database Licence](https://www.openstreetmap.org/copyright). The
credit is rendered on the map whenever those tiles are in use. With a Maps key configured,
the app uses Google's tiles instead and never contacts OSM.

## Licence

MIT. See [`LICENSE`](LICENSE).
