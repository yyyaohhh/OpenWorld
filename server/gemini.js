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

export const hasGemini = () => Boolean(process.env.GEMINI_API_KEY);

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
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError('GEMINI_API_KEY is not configured on the server', 503);

  const all = modelsFor(kind);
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
  respectful and observational.`;

/* ------------------------------------------------------------------ *
 * A. Location story, grounded in Google Search
 * ------------------------------------------------------------------ */
export async function storyFor(place) {
  const prompt = `You are the Cartographer, the narrator of an exploration game set in the real world.

Write the field notes for this real place:
Name: ${place.name}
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
Do not invent dates, names, quotes or events. Never say you searched.`;

  // Search grounding needs its own quota, which not every key has. Try it; if it is
  // refused, write the notes without it and say so rather than failing the quest.
  try {
    const { json, model } = await call('text', {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1200, ...NO_THINKING },
    });
    const story = textOf(json);
    const sources = sourcesOf(json);
    // Only claim grounding when there are citations a player can actually open.
    if (story) return { story, sources, model, grounded: sources.length > 0 };
    throw new GeminiError('Grounded call returned no text', 502);
  } catch (e) {
    console.warn('[terra] grounding unavailable, writing ungrounded notes:', e.message);
  }

  const { json, model } = await call('text', {
    contents: [{ role: 'user', parts: [{ text: `${prompt}\n\nYou have no search tool. Write only what you are confident is true, and leave out anything you are unsure of.` }] }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 1200, ...NO_THINKING },
  });
  return { story: textOf(json), sources: [], model, grounded: false };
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

const QUEST_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    intro: { type: 'STRING' },
    difficulty: { type: 'STRING', enum: ['easy', 'standard', 'expedition'] },
    minutes: { type: 'INTEGER' },
    tasks: { type: 'ARRAY', items: TASK_SCHEMA },
  },
  required: ['title', 'intro', 'difficulty', 'minutes', 'tasks'],
  propertyOrdering: ['title', 'intro', 'difficulty', 'minutes', 'tasks'],
};

/** XP is set by the server, never by the model, so a quest cannot mint its own rewards. */
export const XP = { gps: 20, history: 20, quiz: 20, photo: 30, soundscape: 25, observe: 20, personal: 10 };
export const COMPLETION_BONUS = 50;

export async function questFor(place, story, profile = {}) {
  const interests = (profile.interests || []).join(', ') || 'history, architecture, hidden gems';
  const minutes = profile.minutes || 30;
  const seen = (profile.history || []).slice(-8).join('; ') || 'nothing yet';

  const prompt = `You are the Game Master of Terra Incognita, an exploration game played on real ground.

THE PLACE
${place.name} - ${place.address || ''} (${place.lat}, ${place.lng})

VERIFIED FIELD NOTES (your only source of truth for history; do not add facts)
${story}

THE PLAYER
Interests: ${interests}
Time available: about ${minutes} minutes
Already explored: ${seen}

Write one quest.

- title: 3 to 6 words. Specific to this ground, like a chapter name. Not "Explore X".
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
${SAFETY}`;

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

  return { quest: validateQuest(jsonOf(json), place), model };
}

/** Nothing from the model reaches the UI unvalidated. */
export function validateQuest(raw, place) {
  const str = (v, max, fb = '') => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fb);
  const title = str(raw?.title, 80, `Unmapped: ${place.name}`);
  const intro = str(raw?.intro, 400, 'Stand still for a moment. This ground has been several other places before it was this one.');
  const difficulty = ['easy', 'standard', 'expedition'].includes(raw?.difficulty) ? raw.difficulty : 'standard';
  const minutes = Math.min(180, Math.max(5, Number(raw?.minutes) || 30));

  const tasks = [];
  for (const t of Array.isArray(raw?.tasks) ? raw.tasks : []) {
    const type = ['gps', 'history', 'photo', 'quiz', 'soundscape', 'observe'].includes(t?.type) ? t.type : 'observe';
    const task = {
      id: `t${tasks.length + 1}`,
      title: str(t?.title, 90, 'Look closer'),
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
      title: 'Photograph what you came for',
      description: `Find the single most distinctive physical detail at ${place.name} and photograph it from public ground.`,
      type: 'photo',
      criteria: `The photo is taken outdoors at or beside ${place.name} and shows a distinctive built or natural detail of the place, not a generic street scene or a screenshot.`,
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
      title: `Arrive at ${place.name}`,
      description: 'Get yourself physically within reach of the place and check in.',
      type: 'gps',
      criteria: 'Player device is within the arrival radius.',
      required: true,
      xp: XP.gps,
      source: 'fallback',
      done: false,
    });
  }
  if (!tasks.some((t) => t.required)) tasks[0].required = true;

  return {
    title,
    intro,
    difficulty,
    minutes,
    tasks,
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

export async function verifyPhoto({ task, place, data, mimeType }) {
  const prompt = `You are the judge of a photo task in an exploration game. Be fair but not fooled.

PLACE: ${place?.name || 'unknown'}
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
or clearly taken from the internet rather than by someone standing there.`;

  const { json, model } = await call('vision', {
    contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType, data } }] }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: VERDICT_SCHEMA, maxOutputTokens: 600, ...NO_THINKING },
  });
  return { ...clampVerdict(jsonOf(json)), model, method: 'gemini-vision' };
}

/* ------------------------------------------------------------------ *
 * C2. Multimodal verification - sound (Gemini audio understanding)
 * ------------------------------------------------------------------ */
export async function verifySound({ task, place, data, mimeType }) {
  const prompt = `You are the judge of a soundscape task in an exploration game.
The player recorded the ambient sound of a real place with their phone.

PLACE: ${place?.name || 'unknown'}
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
could not have been captured outdoors.`;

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

export async function journal({ data, mimeType, placeName }) {
  const prompt = `A traveller just spoke a short note out loud while standing at ${placeName || 'a place'}.
Listen to the recording.
- "transcript": what they said, verbatim, cleaned of filler words only.
- "caption": their own words distilled into one line of under 14 words for the stamp in
  their passport. Keep their voice and their details. Do not add anything they did not say.
- "mood": one lowercase word for how they sounded.
If you cannot make out speech, set transcript to "" and caption to "".`;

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

export async function recommend({ candidates, profile = {} }) {
  const menu = candidates
    .map((p) => `- placeId=${p.placeId} | ${p.name} | ${Math.round(p.distance || 0)}m | ${(p.types || []).slice(0, 4).join('/')}`)
    .join('\n');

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
- hook: under 12 words, the reason a person would actually walk there. Concrete, not
  "a must-see". If you do not know something specific about it, describe what kind of place
  it is instead of inventing a fact.
- reason: one short sentence addressed to the player, tied to their interests, their time,
  or the gap in their map.
- minutes: realistic time on the ground.`;

  const { json, model } = await call('text', {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.8, responseMimeType: 'application/json', responseSchema: REC_SCHEMA, maxOutputTokens: 2000, ...NO_THINKING },
  });

  const byId = new Map(candidates.map((c) => [c.placeId, c]));
  const picks = [];
  for (const p of jsonOf(json)?.picks || []) {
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
  return { picks, model };
}
