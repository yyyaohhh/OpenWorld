# Terra Incognita

**Don't just visit the world. Unlock it.**

[![License](https://img.shields.io/badge/License-Apache_2.0-D97706.svg)](LICENSE)
![Vibe Coding](https://img.shields.io/badge/Built_with-Vibe_Coding-0F766E)
![AI Agnostic](https://img.shields.io/badge/AI-Custom_API_%7C_Local_LLM_%7C_Live_Web_Search-7C3AED)
![Bilingual](https://img.shields.io/badge/i18n-EN_%2F_ZH-1D4ED8)

**English** | [Simplified Chinese (ZH)](README.zh-CN.md)

**Terra Incognita** covers the real world in fog. You clear it by going somewhere — around the corner in your own neighbourhood or across the globe — uncovering the stories layered into that ground, completing on-site field tasks, and pressing an engraved landmark stamp into your travel passport.

> **Vibe Coding Project** — Terra Incognita is an independent, iteratively vibe-coded exploration app built for wanderlust, cartographic craft, and playful real-world discovery.

---

## Live App Captures

| Real-World Fog of War & Custom Landmark Pins | Grounded Field Notes, Gentle Neural Voice & Visitor Photos |
| --- | --- |
| ![World Map and Fog of War](docs/screenshots/en/world-map.png) | ![Quest Sheet, Neural Voice and Visitor Photo Guide](docs/screenshots/en/quest-photo-guide.png) |
| **Explorer's Passport, Flags & Engraved Stamps** | **Custom AI API Key & Local LLM Settings** |
| ![Travel Passport, Flags and Engraved Stamps](docs/screenshots/en/passport-stamps.png) | ![AI Provider and Local LLM Settings](docs/screenshots/en/ai-settings.png) |

---

## Highlights

- **Real-World Fog of War**
  - Smooth Web Mercator canvas fog layered seamlessly over Google Maps or custom-tinted OpenStreetMap raster tiles (`destination-out` radial clearings that merge naturally as you explore).
  - Editorial field-atlas aesthetic with day & night map palettes and bespoke illustrated category markers (fortresses & Great Wall, museums, shrines, botanical parks, UNESCO heritage emblems, and civil aviation hubs).
  - **"Places Been" Retro-Unlock**: Search or batch-add places you have already visited in real life to clear your personal fog of war and populate your passport.

- **Bring Your Own AI Key or Local LLM — All Grounded with Live Web Search**
  - Runs out of the box with **zero API keys** in **Offline Atlas** mode (curated global quests + live Wikipedia historical extracts).
  - Switch providers anytime via the 4-mode **AI Provider & Local LLM** modal (CPU icon in the top HUD) or `.env`:
    - **Custom AI API**: One-click presets for **OpenAI**, **DeepSeek**, **Google Gemini**, **Qwen (DashScope)**, **OpenRouter**, **SiliconFlow**, **Groq**, or any custom OpenAI-compatible `/v1` endpoint.
    - **Local LLM (Zero Key Required)**: Connect **Ollama** (`http://localhost:11434/v1`), **LM Studio** (`http://localhost:1234/v1`), **vLLM**, or **llama.cpp** (`http://localhost:8000/v1`) with one-click local model auto-detection.
    - **Universal Live Web Search Grounding**: Every cloud API and local LLM automatically runs live multi-source web search (MediaWiki, Wikivoyage, Wikidata, DuckDuckGo, plus native provider web search and optional Tavily/SearXNG) and attaches clickable reference citations to generated field notes.

- **3D Stamp Press, Engraved Travel Passport & Local SQLite Vault**
  - Interactive **3D brass stamp press** ceremony when you unlock a location.
  - Custom duotone-engraved stamp artwork rendered from real landmark photography, paired with ISO country flags, city/country counters, explorer XP & ranks, and optional spoken audio memories.
  - **Local SQLite Database (`.data/terra.db`)**: Automatically persists all unlocked footprints, stamps, full-resolution check-in photos (stored as SQLite binary BLOBs without `localStorage` quota limits), active quests, AI settings, and web-search cache in WAL mode — surviving browser cache clears and working seamlessly across browsers, with one-click JSON backup export & restore.

- **UNESCO World Heritage & Major Civil Airports Collections**
  - Dedicated global trackers for **UNESCO World Heritage Sites** and verified **Major Civil Airports** (international & domestic passenger hubs by IATA code such as `HND`, `NRT`, `SIN`, `PEK`, `PKX`, `PVG`, `LHR`, `CDG`, `JFK`, `SYD` — excluding private strips and small airfields).

- **On-Site Visitor Photos & Pose Guide**
  - Every destination retrieves **real photographs shot at that exact place / sub-spot by visitors** (geographically verified via Google Places & Wikimedia Commons), paired with camera framing reticles, focal-length suggestions, and pose coaching.

- **Gentle Neural Human Narration (`Gentle Female` / `Gentle Male`)**
  - Powered locally by open-weight multilingual neural TTS (`sherpa-onnx-node` + `Kokoro v1.1` at 24 kHz) — zero robotic OS browser voices and no external API key required.
  - One-click **Gentle Female** and **Gentle Male** voice switching in both English and Chinese, progressive clause-by-clause streaming for fast time-to-first-audio, and adjustable playback speed (`0.9x`–`1.3x`).

- **Full Bilingual Experience (`EN / ZH`)**
  - Instant language toggle across the entire UI, map labels, field notes, quests, visitor photo guides, stamp press, and neural voice narration.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment (optional)

Terra Incognita runs immediately **without any API keys** using OpenStreetMap + Wikipedia + Nominatim fallbacks and pre-seeded global quests. To configure custom AI providers, local LLMs, Google Maps, or Google Places via `.env`, copy `.env.example`:

```bash
cp .env.example .env
```

*(You can also configure and test Custom AI API keys or Local LLMs directly inside the web UI via the top-bar CPU button — no restart required.)*

### 3. Optional: Local Neural Voice Model (`Gentle Female` / `Gentle Male`)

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

## Configuring Custom AI Keys & Local LLMs

You do **not** need `GEMINI_API_KEY` to run AI quests, historical field notes, recommendations, or vision verification. Choose whichever option fits your setup:

### Option A: In-App Settings Modal (Recommended)
Click the **CPU icon** in the top bar of the app to:
1. Choose **Custom AI API** (one-click presets for OpenAI, DeepSeek, Google Gemini, Qwen, OpenRouter, SiliconFlow, Groq, or any custom Base URL + API Key) or **Local LLM** (presets for Ollama `:11434`, LM Studio `:1234`, vLLM / llama.cpp `:8000`).
2. Click **Detect Models** to pull available models directly from your endpoint, click **Test** to verify latency, and click **Save & Apply**. Every active model automatically receives live web search grounding. Settings are stored locally on your server in `.data/ai-settings.json` (gitignored).

### Option B: `.env` Configuration Examples

**Local Ollama (no API key needed, live web search included):**
```ini
AI_PROVIDER=local
AI_BASE_URL=http://localhost:11434/v1
AI_MODEL=qwen2.5:7b
AI_VISION_MODEL=llava:latest
```

**Custom AI API (OpenAI / DeepSeek / Google Gemini / Qwen / OpenRouter):**
```ini
AI_PROVIDER=openai
AI_BASE_URL=https://api.deepseek.com/v1
AI_API_KEY=sk-your-key
AI_MODEL=deepseek-chat
```

*(For Google Gemini via Custom AI API, set `AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai` and `AI_MODEL=gemini-2.5-flash` with your `AIza...` key.)*

---

## Environment Variables & Graceful Fallbacks

Every external key is optional and degrades cleanly:

| Variable | Scope | What it enables | Fallback without key |
|---|---|---|---|
| `AI_PROVIDER` | Server only | `auto` (default), `openai`, `local`, or `off` | Auto-detects configured key/endpoint or falls back to Offline Atlas |
| `AI_BASE_URL` | Server only | OpenAI-compatible `/v1` endpoint (OpenAI, DeepSeek, Google Gemini, Qwen, OpenRouter, Groq, Ollama, LM Studio) | `http://localhost:11434/v1` in `local` mode |
| `AI_API_KEY` | Server only | API key for Custom AI API providers (`sk-...` or `AIza...`; not needed for local LLMs) | Curated global quests + Wikipedia/atlas field surveys |
| `AI_MODEL` / `AI_VISION_MODEL` | Server only | Chat/quest model ID and optional multimodal vision model ID | Provider defaults + manual task confirmation |
| `TAVILY_API_KEY` / `SEARXNG_URL` | Server only | Optional extra web search engines added on top of built-in zero-key live web search | MediaWiki, Wikivoyage, Wikidata & DuckDuckGo live web search |
| `PLACES_SERVER_KEY` | Server only | Google Places API (New) nearby discovery, text search & place photos | Curated world landmarks, verified civil airports catalog, OpenStreetMap Nominatim search & Wikipedia Geosearch |
| `MAPS_BROWSER_KEY` | Browser | Google Maps JavaScript vector/styled basemap | Custom palette-tinted OpenStreetMap raster basemap with identical pan, zoom & fog projection |
| `UNLOCK_RADIUS_M` | Server | Fog radius (in metres) cleared around each unlocked place (default `150`) | `150` |

---

## Architecture

```text
server/
  env.js                 Zero-dependency .env loader
  db.js                  Local SQLite database (.data/terra.db, WAL mode): stamps, binary photo BLOBs, cache & backups
  aiConfig.js            Unified AI & Local LLM adapter (OpenAI, DeepSeek, Gemini, Qwen, Ollama, LM Studio, Offline)
  webSearch.js           Zero-key multi-source live web search grounding for all cloud & local models
  index.js               Express API, caching, same-origin photo proxy, AI settings routes & static SPA host
  tts.js                 Local Kokoro v1.1 multilingual neural TTS (Gentle Female / Gentle Male, 24kHz WAV)
  gemini.js              Pluggable AI quest, grounded history, vision/audio verification & itinerary engine
  places.js              Google Places (New) + Nominatim + Wikipedia Geosearch + on-site visitor photo resolver
  seed/
    landmarks.js         Global landmarks, UNESCO heritage sites & demo starting points
    majorAirports.js     Verified major civil international/domestic airports catalog
    photoSpots.js        Editorial camera angles, pose coaching & framing presets
    quests.json          Pre-generated English quests
    questsZh.js          Pre-generated Simplified Chinese quests
web/
  public/                Static hero artwork & assets
  src/
    App.tsx              Exploration modes, theme, active quests, fog unlock, AI settings & stamp flow
    store.ts             Dual-slot localStorage persistence (Real GPS vs. Demo), XP ledger & achievements
    i18n.tsx             Instant EN / ZH bilingual context & localized place labels
    lib/
      geo.ts             Shared Web Mercator projection math
      maps.ts            Localized Google Maps JS loader & custom cartographic styles
      tiles.ts           Cached & palette-tinted OSM raster tile renderer
      mapIcons.tsx       Custom illustrated landmark, UNESCO & airport markers
      stamp.ts           Procedural & photo-engraved passport stamp layout helpers
    components/
      MapView.tsx        Full-screen canvas fog of war + interactive markers
      AiSettingsModal.tsx In-app Custom AI API & Local LLM configuration modal
      QuestSheet.tsx     Field notes, visitor photo guide, checklist & quest controls
      TaskItem.tsx       GPS, history, photo, quiz, soundscape & observation task handlers
      Narration.tsx      Clause-streaming neural voice player (Gentle Female | Gentle Male + speed control)
      PhotoGuide.tsx     On-site visitor photo gallery, viewfinder & pose guide
      Passport.tsx       Travel passport, country flags, UNESCO/Airport counters & filters
      RecordSheet.tsx    Saved stamp detail, photos & spoken voice notes
      Stamp.tsx          Engraved landmark passport stamp SVG component
      StampPress3D.tsx   Interactive 3D stamp press completion ceremony
      VisitedModal.tsx   "Places Been" search & retro-unlock modal
      CountryFlag.tsx    Crisp SVG flag badges for collected countries & regions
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
- **Landmark Summaries & Imagery**: Historical fallback summaries and public-domain/CC landmark & visitor imagery via Wikipedia & Wikimedia Commons APIs.
- **Neural Voice Synthesis**: Local narration powered by [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) and [Kokoro-82M v1.1](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh), both licensed under Apache-2.0.

---

## License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for full terms.
