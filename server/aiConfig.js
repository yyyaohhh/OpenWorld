import { existsSync, readFileSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deleteKv, getKv, setKv } from './db.js';

const here = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(here, '..', '.data');
const LEGACY_SETTINGS_FILE = join(DATA_DIR, 'ai-settings.json');
const AI_KV_KEY = 'ai_settings';

export const GEMINI_OPENAI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';

export const OPENAI_PRESETS = {
  openai: { label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini', visionModel: 'gpt-4o-mini' },
  deepseek: { label: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', visionModel: '' },
  gemini: { label: 'Google Gemini', baseUrl: GEMINI_OPENAI_BASE_URL, model: 'gemini-2.5-flash', visionModel: 'gemini-2.5-flash' },
  qwen: { label: 'Qwen (DashScope)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus', visionModel: 'qwen-vl-max' },
  openrouter: { label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini', visionModel: 'openai/gpt-4o-mini' },
  siliconflow: { label: 'SiliconFlow', baseUrl: 'https://api.siliconflow.cn/v1', model: 'Qwen/Qwen2.5-72B-Instruct', visionModel: 'Qwen/Qwen2.5-VL-72B-Instruct' },
  ollama: { label: 'Ollama (Local)', baseUrl: 'http://localhost:11434/v1', model: 'qwen2.5:7b', visionModel: 'llava:latest' },
  lmstudio: { label: 'LM Studio (Local)', baseUrl: 'http://localhost:1234/v1', model: 'local-model', visionModel: '' },
};

export function isGeminiBaseUrl(url = '') {
  return /generativelanguage\.googleapis\.com/i.test(String(url || ''));
}

function normalizeLegacySetting(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.mode === 'gemini') {
    return {
      ...raw,
      mode: 'openai',
      baseUrl: raw.baseUrl || GEMINI_OPENAI_BASE_URL,
      model: raw.model || 'gemini-2.5-flash',
    };
  }
  return raw;
}

function loadSavedSettings() {
  const fromDb = normalizeLegacySetting(getKv(AI_KV_KEY, null));
  if (fromDb) return fromDb;

  try {
    if (!existsSync(LEGACY_SETTINGS_FILE)) return null;
    const raw = normalizeLegacySetting(JSON.parse(readFileSync(LEGACY_SETTINGS_FILE, 'utf8')));
    if (raw) {
      setKv(AI_KV_KEY, raw);
      try {
        unlinkSync(LEGACY_SETTINGS_FILE);
      } catch {
        // ignore cleanup errors
      }
    }
    return raw;
  } catch {
    return null;
  }
}

let savedSettings = loadSavedSettings();

function validateHttpUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  let parsed;
  try {
    parsed = new URL(s);
  } catch {
    throw Object.assign(new Error('Invalid AI Base URL format'), { status: 400 });
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error('AI Base URL must start with http:// or https://'), { status: 400 });
  }
  return s.replace(/\/+$/, '');
}

function resolveEnvConfig() {
  const rawProv = String(process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
  const envBase = String(process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL || '').trim().replace(/\/+$/, '');
  const envKey = String(process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '').trim();
  const envModel = String(process.env.AI_MODEL || '').trim();
  const envVision = String(process.env.AI_VISION_MODEL || '').trim();
  const geminiKey = String(process.env.GEMINI_API_KEY || '').trim();

  if (rawProv === 'off' || rawProv === 'none') {
    return {
      provider: 'off',
      baseUrl: '',
      apiKey: '',
      model: '',
      visionModel: '',
      geminiKey: '',
      enabled: false,
      label: 'Offline Atlas',
      labelZh: '纯离线图鉴',
    };
  }
  if (rawProv === 'local' || rawProv === 'ollama' || rawProv === 'lmstudio') {
    const baseUrl = envBase || 'http://localhost:11434/v1';
    const model = envModel || 'qwen2.5:7b';
    return {
      provider: 'local',
      baseUrl,
      apiKey: envKey || 'ollama',
      model,
      visionModel: envVision || model,
      geminiKey: '',
      enabled: true,
      label: `Local LLM (${model})`,
      labelZh: `本地大模型 (${model})`,
    };
  }
  if (rawProv === 'openai' || rawProv === 'custom') {
    const baseUrl = envBase || 'https://api.openai.com/v1';
    if (isGeminiBaseUrl(baseUrl)) {
      const key = envKey || geminiKey;
      const model = envModel || 'gemini-2.5-flash';
      return {
        provider: 'gemini',
        baseUrl: GEMINI_OPENAI_BASE_URL,
        apiKey: key,
        model,
        visionModel: envVision || model,
        geminiKey: key,
        enabled: Boolean(key),
        label: key ? `Google Gemini (${model})` : 'Google Gemini (needs key)',
        labelZh: key ? `Google Gemini (${model})` : 'Google Gemini（需填写密钥）',
      };
    }
    const model = envModel || 'gpt-4o-mini';
    const enabled = Boolean(envKey || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(baseUrl));
    return {
      provider: 'openai',
      baseUrl,
      apiKey: envKey,
      model,
      visionModel: envVision || model,
      geminiKey: '',
      enabled,
      label: enabled ? `Custom AI (${model})` : 'Custom AI (unconfigured)',
      labelZh: enabled ? `自定义 API (${model})` : '自定义 API（未配置密钥）',
    };
  }
  if (rawProv === 'gemini') {
    const key = geminiKey || envKey;
    const model = envModel || String(process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash').split(',')[0].trim();
    return {
      provider: 'gemini',
      baseUrl: GEMINI_OPENAI_BASE_URL,
      apiKey: key,
      model,
      visionModel: envVision || String(process.env.GEMINI_VISION_MODEL || model).split(',')[0].trim(),
      geminiKey: key,
      enabled: Boolean(key),
      label: key ? `Google Gemini (${model})` : 'Google Gemini (no key)',
      labelZh: key ? `Google Gemini (${model})` : 'Google Gemini（未配置密钥）',
    };
  }

  // auto mode
  if (envBase || envKey) {
    if (isGeminiBaseUrl(envBase)) {
      const key = envKey || geminiKey;
      const model = envModel || 'gemini-2.5-flash';
      return {
        provider: 'gemini',
        baseUrl: GEMINI_OPENAI_BASE_URL,
        apiKey: key,
        model,
        visionModel: envVision || model,
        geminiKey: key,
        enabled: Boolean(key),
        label: key ? `Google Gemini (${model})` : 'Google Gemini (needs key)',
        labelZh: key ? `Google Gemini (${model})` : 'Google Gemini（需填写密钥）',
      };
    }
    const isLocalHost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(envBase);
    const baseUrl = envBase || 'https://api.openai.com/v1';
    const model = envModel || (isLocalHost ? 'qwen2.5:7b' : 'gpt-4o-mini');
    return {
      provider: isLocalHost ? 'local' : 'openai',
      baseUrl,
      apiKey: envKey || (isLocalHost ? 'ollama' : ''),
      model,
      visionModel: envVision || model,
      geminiKey: '',
      enabled: Boolean(envKey || isLocalHost),
      label: isLocalHost ? `Local LLM (${model})` : `Custom AI (${model})`,
      labelZh: isLocalHost ? `本地大模型 (${model})` : `自定义 API (${model})`,
    };
  }
  if (geminiKey) {
    const model = String(process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash').split(',')[0].trim();
    return {
      provider: 'gemini',
      baseUrl: GEMINI_OPENAI_BASE_URL,
      apiKey: geminiKey,
      model,
      visionModel: String(process.env.GEMINI_VISION_MODEL || model).split(',')[0].trim(),
      geminiKey,
      enabled: true,
      label: `Google Gemini (${model})`,
      labelZh: `Google Gemini (${model})`,
    };
  }

  return {
    provider: 'off',
    baseUrl: '',
    apiKey: '',
    model: '',
    visionModel: '',
    geminiKey: '',
    enabled: false,
    label: 'Offline Atlas',
    labelZh: '纯离线图鉴',
  };
}

export function getActiveAiConfig() {
  if (!savedSettings || savedSettings.mode === 'env') {
    return { ...resolveEnvConfig(), source: 'env' };
  }

  const mode = savedSettings.mode === 'gemini' ? 'openai' : savedSettings.mode;
  if (mode === 'off') {
    return {
      provider: 'off',
      baseUrl: '',
      apiKey: '',
      model: '',
      visionModel: '',
      geminiKey: '',
      enabled: false,
      label: 'Offline Atlas',
      labelZh: '纯离线图鉴',
      source: 'user',
    };
  }
  if (mode === 'local') {
    const baseUrl = savedSettings.baseUrl || 'http://localhost:11434/v1';
    const model = savedSettings.model || 'qwen2.5:7b';
    return {
      provider: 'local',
      baseUrl,
      apiKey: savedSettings.apiKey || 'ollama',
      model,
      visionModel: savedSettings.visionModel || model,
      geminiKey: '',
      enabled: Boolean(baseUrl && model),
      label: `Local LLM (${model})`,
      labelZh: `本地大模型 (${model})`,
      source: 'user',
    };
  }
  if (mode === 'openai') {
    const baseUrl = savedSettings.baseUrl || 'https://api.openai.com/v1';
    if (isGeminiBaseUrl(baseUrl)) {
      const geminiKey = savedSettings.apiKey || process.env.GEMINI_API_KEY || '';
      const model = savedSettings.model || 'gemini-2.5-flash';
      return {
        provider: 'gemini',
        baseUrl: GEMINI_OPENAI_BASE_URL,
        apiKey: geminiKey,
        model,
        visionModel: savedSettings.visionModel || model,
        geminiKey,
        enabled: Boolean(geminiKey),
        label: geminiKey ? `Google Gemini (${model})` : 'Google Gemini (needs key)',
        labelZh: geminiKey ? `Google Gemini (${model})` : 'Google Gemini（需填写密钥）',
        source: 'user',
      };
    }
    const model = savedSettings.model || 'gpt-4o-mini';
    const apiKey = savedSettings.apiKey || '';
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(baseUrl);
    const enabled = Boolean((apiKey || isLocal) && model);
    return {
      provider: 'openai',
      baseUrl,
      apiKey,
      model,
      visionModel: savedSettings.visionModel || model,
      geminiKey: '',
      enabled,
      label: enabled ? `Custom AI (${model})` : 'Custom AI (needs key)',
      labelZh: enabled ? `自定义 API (${model})` : '自定义 API（需填写密钥）',
      source: 'user',
    };
  }

  return { ...resolveEnvConfig(), source: 'env' };
}

export function getPublicAiSettings() {
  const active = getActiveAiConfig();
  const normalizedMode = savedSettings?.mode === 'gemini' ? 'openai' : savedSettings?.mode || 'env';
  return {
    mode: normalizedMode,
    activeProvider: active.provider,
    baseUrl: savedSettings?.baseUrl ?? active.baseUrl ?? '',
    model: savedSettings?.model ?? active.model ?? '',
    visionModel: savedSettings?.visionModel ?? active.visionModel ?? '',
    hasSavedKey: Boolean(savedSettings?.apiKey),
    hasEnvKey: Boolean(process.env.AI_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
    enabled: active.enabled,
    label: active.label,
    labelZh: active.labelZh || active.label,
  };
}

export function saveUserAiSettings(body = {}) {
  if (body.reset || body.mode === 'env') {
    savedSettings = null;
    deleteKv(AI_KV_KEY);
    try {
      if (existsSync(LEGACY_SETTINGS_FILE)) unlinkSync(LEGACY_SETTINGS_FILE);
    } catch {
      // ignore
    }
    return getPublicAiSettings();
  }

  const rawMode = String(body.mode || 'openai');
  const mode = rawMode === 'gemini' ? 'openai' : ['off', 'openai', 'local'].includes(rawMode) ? rawMode : 'openai';
  const defaultUrl =
    rawMode === 'gemini'
      ? GEMINI_OPENAI_BASE_URL
      : mode === 'local'
        ? 'http://localhost:11434/v1'
        : 'https://api.openai.com/v1';
  const baseUrl = mode === 'openai' || mode === 'local' ? validateHttpUrl(body.baseUrl || defaultUrl) : '';
  const model = String(body.model || '').trim().slice(0, 120);
  const visionModel = String(body.visionModel || '').trim().slice(0, 120);

  let apiKey = savedSettings?.apiKey || '';
  if (typeof body.apiKey === 'string' && body.apiKey !== '__KEEP__') {
    apiKey = body.apiKey.trim().slice(0, 300);
  }

  savedSettings = { mode, baseUrl, apiKey, model, visionModel, updatedAt: Date.now() };
  setKv(AI_KV_KEY, savedSettings);
  return getPublicAiSettings();
}

export function stripReasoningTags(raw = '') {
  return String(raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();
}

export function parseJsonFromText(raw = '') {
  const cleaned = stripReasoningTags(raw)
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const a = cleaned.indexOf('{');
    const b = cleaned.lastIndexOf('}');
    if (a >= 0 && b > a) {
      return JSON.parse(cleaned.slice(a, b + 1));
    }
    throw Object.assign(new Error('AI model did not return valid JSON'), { status: 502 });
  }
}

export async function callOpenAiCompatible({
  messages,
  jsonMode = false,
  useVision = false,
  enableWebSearch = false,
  temperature = 0.7,
  maxTokens = 1600,
  overrideConfig = null,
}) {
  const cfg = overrideConfig || getActiveAiConfig();
  const baseUrl = String(cfg.baseUrl || '').replace(/\/+$/, '');
  if (!baseUrl) {
    throw Object.assign(new Error('AI Base URL is not configured'), { status: 503 });
  }
  const targetModel = (useVision ? cfg.visionModel || cfg.model : cfg.model) || 'gpt-4o-mini';
  const headers = { 'content-type': 'application/json' };
  if (cfg.apiKey) {
    headers.Authorization = `Bearer ${cfg.apiKey}`;
  }

  const isDashScope = /dashscope\.aliyuncs\.com/i.test(baseUrl);
  const isOpenRouter = /openrouter\.ai/i.test(baseUrl);

  for (let attempt = 0; attempt < 2; attempt++) {
    const providerExtras = {};
    if (enableWebSearch && attempt === 0) {
      if (isDashScope) providerExtras.enable_search = true;
      if (isOpenRouter) providerExtras.plugins = [{ id: 'web' }];
    }

    const payload = {
      model: targetModel,
      messages,
      temperature,
      max_tokens: maxTokens,
      ...(jsonMode && attempt === 0 ? { response_format: { type: 'json_object' } } : {}),
      ...providerExtras,
    };

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000),
    });

    if (res.ok) {
      const json = await res.json();
      const content = stripReasoningTags(json?.choices?.[0]?.message?.content || '');
      const annotations = json?.choices?.[0]?.message?.annotations || [];
      const nativeSources = annotations
        .map((a) => a?.url_citation || a)
        .filter((u) => u?.url)
        .map((u) => ({ title: u.title || u.url, uri: u.url }));
      return { content, model: json?.model || targetModel, nativeSources };
    }

    const errText = await res.text();
    if (
      attempt === 0 &&
      (jsonMode || enableWebSearch) &&
      (res.status === 400 || res.status === 422)
    ) {
      continue;
    }
    throw Object.assign(
      new Error(`AI API ${res.status}: ${errText.replace(/\s+/g, ' ').slice(0, 260)}`),
      { status: res.status === 401 || res.status === 403 ? 401 : 502 }
    );
  }
  throw Object.assign(new Error('AI completion failed'), { status: 502 });
}

export async function detectOpenAiCompatibleModels(baseUrlInput, apiKeyInput) {
  const baseUrl = validateHttpUrl(baseUrlInput || 'http://localhost:11434/v1');
  const apiKey =
    apiKeyInput === '__KEEP__' ? savedSettings?.apiKey || '' : String(apiKeyInput || '').trim();

  if (isGeminiBaseUrl(baseUrl)) {
    const key = apiKey || process.env.GEMINI_API_KEY || '';
    if (!key) {
      throw Object.assign(new Error('Enter your Google Gemini API key first to list models'), { status: 400 });
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) {
      throw Object.assign(new Error(`Could not list Gemini models (${res.status})`), { status: 502 });
    }
    const json = await res.json();
    const models = (json?.models || [])
      .filter((m) => (m?.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => String(m?.name || '').replace(/^models\//, ''))
      .filter((id) => id.startsWith('gemini'))
      .slice(0, 30);
    return { models };
  }

  const headers = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(`${baseUrl}/models`, {
    headers,
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw Object.assign(new Error(`Could not list models (${res.status})`), { status: 502 });
  }
  const json = await res.json();
  const models = (json?.data || json?.models || [])
    .map((m) => m?.id || m?.name)
    .filter(Boolean)
    .slice(0, 40);
  return { models };
}

export async function testAiConnection(draft = {}) {
  const t0 = Date.now();
  const mode = String(draft.mode || savedSettings?.mode || 'openai');
  const apiKey =
    draft.apiKey === '__KEEP__' ? savedSettings?.apiKey || '' : String(draft.apiKey || '').trim();
  const baseUrl = validateHttpUrl(
    draft.baseUrl || (mode === 'local' ? 'http://localhost:11434/v1' : 'https://api.openai.com/v1')
  );

  if (mode === 'gemini' || isGeminiBaseUrl(baseUrl)) {
    const key = apiKey || process.env.GEMINI_API_KEY || '';
    if (!key) throw Object.assign(new Error('Google Gemini API key is empty'), { status: 400 });
    const model = String(draft.model || 'gemini-2.5-flash').trim();
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Reply with the single word OK.' }] }],
          generationConfig: { maxOutputTokens: 12 },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );
    if (!res.ok) {
      const txt = await res.text();
      throw Object.assign(new Error(`Gemini ${res.status}: ${txt.slice(0, 180)}`), { status: 502 });
    }
    return { ok: true, model, latencyMs: Date.now() - t0 };
  }

  let model = String(draft.model || '').trim();
  let detectedModels = [];
  try {
    const listOut = await detectOpenAiCompatibleModels(baseUrl, apiKey);
    detectedModels = listOut.models;
    if (!model && detectedModels.length > 0) model = detectedModels[0];
  } catch {
    // Some OpenAI-compatible gateways omit GET /models; proceed directly to chat completion test.
  }
  if (!model) model = mode === 'local' ? 'qwen2.5:7b' : 'gpt-4o-mini';

  const out = await callOpenAiCompatible({
    messages: [{ role: 'user', content: 'Reply with the single word OK.' }],
    maxTokens: 16,
    temperature: 0,
    overrideConfig: { baseUrl, apiKey: apiKey || (mode === 'local' ? 'ollama' : ''), model },
  });

  return {
    ok: true,
    model: out.model || model,
    latencyMs: Date.now() - t0,
    models: detectedModels,
  };
}
