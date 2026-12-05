/**
 * Gemini is the game engine of Terra Incognita.
 *
 * Four jobs, all server-side so the API key never reaches the browser:
 *   A. storyFor()      - grounded history of a real place (Google Search grounding + sources)
 *   B. questFor()      - the quest itself, as validated structured JSON
 *   C. verifyPhoto() / verifySound() - multimodal proof that you actually did the thing
 *   D. recommend()     - what to unlock next, chosen from REAL nearby places
 *   + narrate()        - Gemini TTS field recording (audio out)
 *   + journal()        - Gemini audio understanding of a spoken note (audio in)
 */

import { callOpenAiCompatible, getActiveAiConfig, parseJsonFromText } from './aiConfig.js';
import { buildDefaultPhotoSpots } from './seed/photoSpots.js';
import { searchWebForPlace } from './webSearch.js';

const API = 'https://generativelanguage.googleapis.com/v1beta/models';

const list = (v, fallback) =>
  String(v || fallback)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const DEFAULTS = {
  // Gemini 4 first, so it is used the moment capacity frees up; everything after it is a
  // working fallback. A model that answers 429/503 is skipped for COOLDOWN_MS, so an
  // unavailable Gemini 4 costs one slow call, not one per request.
  // Text: Gemini 4 first, the writing is worth the seconds and the loader covers it.
  text: 'gemini-4-hydrogen,gemini-3.5-flash,gemini-3-flash-preview',
  // Verification: a player is standing there waiting, so speed wins.
  vision: 'gemini-3.5-flash,gemini-4-hydrogen,gemini-3-flash-preview',
  audio: 'gemini-3.5-flash,gemini-4-hydrogen,gemini-3-flash-preview',
  tts: 'gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts',
};

const modelsFor = (kind) =>
  ({
    text: () => list(process.env.GEMINI_TEXT_MODEL, DEFAULTS.text),
    vision: () => list(process.env.GEMINI_VISION_MODEL, DEFAULTS.vision),
    audio: () => list(process.env.GEMINI_AUDIO_MODEL, DEFAULTS.audio),
    tts: () => list(process.env.GEMINI_TTS_MODEL, DEFAULTS.tts),
  })[kind]();

/** Models that just told us they are out of quota or overloaded. */
const cooldown = new Map();
const COOLDOWN_MS = 5 * 60 * 1000;

/** Thinking is off by default: it costs ~15 s a call and these are short tasks. */
const NO_THINKING = { thinkingConfig: { thinkingBudget: 0 } };

export const hasAi = () => getActiveAiConfig().enabled;
export const hasGemini = hasAi;

class GeminiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status || 502;
  }
}

/**
 * Try each configured model in order. A retired (404), rate-limited (429) or overloaded
 * (503) model hands over to the next one instead of failing the request.
 */
async function call(kind, body) {
  const cfg = getActiveAiConfig();
  const key = cfg.geminiKey || process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError('AI API key is not configured on the server', 503);

  const baseOrder = modelsFor(kind);
  const all = cfg.source === 'user' && cfg.model && (kind === 'text' || kind === 'vision')
    ? [cfg.model, ...baseOrder.filter((m) => m !== cfg.model)]
    : baseOrder;
  const now = Date.now();
  const warm = all.filter((m) => (cooldown.get(m) ?? 0) < now);
  const order = warm.length ? warm : all; // everything cooling: try anyway rather than give up
  const grounded = Array.isArray(body.tools) && body.tools.length > 0;

  let last = 'no models configured';
  for (const model of order) {
    let payload = body;

    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(`${API}/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        cooldown.delete(model);
        return { model, json: await res.json() };
      }

      const text = await res.text();
      last = `${model} -> ${res.status} ${text.replace(/\s+/g, ' ').slice(0, 220)}`;

      // Some models reject thinkingConfig outright. Drop it and try the same model once.
      if (res.status === 400 && /thinking/i.test(text) && payload.generationConfig?.thinkingConfig) {
        const { thinkingConfig, ...rest } = payload.generationConfig;
        payload = { ...payload, generationConfig: rest };
        continue;
      }

      if ([404, 429, 500, 503].includes(res.status) || /not found|not supported|unsupported/i.test(text)) {
        // Don't blame a model for a grounding quota it does not own.
        if (!grounded && (res.status === 429 || res.status === 503)) cooldown.set(model, Date.now() + COOLDOWN_MS);
        console.warn('[terra] falling through:', last);
        break;
      }

      throw new GeminiError(`Gemini ${res.status}: ${text.slice(0, 300)}`, 502);
    }
  }
  throw new GeminiError(`No Gemini model could answer. Last attempt: ${last}`, 503);
}

const textOf = (json) =>
  (json?.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || '')
    .join('')
    .trim();

function jsonOf(json) {
  const raw = textOf(json).replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try {
    return JSON.parse(raw);
  } catch {
    const a = raw.indexOf('{');
    const b = raw.lastIndexOf('}');
    if (a >= 0 && b > a) return JSON.parse(raw.slice(a, b + 1));
    throw new GeminiError('Gemini returned text that is not valid JSON', 502);
  }
}

/** Grounding sources, so a player can check the history for themselves. */
function sourcesOf(json) {
  const meta = json?.candidates?.[0]?.groundingMetadata;
  const chunks = meta?.groundingChunks || [];
  const out = [];
  for (const c of chunks) {
    const w = c.web || c.retrievedContext;
    if (w?.uri) out.push({ title: w.title || w.uri, uri: w.uri });
  }
  const seen = new Set();
  return out.filter((s) => !seen.has(s.uri) && seen.add(s.uri)).slice(0, 5);
}

const SAFETY = `
Hard safety rules for every task you write:
- Everything must be doable from public, freely accessible ground in daylight.
- Never ask anyone to trespass, climb, enter restricted or private areas, cross barriers,
  touch exhibits, enter water, go off-trail, or do anything at night or in traffic.
- Never ask anyone to photograph, follow, approach or disturb another person.
- Never require buying a ticket or spending money to complete a REQUIRED task.
- If a place is a cemetery, place of worship, memorial or someone's home, keep tasks
  respectful and observational.
- If a place is an airport, keep every task strictly in freely accessible public landside
  halls, public observation decks, or exterior plazas — never require passing security or
  holding a boarding pass.`;

/* ------------------------------------------------------------------ *
 * A. Location story, grounded in Live Web Search across ALL providers
 * ------------------------------------------------------------------ */
export async function storyFor(place, lang = 'en', wiki = null) {
  const cfg = getActiveAiConfig();
  const dispName = lang === 'zh' ? place.nameZh || place.name : place.name;
  const langRule =
    lang === 'zh'
      ? '\n\nLANGUAGE: Write all three paragraphs in natural, evocative Simplified Chinese (简体中文). Keep historical dates, names, and physical architectural details accurate.'
      : '\n\nLANGUAGE: Write strictly in English.';

  // Run multi-source live web search in real time for ALL AI providers & local LLMs
  const webSearch = await searchWebForPlace(place, lang).catch(() => ({
    contextText: '',
    sources: [],
    grounded: false,
  }));

  const mergedWebSources = [...(webSearch.sources || [])];
  if (wiki?.source && !mergedWebSources.some((s) => s.uri === wiki.source.uri)) {
    mergedWebSources.push(wiki.source);
  }
  const combinedReference = [webSearch.contextText, wiki?.extract].filter(Boolean).join('\n\n');

  const prompt = `You are the Cartographer, the narrator of an exploration game set in the real world.

Write the field notes for this real place:
Name: ${dispName}${place.nameZh && place.name !== place.nameZh ? ` (${place.name})` : ''}
City / Country: ${[place.city, place.country].filter(Boolean).join(', ') || 'unknown'}
Address: ${place.address || 'unknown'}
Coordinates: ${place.lat}, ${place.lng}
Type: ${(place.types || []).join(', ') || 'unknown'}

Use Google Search to check the facts. Then write, in plain prose, no markdown headings:

Paragraph 1 (about 45 words): the hook. One concrete, surprising, verifiable thing that
happened on this exact ground. Open in the middle of it. No "nestled in", no "vibrant".
Paragraph 2 (about 60 words): what this place was before it was this, and who changed it.
Dates and names where you have them.
Paragraph 3 (about 35 words): one detail a visitor can physically look at today that
carries that history - a stone, a sign, a tree, a change in the brickwork, a name.

Be accurate. If you are unsure of a fact, leave it out rather than guessing.
Do not invent dates, names, quotes or events. Never say you searched.${langRule}`;

  if (cfg.provider === 'openai' || cfg.provider === 'local') {
    const searchBlock = combinedReference
      ? `\n\nLIVE WEB SEARCH RESULTS (ground your historical field notes strictly in these verified sources; do not invent dates or events):\n${combinedReference}`
      : '\n\nWrite only facts you are confident are true, and leave out anything uncertain.';
    const { content, model, nativeSources = [] } = await callOpenAiCompatible({
      messages: [
        {
          role: 'user',
          content: prompt.replace('Use Google Search to check the facts. Then write', 'Write') + searchBlock,
        },
      ],
      enableWebSearch: true,
      temperature: 0.65,
      maxTokens: 1100,
    });
    const seen = new Set();
    const finalSources = [...nativeSources, ...mergedWebSources]
      .filter((s) => s?.uri && !seen.has(s.uri) && seen.add(s.uri))
      .slice(0, 5);
    return {
      story: content,
      sources: finalSources,
      model,
      grounded: finalSources.length > 0,
    };
  }

  // Gemini provider (via Google Gemini preset in Custom API or GEMINI_API_KEY in .env):
  // Try native Google Search grounding first, enriched with live web search citations.
  try {
    const { json, model } = await call('text', {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1200, ...NO_THINKING },
    });
    const story = textOf(json);
    const seen = new Set();
    const sources = [...sourcesOf(json), ...mergedWebSources]
      .filter((s) => s?.uri && !seen.has(s.uri) && seen.add(s.uri))
      .slice(0, 5);
    if (story) return { story, sources, model, grounded: sources.length > 0 };
    throw new GeminiError('Grounded call returned no text', 502);
  } catch (e) {
    console.warn('[terra] native Gemini grounding unavailable, using live web search context:', e.message);
  }

  const fallbackPrompt = combinedReference
    ? `${prompt.replace('Use Google Search to check the facts. Then write', 'Write')}\n\nLIVE WEB SEARCH RESULTS:\n${combinedReference}`
    : `${prompt}\n\nWrite only what you are confident is true, and leave out anything you are unsure of.`;
  const { json, model } = await call('text', {
    contents: [{ role: 'user', parts: [{ text: fallbackPrompt }] }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 1200, ...NO_THINKING },
  });
  return {
    story: textOf(json),
    sources: mergedWebSources.slice(0, 5),
    model,
    grounded: mergedWebSources.length > 0,
  };
}

/* ------------------------------------------------------------------ *
 * B. Quest generator, structured output
 * ------------------------------------------------------------------ */
const TASK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    description: { type: 'STRING' },
    type: { type: 'STRING', enum: ['gps', 'history', 'photo', 'quiz', 'soundscape', 'observe'] },
    criteria: { type: 'STRING' },
    question: { type: 'STRING' },
    options: { type: 'ARRAY', items: { type: 'STRING' } },
    answerIndex: { type: 'INTEGER' },
    required: { type: 'BOOLEAN' },
  },
  required: ['title', 'description', 'type', 'criteria', 'required'],
  propertyOrdering: ['title', 'description', 'type', 'criteria', 'question', 'options', 'answerIndex', 'required'],
};

const PHOTO_SPOT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    titleZh: { type: 'STRING' },
    lens: { type: 'STRING' },
    bestLight: { type: 'STRING' },
    framing: {
      type: 'STRING',
      enum: ['low-angle', 'symmetry', 'over-shoulder', 'silhouette', 'reflection', 'candid-walk'],
    },
    spot: { type: 'STRING' },
    spotZh: { type: 'STRING' },
    angle: { type: 'STRING' },
    angleZh: { type: 'STRING' },
    pose: { type: 'STRING' },
    poseZh: { type: 'STRING' },
  },
  required: ['title', 'titleZh', 'lens', 'bestLight', 'framing', 'spot', 'spotZh', 'angle', 'angleZh', 'pose', 'poseZh'],
  propertyOrdering: ['title', 'titleZh', 'lens', 'bestLight', 'framing', 'spot', 'spotZh', 'angle', 'angleZh', 'pose', 'poseZh'],
};

const QUEST_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    intro: { type: 'STRING' },
    difficulty: { type: 'STRING', enum: ['easy', 'standard', 'expedition'] },
    minutes: { type: 'INTEGER' },
    tasks: { type: 'ARRAY', items: TASK_SCHEMA },
    photoSpots: { type: 'ARRAY', items: PHOTO_SPOT_SCHEMA },
  },
  required: ['title', 'intro', 'difficulty', 'minutes', 'tasks', 'photoSpots'],
  propertyOrdering: ['title', 'intro', 'difficulty', 'minutes', 'tasks', 'photoSpots'],
};

/** XP is set by the server, never by the model, so a quest cannot mint its own rewards. */
export const XP = { gps: 20, history: 20, quiz: 20, photo: 30, soundscape: 25, observe: 20, personal: 10 };
export const COMPLETION_BONUS = 50;

export async function questFor(place, story, profile = {}, lang = 'en') {
  const interests = (profile.interests || []).join(', ') || 'history, architecture, hidden gems';
  const minutes = profile.minutes || 30;
  const seen = (profile.history || []).slice(-8).join('; ') || 'nothing yet';
  const dispName = lang === 'zh' ? place.nameZh || place.name : place.name;
  const langRule =
    lang === 'zh'
      ? `\nLANGUAGE REQUIREMENT:
- Write the quest "title", "intro", and EVERY task's "title", "description", "criteria", "question", and all 4 "options" in natural, literary Simplified Chinese (简体中文).
- In "photoSpots", populate both English (title/spot/angle/pose) and Simplified Chinese (titleZh/spotZh/angleZh/poseZh) fields accurately.`
      : '';

  const prompt = `You are the Game Master of Terra Incognita, an exploration game played on real ground.

THE PLACE
${dispName} (${place.name}) - ${[place.city, place.country].filter(Boolean).join(', ')} - ${place.address || ''} (${place.lat}, ${place.lng})

VERIFIED FIELD NOTES (your only source of truth for history; do not add facts)
${story}

THE PLAYER
Interests: ${interests}
Time available: about ${minutes} minutes
Already explored: ${seen}

Write one quest.

- title: 3 to 6 words (or 4 to 12 Chinese characters if Chinese). Specific to this ground, like a chapter name. Not "Explore X".
- intro: 2 sentences, second person, present tense. Put the player on the spot and give
  them a reason to look up. No greetings, no "embark on a journey".
- tasks: exactly ${minutes <= 20 ? 3 : 4} tasks.
  * Exactly one of type "gps" and it must be required: arriving is the first proof.
  * Exactly one of type "quiz", with question, 4 options, and answerIndex pointing at the
    correct one. The answer must be findable in the field notes above.
  * Exactly one of type "photo", and it must be required. Name a SPECIFIC physical thing
    that is actually there and visible from public ground - a carving, an inscription, a
    join in the stonework, a particular tree, a plaque. Never "take a photo of the view".
  * The rest may be "history", "observe", or at most one "soundscape" naming the specific
    sounds of this place that a microphone would pick up.
  * Mark 3 tasks required. Any extra task is optional.
- criteria: for photo and soundscape tasks this is the rubric another AI will judge the
  player's photo or recording against, so make it concrete and checkable in one sentence.
  For other types, one sentence on what counts as done.
- Every description is one sentence, an instruction, and tells the player where to point
  their eyes.
- photoSpots: 2 to 3 iconic, social-media-worthy ("网红出片机位") photo spots right at or beside
  this place on safe public ground. For each spot include:
  * spot / spotZh: exact public standing spot & background feature (English & natural Chinese).
  * angle / angleZh: phone focal length (0.5x / 1x / 2x), camera height & framing tip.
  * pose / poseZh: a specific, natural, non-awkward pose or candid movement tip.
  * lens (e.g. "0.5x Ultra-Wide", "2x Telephoto") and bestLight (e.g. "16:30–18:00 Golden Hour").
${langRule}
${SAFETY}`;

  const cfg = getActiveAiConfig();
  if (cfg.provider === 'openai' || cfg.provider === 'local') {
    const schemaNote = `\n\nRespond ONLY with a single valid JSON object (no markdown fences) matching this exact shape:
{
  "title": "string",
  "intro": "string",
  "difficulty": "easy" | "standard" | "expedition",
  "minutes": 30,
  "tasks": [
    {
      "title": "string",
      "description": "string",
      "type": "gps" | "history" | "photo" | "quiz" | "soundscape" | "observe",
      "criteria": "string",
      "required": true,
      "question": "string (required when type is quiz)",
      "options": ["opt1", "opt2", "opt3", "opt4"],
      "answerIndex": 0
    }
  ],
  "photoSpots": [
    {
      "title": "string",
      "titleZh": "string",
      "lens": "1x Standard",
      "bestLight": "Golden Hour",
      "framing": "low-angle" | "symmetry" | "over-shoulder" | "silhouette" | "reflection" | "candid-walk",
      "spot": "string",
      "spotZh": "string",
      "angle": "string",
      "angleZh": "string",
      "pose": "string",
      "poseZh": "string"
    }
  ]
}`;
    const { content, model } = await callOpenAiCompatible({
      messages: [{ role: 'user', content: prompt + schemaNote }],
      jsonMode: true,
      temperature: 0.75,
      maxTokens: 2600,
    });
    return { quest: validateQuest(parseJsonFromText(content), place, lang), model };
  }

  const { json, model } = await call('text', {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.85,
      responseMimeType: 'application/json',
      responseSchema: QUEST_SCHEMA,
      maxOutputTokens: 3000,
      ...NO_THINKING,
    },
  });

  return { quest: validateQuest(jsonOf(json), place, lang), model };
}

/** Nothing from the model reaches the UI unvalidated. */
export function validateQuest(raw, place, lang = 'en') {
  const zh = lang === 'zh';
  const dispName = zh ? place.nameZh || place.name : place.name;
  const str = (v, max, fb = '') => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fb);
  const title = str(raw?.title, 80, zh ? `未知坐标：${dispName}` : `Unmapped: ${dispName}`);
  const intro = str(
    raw?.intro,
    400,
    zh
      ? '先驻足片刻。在成为今天这副模样之前，你脚下的土地早已历经过数重前世。'
      : 'Stand still for a moment. This ground has been several other places before it was this one.'
  );
  const difficulty = ['easy', 'standard', 'expedition'].includes(raw?.difficulty) ? raw.difficulty : 'standard';
  const minutes = Math.min(180, Math.max(5, Number(raw?.minutes) || 30));

  const tasks = [];
  for (const t of Array.isArray(raw?.tasks) ? raw.tasks : []) {
    const type = ['gps', 'history', 'photo', 'quiz', 'soundscape', 'observe'].includes(t?.type) ? t.type : 'observe';
    const task = {
      id: `t${tasks.length + 1}`,
      title: str(t?.title, 90, zh ? '细看一处细节' : 'Look closer'),
      description: str(t?.description, 320, ''),
      type,
      criteria: str(t?.criteria, 320, ''),
      required: t?.required !== false,
      xp: XP[type] ?? 20,
      source: 'ai',
      done: false,
    };
    if (type === 'quiz') {
      const options = (Array.isArray(t?.options) ? t.options : []).map((o) => str(o, 140)).filter(Boolean).slice(0, 4);
      if (options.length < 2 || !str(t?.question, 300)) continue; // unusable quiz: drop it
      task.question = str(t.question, 300);
      task.options = options;
      task.answerIndex = Math.min(options.length - 1, Math.max(0, Number(t?.answerIndex) || 0));
    }
    tasks.push(task);
    if (tasks.length >= 6) break;
  }

  // The photo hunt is the task that proves you were really there. Never ship without one.
  if (!tasks.some((t) => t.type === 'photo')) {
    tasks.push({
      id: `t${tasks.length + 1}`,
      title: zh ? '定格标志性细节' : 'Photograph what you came for',
      description: zh
        ? `在${dispName}公共区域寻找最独特的一处实体建筑、碑铭或自然细节并拍下它。`
        : `Find the single most distinctive physical detail at ${dispName} and photograph it from public ground.`,
      type: 'photo',
      criteria: zh
        ? `照片摄于${dispName}现场户外或公共空间，展示该地标具体的建筑或自然细节，而非屏幕截图或泛泛街景。`
        : `The photo is taken outdoors at or beside ${dispName} and shows a distinctive built or natural detail of the place, not a generic street scene or a screenshot.`,
      required: true,
      xp: XP.photo,
      source: 'fallback',
      done: false,
    });
  }

  // A quest with no way to arrive is not a quest.
  if (!tasks.some((t) => t.type === 'gps')) {
    tasks.unshift({
      id: 't0',
      title: zh ? `抵达${dispName}` : `Arrive at ${dispName}`,
      description: zh
        ? '亲自来到该地点附近的公共区域并完成定位打卡。'
        : 'Get yourself physically within reach of the place and check in.',
      type: 'gps',
      criteria: zh ? '玩家设备处于到达半径之内。' : 'Player device is within the arrival radius.',
      required: true,
      xp: XP.gps,
      source: 'fallback',
      done: false,
    });
  }
  if (!tasks.some((t) => t.required)) tasks[0].required = true;

  const validFramings = ['low-angle', 'symmetry', 'over-shoulder', 'silhouette', 'reflection', 'candid-walk'];
  const rawSpots = Array.isArray(raw?.photoSpots) ? raw.photoSpots : [];
  const parsedSpots = rawSpots
    .map((s) => ({
      title: str(s?.title, 80),
      titleZh: str(s?.titleZh, 80, str(s?.title, 80)),
      lens: str(s?.lens, 32, '1x Standard'),
      bestLight: str(s?.bestLight, 40, 'Golden Hour'),
      framing: validFramings.includes(s?.framing) ? s.framing : 'low-angle',
      spot: str(s?.spot, 240),
      spotZh: str(s?.spotZh, 240, str(s?.spot, 240)),
      angle: str(s?.angle, 240),
      angleZh: str(s?.angleZh, 240, str(s?.angle, 240)),
      pose: str(s?.pose, 240),
      poseZh: str(s?.poseZh, 240, str(s?.pose, 240)),
    }))
    .filter((s) => s.title && s.spot && s.angle && s.pose)
    .slice(0, 3);

  const photoSpots = parsedSpots.length > 0 ? parsedSpots : buildDefaultPhotoSpots(place);

  return {
    title,
    intro,
    difficulty,
    minutes,
    tasks,
    photoSpots,
    totalXp: tasks.reduce((n, t) => n + t.xp, 0) + COMPLETION_BONUS,
  };
}

/* ------------------------------------------------------------------ *
 * C. Multimodal verification - photo
 * ------------------------------------------------------------------ */
const VERDICT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    pass: { type: 'BOOLEAN' },
    confidence: { type: 'NUMBER' },
    saw: { type: 'STRING' },
    feedback: { type: 'STRING' },
  },
  required: ['pass', 'confidence', 'saw', 'feedback'],
  propertyOrdering: ['pass', 'confidence', 'saw', 'feedback'],
};

const clampVerdict = (v) => ({
  pass: Boolean(v?.pass),
  confidence: Math.min(1, Math.max(0, Number(v?.confidence) || 0)),
  saw: String(v?.saw || '').slice(0, 300),
  feedback: String(v?.feedback || '').slice(0, 300),
});

export async function verifyPhoto({ task, place, data, mimeType, lang = 'en' }) {
  const langLine = lang === 'zh' ? '\nWrite "saw" and "feedback" in Simplified Chinese (简体中文).' : '';
  const prompt = `You are the judge of a photo task in an exploration game. Be fair but not fooled.

PLACE: ${place?.nameZh || place?.name || 'unknown'}
TASK: ${task?.title}
WHAT THE PLAYER WAS ASKED TO DO: ${task?.description}
RUBRIC - the photo passes only if this is true: ${task?.criteria}

Judge the attached photo.
- "saw": what is actually in the frame, in under 20 words. Describe only what you can see.
- "pass": true only if the photo plainly satisfies the rubric.
- "confidence": 0 to 1. Be honest; below 0.6 means you are not sure.
- "feedback": one sentence to the player. If it passed, name the detail that convinced you.
  If it did not, say exactly what to point the camera at next. Never scold.

Fail it if the image is a screenshot, a photo of a screen, a picture of a different place,
or clearly taken from the internet rather than by someone standing there.${langLine}`;

  const cfg = getActiveAiConfig();
  if (cfg.provider === 'openai' || cfg.provider === 'local') {
    const { content, model } = await callOpenAiCompatible({
      useVision: true,
      jsonMode: true,
      temperature: 0.2,
      maxTokens: 500,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `${prompt}\n\nRespond ONLY with valid JSON: {"pass": boolean, "confidence": number, "saw": "string", "feedback": "string"}`,
            },
            {
              type: 'image_url',
              image_url: { url: `data:${mimeType};base64,${data}` },
            },
          ],
        },
      ],
    });
    return { ...clampVerdict(parseJsonFromText(content)), model, method: 'gemini-vision' };
  }

  const { json, model } = await call('vision', {
    contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType, data } }] }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: VERDICT_SCHEMA, maxOutputTokens: 600, ...NO_THINKING },
  });
  return { ...clampVerdict(jsonOf(json)), model, method: 'gemini-vision' };
}

/* ------------------------------------------------------------------ *
 * C2. Multimodal verification - sound (Gemini audio understanding)
 * ------------------------------------------------------------------ */
export async function verifySound({ task, place, data, mimeType, lang = 'en' }) {
  const langLine = lang === 'zh' ? '\nWrite "saw" and "feedback" in Simplified Chinese (简体中文).' : '';
  const prompt = `You are the judge of a soundscape task in an exploration game.
The player recorded the ambient sound of a real place with their phone.

PLACE: ${place?.nameZh || place?.name || 'unknown'}
TASK: ${task?.title}
WHAT THEY WERE ASKED TO RECORD: ${task?.description}
RUBRIC - it passes only if this is true: ${task?.criteria}

Listen to the attached recording.
- "saw": the sounds you can actually hear, in under 20 words.
- "pass": true only if the recording plainly satisfies the rubric.
- "confidence": 0 to 1.
- "feedback": one sentence. If it passed, name the sound that convinced you. If not, say
  what to point the microphone at.

Fail it if the recording is silence, music played from a device, or studio-clean audio that
could not have been captured outdoors.${langLine}`;

  const { json, model } = await call('audio', {
    contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType, data } }] }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: VERDICT_SCHEMA, maxOutputTokens: 600, ...NO_THINKING },
  });
  return { ...clampVerdict(jsonOf(json)), model, method: 'gemini-audio' };
}

/* ------------------------------------------------------------------ *
 * Audio in: a spoken note becomes a passport entry
 * ------------------------------------------------------------------ */
const JOURNAL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    transcript: { type: 'STRING' },
    caption: { type: 'STRING' },
    mood: { type: 'STRING' },
  },
  required: ['transcript', 'caption', 'mood'],
  propertyOrdering: ['transcript', 'caption', 'mood'],
};

export async function journal({ data, mimeType, placeName, lang = 'en' }) {
  const langLine =
    lang === 'zh'
      ? '\nWrite "caption" and "mood" in Simplified Chinese (简体中文), and keep "transcript" in the language spoken.'
      : '';
  const prompt = `A traveller just spoke a short note out loud while standing at ${placeName || 'a place'}.
Listen to the recording.
- "transcript": what they said, verbatim, cleaned of filler words only.
- "caption": their own words distilled into one line of under 14 words for the stamp in
  their passport. Keep their voice and their details. Do not add anything they did not say.
- "mood": one lowercase word for how they sounded.
If you cannot make out speech, set transcript to "" and caption to "".${langLine}`;

  const { json, model } = await call('audio', {
    contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType, data } }] }],
    generationConfig: { temperature: 0.4, responseMimeType: 'application/json', responseSchema: JOURNAL_SCHEMA, maxOutputTokens: 800, ...NO_THINKING },
  });
  const v = jsonOf(json);
  return {
    transcript: String(v?.transcript || '').slice(0, 1200),
    caption: String(v?.caption || '').slice(0, 160),
    mood: String(v?.mood || '').slice(0, 24),
    model,
  };
}

/* ------------------------------------------------------------------ *
 * Audio out: Gemini TTS "field recording"
 * ------------------------------------------------------------------ */
function wavFromPcm(pcm, sampleRate = 24000, channels = 1, bits = 16) {
  const head = Buffer.alloc(44);
  const byteRate = (sampleRate * channels * bits) / 8;
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + pcm.length, 4);
  head.write('WAVE', 8);
  head.write('fmt ', 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(channels, 22);
  head.writeUInt32LE(sampleRate, 24);
  head.writeUInt32LE(byteRate, 28);
  head.writeUInt16LE((channels * bits) / 8, 32);
  head.writeUInt16LE(bits, 34);
  head.write('data', 36);
  head.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([head, pcm]);
}

export async function narrate({ text, voice }) {
  const script = String(text || '').slice(0, 2500);
  const { json, model } = await call('tts', {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Read this as a field recording left behind for whoever arrives next.
Unhurried, close to the microphone, like someone standing on the spot and remembering out
loud. Warm, a little wry. Let the facts land; small pause before each date or name.
Read only the words, add nothing:

${script}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: voice || process.env.GEMINI_TTS_VOICE || 'Charon' } },
      },
    },
  });

  const part = (json?.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
  if (!part) throw new GeminiError('Gemini returned no audio', 502);

  const mime = part.inlineData.mimeType || '';
  const bytes = Buffer.from(part.inlineData.data, 'base64');

  // gemini-3.8-flash-tts hands back a finished WAV; the 2.5 TTS models hand back raw
  // 16-bit PCM. Wrapping a WAV in another WAV header produces silence, so check first.
  const alreadyWav = /wav/i.test(mime) || bytes.subarray(0, 4).toString('ascii') === 'RIFF';
  if (alreadyWav) return { wav: bytes, model };

  const rate = Number(/rate=(\d+)/.exec(mime)?.[1]) || 24000;
  return { wav: wavFromPcm(bytes, rate), model };
}

/* ------------------------------------------------------------------ *
 * D. Recommendations over REAL places only
 * ------------------------------------------------------------------ */
const REC_SCHEMA = {
  type: 'OBJECT',
  properties: {
    picks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          placeId: { type: 'STRING' },
          bucket: {
            type: 'STRING',
            enum: ['near-you', 'hidden-gem', 'historical', 'nature', 'collection', 'somewhere-new'],
          },
          hook: { type: 'STRING' },
          reason: { type: 'STRING' },
          minutes: { type: 'INTEGER' },
        },
        required: ['placeId', 'bucket', 'hook', 'reason', 'minutes'],
        propertyOrdering: ['placeId', 'bucket', 'hook', 'reason', 'minutes'],
      },
    },
  },
  required: ['picks'],
};

export async function recommend({ candidates, profile = {}, lang = 'en' }) {
  const menu = candidates
    .map((p) => `- placeId=${p.placeId} | ${lang === 'zh' ? p.nameZh || p.name : p.name} (${[p.city, p.country].filter(Boolean).join(', ') || 'local'}) | ${Math.round(p.distance || 0)}m | ${(p.types || []).slice(0, 4).join('/')}`)
    .join('\n');
  const langLine =
    lang === 'zh'
      ? '\nLANGUAGE: Write "hook" and "reason" in natural Simplified Chinese (简体中文).'
      : '';

  const prompt = `You decide where a player explores next in Terra Incognita.

You may ONLY choose from this list of real places. Never invent a place, a placeId, a
coordinate, an opening time or a fact. Use the names exactly as given.
${menu}

PLAYER
Interests: ${(profile.interests || []).join(', ') || 'history, architecture, hidden gems'}
Time available: about ${profile.minutes || 30} minutes
Already unlocked: ${(profile.history || []).join('; ') || 'nothing yet'}

Choose up to 6, each in a different bucket where you can, and spread them out: not six
famous landmarks. Favour the overlooked over the obvious. Skip anything already unlocked.

For each pick:
- hook: under 12 words (or under 24 Chinese characters), the reason a person would actually walk there. Concrete, not
  "a must-see". If you do not know something specific about it, describe what kind of place
  it is instead of inventing a fact.
- reason: one short sentence addressed to the player, tied to their interests, their time,
  or the gap in their map.
- minutes: realistic time on the ground.${langLine}`;

  const cfg = getActiveAiConfig();
  let parsedPicks = [];
  let usedModel = '';

  if (cfg.provider === 'openai' || cfg.provider === 'local') {
    const { content, model } = await callOpenAiCompatible({
      jsonMode: true,
      temperature: 0.75,
      maxTokens: 1600,
      messages: [
        {
          role: 'user',
          content: `${prompt}\n\nRespond ONLY with valid JSON: {"picks": [{"placeId": "string", "bucket": "near-you"|"hidden-gem"|"historical"|"nature"|"collection"|"somewhere-new", "hook": "string", "reason": "string", "minutes": 30}]}`,
        },
      ],
    });
    parsedPicks = parseJsonFromText(content)?.picks || [];
    usedModel = model;
  } else {
    const { json, model } = await call('text', {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8, responseMimeType: 'application/json', responseSchema: REC_SCHEMA, maxOutputTokens: 2000, ...NO_THINKING },
    });
    parsedPicks = jsonOf(json)?.picks || [];
    usedModel = model;
  }

  const byId = new Map(candidates.map((c) => [c.placeId, c]));
  const picks = [];
  for (const p of parsedPicks) {
    const place = byId.get(p?.placeId);
    if (!place || picks.some((x) => x.placeId === place.placeId)) continue;
    picks.push({
      ...place,
      bucket: p.bucket || 'near-you',
      hook: String(p.hook || '').slice(0, 160),
      reason: String(p.reason || '').slice(0, 240),
      minutes: Math.min(180, Math.max(5, Number(p.minutes) || 30)),
    });
    if (picks.length >= 6) break;
  }
  return { picks, model: usedModel };
}

/* ------------------------------------------------------------------ *
 * E. Worldwide offline/no-key fallback quest (Wikipedia + Places metadata)
 *    Used ONLY when GEMINI_API_KEY is absent, so every marker on Earth
 *    remains playable without inventing historical claims.
 * ------------------------------------------------------------------ */
export function atlasFallback(place, wiki, lang = 'en') {
  const zh = lang === 'zh';
  const dispName = zh ? place.nameZh || place.name : place.name;
  const dispCity = zh ? place.cityZh || place.city : place.city;
  const dispCountry = zh ? place.countryZh || place.country : place.country;
  const dispArea = zh ? place.areaZh || place.area : place.area;
  const where = [dispArea, dispCity, dispCountry].filter((v, i, a) => v && a.indexOf(v) === i).join(zh ? ' · ' : ', ');
  const kind = place.kind || (place.category ? (zh ? '人文地标' : `${place.category} site`) : zh ? '地标' : 'landmark');

  const story = zh
    ? wiki?.extract
      ? `${wiki.extract}\n\n站在${dispName}${where ? `（${where}）` : ''}的公共空间驻足观察，留意碑铭、砖石肌理、建筑动线或植被细节，将眼前的街景与这段历史印证起来。`
      : `${dispName}位于${where || '当前区域'}，是一处值得实地探访的${kind}${place.blurb ? `：${place.blurb}` : '。'}\n\n放慢脚步走进现场的公共空间，留意周遭的光影层次、铭牌刻字、建筑肌理与在地风物，完成下方的实地探索清单，即可将这枚专属印章收入旅行护照。`
    : wiki?.extract
      ? `${wiki.extract}\n\nStand on public ground at ${dispName}${where ? ` (${where})` : ''} and look for the physical details — inscriptions, stonework, layout or flora — that connect what you just read to the street in front of you.`
      : `${dispName} is a ${kind.toLowerCase()} in ${where || 'this area'}${place.blurb ? `: ${place.blurb}` : '.'}\n\nTake an unhurried walk through the public grounds, notice the interplay of light, plaques, textures and local atmosphere, and complete the field checklist below to press its stamp into your passport.`;

  const sources = wiki?.source ? [wiki.source] : [];
  const isAirport = place.category === 'airport' || Boolean(place.iata);
  const badge = place.iata ? `${place.iata} · ` : place.unescoRef ? 'UNESCO · ' : '';
  const rawQuest = zh
    ? {
        title: `${badge}实地踏勘：${dispName}`.slice(0, 80),
        intro: isAirport
          ? `你已抵达${dispName}${dispCity ? `（${dispCity}）` : ''}。在无需安检的公共航站大厅或观景台踏勘现场，定格一处标志性航空建筑细节，即可盖下这枚机场专属印章。`
          : `你已来到${dispCity ? `${dispCity}的` : ''}${dispName}。在公共区域实地探访，记录一处最具代表性的现场细节，拨开这片坐标周围的战争迷雾。`,
        difficulty: 'standard',
        minutes: 25,
        tasks: [
          {
            title: `抵达${dispName}`,
            description: `前往${dispName}到达半径内的公共区域并完成定位打卡。`,
            type: 'gps',
            criteria: '玩家设备处于到达半径之内。',
            required: true,
          },
          {
            title: '阅读田野考据',
            description: `在开始踏勘前，阅读或收听关于${dispName}的背景考据。`,
            type: 'history',
            criteria: '玩家已阅读或收听田野考据笔记。',
            required: true,
          },
          {
            title: '定格标志性细节',
            description: `在公共区域拍摄${dispName}最独特的一处建筑构造、历史铭牌或自然景观细节。`,
            type: 'photo',
            criteria: `在${dispName}现场拍摄的照片，清晰呈现具体的建筑立面、铭牌或自然特征。`,
            required: true,
          },
          {
            title: '现场细节观察',
            description: '环顾四周，留意一处容易被匆匆路人忽略的年份铭刻、材质肌理或在地细节。',
            type: 'observe',
            criteria: '玩家已在现场观察到一处具体细节。',
            required: false,
          },
        ],
      }
    : {
        title: `${badge}Field Survey: ${dispName}`.slice(0, 80),
        intro: isAirport
          ? `You have touched down at ${dispName}${dispCity ? ` (${dispCity})` : ''}. Survey the public landside terminal or observation deck, capture one defining aviation detail, and claim its airport stamp.`
          : `You have reached ${dispName}${dispCity ? ` in ${dispCity}` : ''}. Survey the site from public ground, document one defining detail, and clear the fog around this coordinates fix.`,
        difficulty: 'standard',
        minutes: 25,
        tasks: [
          {
            title: `Arrive at ${dispName}`,
            description: `Reach public ground within the arrival radius of ${dispName} and check in.`,
            type: 'gps',
            criteria: 'Player device is within the arrival radius.',
            required: true,
          },
          {
            title: 'Read the field notes',
            description: `Read the background notes on ${dispName} before starting your survey.`,
            type: 'history',
            criteria: 'Player has read or listened to the field notes.',
            required: true,
          },
          {
            title: 'Capture a defining detail',
            description: `From public ground, photograph the most distinctive architectural, historical or natural feature at ${dispName}.`,
            type: 'photo',
            criteria: `Outdoors photograph taken at ${dispName} showing a specific physical detail, plaque, facade or landscape feature.`,
            required: true,
          },
          {
            title: 'Field observation',
            description: 'Look around the perimeter and note one date, plaque, material or local detail most passers-by miss.',
            type: 'observe',
            criteria: 'Player has observed a physical detail on site.',
            required: false,
          },
        ],
      };

  return {
    story,
    sources,
    quest: validateQuest(rawQuest, place, lang),
    grounded: Boolean(wiki?.source),
  };
}
