import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const MODEL_DIR = join(here, 'models', 'kokoro-int8-multi-lang-v1_1');

/**
 * Auditioned Kokoro-82M v1.1-zh speaker IDs:
 *   - gentle-female (温柔女声):
 *       zh -> sid 3  (zf_001: soft, breathy, warm Mandarin female narrator)
 *       en -> sid 0  (af_maple: warm, gentle American female narrator)
 *   - gentle-male (温柔男声):
 *       zh -> sid 58 (zm_009: soft, warm, gentle Mandarin male narrator)
 *       en -> sid 59 (zm_010: calm, warm, gentle male English narrator)
 */
export const GENTLE_VOICES = {
  'gentle-female': {
    id: 'gentle-female',
    labelZh: '温柔女声',
    labelEn: 'Gentle Female',
    zhSid: 3,
    zhName: 'zf_001',
    enSid: 0,
    enName: 'af_maple',
    speed: 0.97,
  },
  'gentle-male': {
    id: 'gentle-male',
    labelZh: '温柔男声',
    labelEn: 'Gentle Male',
    zhSid: 58,
    zhName: 'zm_009',
    enSid: 59,
    enName: 'zm_010',
    speed: 0.97,
  },
};

let ttsPromise = null;
let synthQueue = Promise.resolve();

export function hasLocalNeuralTts() {
  return existsSync(join(MODEL_DIR, 'model.int8.onnx')) && existsSync(join(MODEL_DIR, 'voices.bin'));
}

function getEngine() {
  if (ttsPromise) return ttsPromise;
  ttsPromise = (async () => {
    if (!hasLocalNeuralTts()) {
      throw new Error('Kokoro v1.1 neural TTS model files are not installed in server/models/');
    }
    const sherpa = require('sherpa-onnx-node');
    const logical = os.cpus()?.length || 4;
    const numThreads = Math.max(4, Math.min(12, Math.round(logical * 0.6)));
    const norm = (p) => p.replace(/\\/g, '/');

    const config = {
      model: {
        kokoro: {
          model: norm(join(MODEL_DIR, 'model.int8.onnx')),
          voices: norm(join(MODEL_DIR, 'voices.bin')),
          tokens: norm(join(MODEL_DIR, 'tokens.txt')),
          lexicon: `${norm(join(MODEL_DIR, 'lexicon-us-en.txt'))},${norm(join(MODEL_DIR, 'lexicon-zh.txt'))}`,
          lengthScale: 1.04,
        },
        numThreads,
        debug: 0,
        provider: 'cpu',
      },
      ruleFsts: [
        norm(join(MODEL_DIR, 'phone-zh.fst')),
        norm(join(MODEL_DIR, 'date-zh.fst')),
        norm(join(MODEL_DIR, 'number-zh.fst')),
      ].join(','),
      maxNumSentences: 1,
    };

    const engine = await sherpa.OfflineTts.createAsync(config);
    console.log(
      `[terra] neural TTS ready: kokoro-v1.1 (${engine.numSpeakers} speakers @ ${engine.sampleRate}Hz, threads=${numThreads})`
    );
    return engine;
  })().catch((err) => {
    ttsPromise = null;
    throw err;
  });
  return ttsPromise;
}

export async function warmUpTts() {
  if (!hasLocalNeuralTts()) return false;
  try {
    await getEngine();
    return true;
  } catch (e) {
    console.warn('[terra] neural TTS warmup failed:', e?.message || e);
    return false;
  }
}

function sanitizeForSpeech(raw, isZh = true) {
  const comma = isZh ? '，' : ', ';
  return String(raw || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/（[^）]*GEMINI_API_KEY[^）]*）/gi, '')
    .replace(/\([^)]*GEMINI_API_KEY[^)]*\)/gi, '')
    .replace(/[·•‧・]/g, comma)
    .replace(/[（()）]/g, comma)
    .replace(/[*#_`~<>[\]]/g, '')
    .replace(/—+/g, comma)
    .replace(/([，,])\s*[，,]+/g, '$1')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[，,\s]+|[，,\s]+$/g, '')
    .trim()
    .slice(0, 900);
}

function isChineseDominant(text, langHint) {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  if (cjk >= 2) return true;
  if (cjk === 0 && /[a-zA-Z]{3,}/.test(text)) return false;
  return langHint === 'zh';
}

/**
 * Encode Float32 mono audio [-1, 1] into a 16-bit PCM WAV Buffer with soft cosine
 * fade-in/out and a gentle 110ms breath pause at the tail.
 */
function wavFromFloat32(samples, sampleRate = 24000) {
  const n = samples.length;
  const padSamples = Math.round(sampleRate * 0.11);
  const totalSamples = n + padSamples;
  const dataBytes = totalSamples * 2;
  const buf = Buffer.allocUnsafe(44 + dataBytes);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  let peak = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const gain = peak > 0.94 ? 0.94 / peak : 1.0;

  const fadeInLen = Math.min(n, Math.round(sampleRate * 0.015));
  const fadeOutLen = Math.min(n, Math.round(sampleRate * 0.025));

  for (let i = 0; i < n; i++) {
    let env = 1.0;
    if (i < fadeInLen) {
      env *= 0.5 * (1 - Math.cos((Math.PI * i) / fadeInLen));
    }
    if (i >= n - fadeOutLen) {
      const rem = n - 1 - i;
      env *= 0.5 * (1 - Math.cos((Math.PI * rem) / fadeOutLen));
    }
    const clamped = Math.max(-1, Math.min(1, samples[i] * gain * env));
    const pcm = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
    buf.writeInt16LE(pcm, 44 + i * 2);
  }

  buf.fill(0, 44 + n * 2);
  return buf;
}

export function resolveVoiceProfileKey(voice) {
  const v = String(voice || '').toLowerCase().trim();
  if (v === 'gentle-male' || v === 'male' || v === 'deep' || v === 'calm' || v === 'charon' || v === 'puck' || v === 'fenrir') {
    return 'gentle-male';
  }
  return 'gentle-female';
}

/**
 * Synthesize gentle human narration WAV on a serialized async worker queue
 * so concurrent prefetch requests never contend for CPU threads.
 */
export async function synthesizeGentleVoice({ text, voice = 'gentle-female', lang = 'zh', signal }) {
  const isZh = isChineseDominant(String(text || ''), lang);
  const script = sanitizeForSpeech(text, isZh);
  if (!script) {
    throw Object.assign(new Error('Nothing to read'), { status: 400 });
  }

  const profileKey = resolveVoiceProfileKey(voice);
  const profile = GENTLE_VOICES[profileKey];
  const sid = isZh ? profile.zhSid : profile.enSid;
  const speakerName = isZh ? profile.zhName : profile.enName;

  const job = synthQueue.then(async () => {
    if (signal?.aborted) {
      throw Object.assign(new Error('Client aborted narration request'), { aborted: true });
    }
    const engine = await getEngine();
    if (signal?.aborted) {
      throw Object.assign(new Error('Client aborted narration request'), { aborted: true });
    }
    const out = await engine.generateAsync({
      text: script,
      sid,
      speed: profile.speed,
    });
    if (!out?.samples?.length) {
      throw new Error('Neural TTS generated no audio samples');
    }
    return {
      wav: wavFromFloat32(out.samples, out.sampleRate || 24000),
      mimeType: 'audio/wav',
      profile: profileKey,
      speaker: speakerName,
    };
  });

  synthQueue = job.then(
    () => undefined,
    () => undefined
  );

  return job;
}
