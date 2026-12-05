# Terra Incognita · 未知之地

**Don't just visit the world. Unlock it.**

[![License](https://img.shields.io/badge/License-Apache_2.0-D97706.svg)](LICENSE)
![Vibe Coding](https://img.shields.io/badge/Built_with-Vibe_Coding-0F766E)
![Bilingual](https://img.shields.io/badge/i18n-中文_%2F_EN-1D4ED8)

**Terra Incognita** covers the real world in fog. You clear it by going somewhere — around the corner in your own neighbourhood or across the globe — uncovering the stories layered into that ground, completing on-site field tasks, and pressing an engraved landmark stamp into your travel passport.

> **Vibe Coding Project** — Terra Incognita is an independent, iteratively vibe-coded exploration app built for wanderlust, cartographic craft, and playful real-world discovery.

---

## Highlights

- **Real-World Fog of War**
  - Smooth Web Mercator canvas fog layered seamlessly over Google Maps or custom-tinted OpenStreetMap raster tiles (`destination-out` radial clearings that merge naturally as you explore).
  - Editorial field-atlas aesthetic with day & night map palettes and bespoke illustrated category markers (fortresses & Great Wall, museums, shrines, botanical parks, UNESCO heritage emblems, and civil aviation hubs).
  - **"Places Been" Retro-Unlock**: Search and log places you have already visited in real life to clear your personal fog of war and populate your passport.

- **3D Stamp Press & Engraved Travel Passport**
  - Interactive **3D brass stamp press** animation when you complete a location.
  - Custom engraved stamp artwork rendered from real landmark photography, paired with ISO country flags, city/country counters, explorer XP & ranks, and optional spoken audio memories.
  - Group and browse your collected stamps by **Country**, **City**, **Category**, or **Date**.

- **UNESCO World Heritage & Major Civil Airports Collections**
  - Dedicated global trackers for **UNESCO World Heritage Sites** and verified **Major Civil Airports** (international & domestic passenger hubs by IATA code such as `HND`, `NRT`, `SIN`, `PEK`, `PKX`, `PVG`, `LHR`, `CDG`, `JFK`, `SYD` — excluding private strips and small airfields).

- **On-Site Visitor Photos & Pose Guide**
  - Every destination retrieves **real photographs shot at that exact place / sub-spot by visitors** (geographically verified via Google Places & Wikimedia Commons), paired with camera framing presets, focal-length suggestions, and pose coaching.

- **Gentle Neural Human Narration (`温柔女声` / `温柔男声`)**
  - Powered locally by open-weight multilingual neural TTS (`sherpa-onnx-node` + `Kokoro v1.1` at 24 kHz) — zero robotic OS browser voices and no external API key required.
  - One-click **Gentle Female (`温柔女声`)** and **Gentle Male (`温柔男声`)** switching in both Chinese and English, progressive clause-by-clause streaming for fast time-to-first-audio, and adjustable playback speed (`0.9x`–`1.3x`).

- **AI Field Notes & Multimodal Exploration Quests**
  - Generates grounded historical field notes and 3–5 on-site tasks (GPS check-in, historical reading, photo hunt, trivia quiz, ambient soundscape, field observation), with one-click quest removal whenever you want to curate your active list.
  - Optional **Gemini** integration enables live Google Search-grounded history, bespoke quests, and multimodal photo & ambient-audio verification.

- **Full Bilingual Experience (`中文 / EN`)**
  - Instant Chinese / English toggle across the entire UI, field notes, quests, photo guides, stamp press, and neural voice narration.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment (optional)

The app runs out of the box **without any API keys** using OpenStreetMap + Wikipedia + Nominatim fallbacks and pre-seeded global quests. To enable Google Maps, Google Places, or live Gemini generation, copy `.env.example`:

```bash
cp .env.example .env
```

### 3. Optional: Local Neural Voice Model (`温柔女声` / `温柔男声`)

Local neural narration looks for `kokoro-int8-multi-lang-v1_1` inside `server/models/kokoro-int8-multi-lang-v1_1/` (gitignored due to binary size). Download and extract it once:

```bash
mkdir -p server/models
curl -L https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_1.tar.bz2 | tar -xjf - -C server/models
```

### 4. Run locally

For development with Vite hot reload (`http://localhost:5173` proxying `/api` to `:8080`):

```bash
npm run dev
```

Or build the production bundle and serve everything from Express on <http://localhost:8080>:

```bash
npm run build
npm start
```

---

## Environment Variables & Graceful Fallbacks

Every external key is optional and degrades cleanly:

| Variable | Scope | What it enables | Fallback without key |
|---|---|---|---|
| `GEMINI_API_KEY` | Server only | Live Search-grounded field notes, custom quests, multimodal photo/audio verification, Gemini TTS fallback | Pre-seeded global quests + Wikipedia/atlas field surveys + manual task confirmation + local Kokoro neural TTS |
| `PLACES_SERVER_KEY` | Server only | Google Places API (New) nearby discovery, text search & place photos | Curated world landmarks, verified civil airports catalog, OpenStreetMap Nominatim search & Wikipedia Geosearch |
| `MAPS_BROWSER_KEY` | Browser | Google Maps JavaScript vector/styled basemap | Custom palette-tinted OpenStreetMap raster basemap with identical pan, zoom & fog projection |
| `UNLOCK_RADIUS_M` | Server | Fog radius (in metres) cleared around each unlocked place (default `150`) | `150` |

---

## Architecture

```text
server/
  env.js                 Zero-dependency .env loader
  index.js               Express API, caching, landmark stamp-image proxy & static SPA host
  tts.js                 Local Kokoro v1.1 multilingual neural TTS (温柔女声 / 温柔男声, 24kHz WAV)
  gemini.js              Optional Gemini engine: Search grounding, quests, vision/audio verify & picks
  places.js              Google Places (New) + Nominatim + Wikipedia Geosearch + collection enrichment
  seed/
    landmarks.js         Global landmarks, UNESCO heritage sites & demo starting points
    majorAirports.js     Verified major civil international/domestic airports catalog
    photoSpots.js        Editorial camera angles, pose coaching & reference photo presets
    quests.json          Pre-generated English quests
    questsZh.js          Pre-generated Simplified Chinese quests
web/
  public/                Static hero artwork & assets
  src/
    App.tsx              Exploration modes, theme, active quests, fog unlock & stamp flow
    store.ts             Dual-slot localStorage persistence (Real GPS vs. Demo), XP ledger & achievements
    i18n.tsx             Instant 中文 / EN bilingual context
    lib/
      geo.ts             Shared Web Mercator projection math
      maps.ts            Google Maps JS loader & custom cartographic styles
      tiles.ts           Cached & palette-tinted OSM raster tile renderer
      mapIcons.tsx       Custom illustrated landmark, UNESCO & airport markers
      stamp.ts           Procedural & photo-engraved passport stamp layout helpers
    components/
      MapView.tsx        Full-screen canvas fog of war + interactive markers
      QuestSheet.tsx     Field notes, photo guide, checklist & quest controls
      TaskItem.tsx       GPS, history, photo, quiz, soundscape & observation task handlers
      Narration.tsx      Clause-streaming neural voice player (温柔女声 | 温柔男声 + speed control)
      PhotoGuide.tsx     On-site visitor photo gallery, viewfinder & pose guide
      Passport.tsx       Travel passport, country flags, UNESCO/Airport counters & filters
      RecordSheet.tsx    Saved stamp detail, photos & spoken voice notes
      Stamp.tsx          Engraved landmark passport stamp SVG/canvas component
      StampPress3D.tsx   Interactive 3D stamp press completion ceremony
      VisitedModal.tsx   "Places Been" search & retro-unlock modal
      CountryFlag.tsx    Crisp flag badges for collected countries & regions
      Discover.tsx       Nearby recommendations & next-stop suggestions
eval/
  run.js / cases.json    Vision rubric evaluation harness for photo verification
```

---

## Safety by Design

Generated quests follow strict on-the-ground safety rules: no trespassing, climbing, entering restricted or private property, going off-trail, crossing barriers, acting in traffic, photographing strangers, or spending money to complete required tasks. Sacred sites, memorials, and cemeteries use quiet observational tasks only.

---

## Third-Party Data & Credits

- **Map Tiles & Geocoding**: Fallback basemap tiles and search powered by [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors under the Open Database Licence (ODbL). Attribution is displayed whenever OSM tiles are active.
- **Landmark Summaries & Imagery**: Historical fallback summaries and public-domain/CC landmark thumbnails via Wikipedia & Wikimedia Commons APIs.
- **Neural Voice Synthesis**: Local narration powered by [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) and [Kokoro-82M v1.1](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh), both licensed under Apache-2.0.

---

## License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for full terms.
