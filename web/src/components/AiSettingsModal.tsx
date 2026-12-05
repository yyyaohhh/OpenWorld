import { useEffect, useState } from 'react';
import {
  Check,
  Cpu,
  Globe,
  HardDrive,
  KeyRound,
  Loader2,
  PlugZap,
  RefreshCw,
  Server,
  WifiOff,
  X,
} from 'lucide-react';
import type { AiMode, AiSettings } from '../types';
import { detectAiModels, getAiSettings, saveAiSettings, testAiSettings } from '../api';
import { useI18n } from '../i18n';

type Props = {
  initial?: AiSettings;
  onSaved: (next: AiSettings) => void;
  onClose: () => void;
};

type Preset = {
  id: string;
  label: string;
  baseUrl: string;
  model: string;
  visionModel: string;
};

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';

const CLOUD_PRESETS: Preset[] = [
  { id: 'openai', label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini', visionModel: 'gpt-4o-mini' },
  { id: 'deepseek', label: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', visionModel: '' },
  { id: 'gemini', label: 'Google Gemini', baseUrl: GEMINI_BASE_URL, model: 'gemini-2.5-flash', visionModel: 'gemini-2.5-flash' },
  { id: 'qwen', label: 'Qwen (DashScope)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus', visionModel: 'qwen-vl-max' },
  { id: 'openrouter', label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini', visionModel: 'openai/gpt-4o-mini' },
  { id: 'siliconflow', label: 'SiliconFlow', baseUrl: 'https://api.siliconflow.cn/v1', model: 'Qwen/Qwen2.5-72B-Instruct', visionModel: 'Qwen/Qwen2.5-VL-72B-Instruct' },
  { id: 'groq', label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', visionModel: '' },
];

const LOCAL_PRESETS: Preset[] = [
  { id: 'ollama', label: 'Ollama (:11434)', baseUrl: 'http://localhost:11434/v1', model: 'qwen2.5:7b', visionModel: 'llava:latest' },
  { id: 'lmstudio', label: 'LM Studio (:1234)', baseUrl: 'http://localhost:1234/v1', model: 'local-model', visionModel: '' },
  { id: 'vllm', label: 'vLLM / llama.cpp (:8000)', baseUrl: 'http://localhost:8000/v1', model: 'local-model', visionModel: '' },
];

export default function AiSettingsModal({ initial, onSaved, onClose }: Props) {
  const { zh } = useI18n();
  const [mode, setMode] = useState<AiMode>(initial?.mode || 'env');
  const [baseUrl, setBaseUrl] = useState(initial?.baseUrl || 'https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState('');
  const [keepSavedKey, setKeepSavedKey] = useState(Boolean(initial?.hasSavedKey));
  const [model, setModel] = useState(initial?.model || 'gpt-4o-mini');
  const [visionModel, setVisionModel] = useState(initial?.visionModel || '');
  const [activeLabel, setActiveLabel] = useState(initial?.label || 'Offline Atlas');
  const [activeLabelZh, setActiveLabelZh] = useState(initial?.labelZh || '纯离线图鉴');

  const [detectedModels, setDetectedModels] = useState<string[]>([]);
  const [detectBusy, setDetectBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const isGeminiEndpoint = /generativelanguage\.googleapis\.com/i.test(baseUrl);

  useEffect(() => {
    getAiSettings()
      .then((s) => {
        setMode(s.mode);
        if (s.baseUrl) setBaseUrl(s.baseUrl);
        if (s.model) setModel(s.model);
        if (s.visionModel) setVisionModel(s.visionModel);
        setKeepSavedKey(Boolean(s.hasSavedKey));
        setActiveLabel(s.label);
        if (s.labelZh) setActiveLabelZh(s.labelZh);
      })
      .catch(() => {});
  }, []);

  const switchMode = (next: AiMode) => {
    setMode(next);
    setStatus(null);
    setDetectedModels([]);
    if (next === 'local') {
      if (!baseUrl || !/localhost|127\.0\.0\.1/i.test(baseUrl)) setBaseUrl('http://localhost:11434/v1');
      if (!model || model === 'gpt-4o-mini' || model === 'gemini-2.5-flash') setModel('qwen2.5:7b');
    } else if (next === 'openai') {
      if (!baseUrl || /localhost|127\.0\.0\.1/i.test(baseUrl)) setBaseUrl('https://api.openai.com/v1');
      if (!model || model === 'qwen2.5:7b' || model === 'local-model') setModel('gpt-4o-mini');
    }
  };

  const applyPreset = (p: Preset) => {
    setBaseUrl(p.baseUrl);
    setModel(p.model);
    setVisionModel(p.visionModel);
    setStatus(null);
  };

  const effectiveKeyPayload = () => {
    if (apiKey.trim()) return apiKey.trim();
    if (keepSavedKey) return '__KEEP__';
    return '';
  };

  const handleDetectModels = async () => {
    setDetectBusy(true);
    setStatus(null);
    try {
      const res = await detectAiModels(baseUrl, effectiveKeyPayload());
      setDetectedModels(res.models || []);
      if (res.models?.length) {
        setModel(res.models[0]);
        setStatus({
          ok: true,
          msg: zh
            ? `已检测到 ${res.models.length} 个可用模型，点击下方标签可直接选用`
            : `Detected ${res.models.length} model${res.models.length === 1 ? '' : 's'} — click any chip below to select`,
        });
      } else {
        setStatus({
          ok: false,
          msg: zh
            ? '连接成功，但接口未返回模型列表，请手动填写模型名'
            : 'Endpoint responded, but returned an empty model list. Enter model name manually.',
        });
      }
    } catch (e) {
      setStatus({ ok: false, msg: (e as Error).message });
    } finally {
      setDetectBusy(false);
    }
  };

  const handleTest = async () => {
    setTestBusy(true);
    setStatus(null);
    try {
      const res = await testAiSettings({
        mode,
        baseUrl,
        apiKey: effectiveKeyPayload(),
        model,
      });
      if (res.models?.length) setDetectedModels(res.models);
      setStatus({
        ok: true,
        msg: zh
          ? `连接成功 · 模型 ${res.model} 响应耗时 ${res.latencyMs}ms（已启用联网搜索考据）`
          : `Connected · ${res.model} responded in ${res.latencyMs}ms (live web search ready)`,
      });
    } catch (e) {
      setStatus({ ok: false, msg: (e as Error).message });
    } finally {
      setTestBusy(false);
    }
  };

  const handleSave = async () => {
    setSaveBusy(true);
    setStatus(null);
    try {
      const saved = await saveAiSettings({
        mode,
        baseUrl,
        apiKey: effectiveKeyPayload(),
        model,
        visionModel,
      });
      onSaved(saved);
      onClose();
    } catch (e) {
      setStatus({ ok: false, msg: (e as Error).message });
    } finally {
      setSaveBusy(false);
    }
  };

  const badgeLabel = zh ? activeLabelZh || activeLabel : activeLabel;

  return (
    <div className="visited-veil" role="dialog" aria-modal="true" aria-label={zh ? 'AI 模型与本地大模型配置' : 'AI Provider & Local LLM Settings'}>
      <div className="visited-scrim" onClick={onClose} />
      <div className="visited-modal ai-modal">
        <button className="sheet-close" onClick={onClose} aria-label={zh ? '关闭' : 'Close'}>
          <X size={16} />
        </button>

        <div className="visited-head">
          <div className="ai-head-row">
            <span className="ai-badge-pill">
              <Cpu size={13} />
              <span>{badgeLabel}</span>
            </span>
            <span className="ai-web-pill">
              <Globe size={12} />
              <span>{zh ? '全模型联网搜索考据' : 'Live Web Search Grounded'}</span>
            </span>
          </div>
          <h2>{zh ? '自定义 AI 接口与本地大模型' : 'AI Provider & Local LLM'}</h2>
          <p className="muted" style={{ margin: '5px 0 0' }}>
            {zh
              ? '无需绑定单一密钥：可随时接入 OpenAI / DeepSeek / Google Gemini / 通义千问等兼容 API，或连接本地 Ollama / LM Studio 大模型，全部支持实时联网搜索考据。'
              : 'Bring any API key (OpenAI, DeepSeek, Google Gemini, Qwen, OpenRouter, Groq) or connect a local LLM (Ollama, LM Studio, vLLM) — all grounded with live web search.'}
          </p>
        </div>

        <div className="visited-scroll">
          <div className="ai-mode-grid" role="radiogroup" aria-label={zh ? '选择 AI 运行模式' : 'Select AI provider mode'}>
            <button
              type="button"
              className={`ai-mode-card ${mode === 'openai' ? 'on' : ''}`}
              onClick={() => switchMode('openai')}
            >
              <KeyRound size={16} />
              <b>{zh ? '自定义 API Key' : 'Custom AI API'}</b>
              <span>{zh ? 'OpenAI / DeepSeek / Gemini / Qwen · 联网搜索' : 'OpenAI, DeepSeek, Gemini, Qwen · Web search'}</span>
            </button>

            <button
              type="button"
              className={`ai-mode-card ${mode === 'local' ? 'on' : ''}`}
              onClick={() => switchMode('local')}
            >
              <HardDrive size={16} />
              <b>{zh ? '本地大模型' : 'Local LLM'}</b>
              <span>{zh ? 'Ollama / LM Studio 免密钥 · 联网搜索' : 'Ollama, LM Studio (No key) · Web search'}</span>
            </button>

            <button
              type="button"
              className={`ai-mode-card ${mode === 'env' ? 'on' : ''}`}
              onClick={() => switchMode('env')}
            >
              <Server size={16} />
              <b>{zh ? '环境变量 (.env)' : 'Server .env'}</b>
              <span>{zh ? '读取服务端默认配置' : 'Use server .env defaults'}</span>
            </button>

            <button
              type="button"
              className={`ai-mode-card ${mode === 'off' ? 'on' : ''}`}
              onClick={() => switchMode('off')}
            >
              <WifiOff size={16} />
              <b>{zh ? '纯离线图鉴' : 'Offline Atlas'}</b>
              <span>{zh ? '内置维基与精选任务' : 'Zero AI calls · Wiki quests'}</span>
            </button>
          </div>

          {(mode === 'openai' || mode === 'local') && (
            <div className="ai-config-panel">
              <div className="ai-web-note">
                <Globe size={14} />
                <span>
                  {zh
                    ? '已开启实时多源联网搜索考据：生成地标探索任务时将自动检索最新网络资料并附带可点击核证链接。'
                    : 'Live multi-source web search is active for every cloud and local model, attaching clickable reference links to each field note.'}
                </span>
              </div>

              <div className="eyebrow" style={{ marginBottom: 7 }}>
                {mode === 'local'
                  ? zh
                    ? '一键选择本地推理引擎预设'
                    : 'Quick Local Runtime Presets'
                  : zh
                    ? '一键选择云端模型服务商预设'
                    : 'Quick Cloud Provider Presets'}
              </div>
              <div className="ai-preset-row">
                {(mode === 'local' ? LOCAL_PRESETS : CLOUD_PRESETS).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`ai-preset-chip ${baseUrl === p.baseUrl ? 'on' : ''}`}
                    onClick={() => applyPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <label className="visited-field-label" style={{ marginTop: 12 }}>
                <span className="eyebrow">{zh ? 'API 接口地址 (Base URL)' : 'OpenAI-Compatible Base URL'}</span>
                <input
                  type="url"
                  className="field"
                  placeholder={mode === 'local' ? 'http://localhost:11434/v1' : 'https://api.openai.com/v1'}
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                />
              </label>

              {mode === 'openai' && (
                <label className="visited-field-label" style={{ marginTop: 10 }}>
                  <span className="eyebrow">
                    {zh ? 'API 密钥 (仅保存在本地服务端 .data/)' : 'API Key (Stored locally on your server)'}
                  </span>
                  <input
                    type="password"
                    className="field"
                    placeholder={
                      keepSavedKey
                        ? zh
                          ? '已保存密钥（留空保持不变，或输入新密钥覆盖）'
                          : 'Saved key active — leave blank to keep or paste a new key'
                        : isGeminiEndpoint
                          ? 'AIza...'
                          : 'sk-...'
                    }
                    value={apiKey}
                    onChange={(e) => {
                      setApiKey(e.target.value);
                      if (e.target.value) setKeepSavedKey(false);
                    }}
                  />
                </label>
              )}

              <div className="ai-model-row" style={{ marginTop: 10 }}>
                <label className="visited-field-label" style={{ flex: 1 }}>
                  <span className="eyebrow">{zh ? '文本生成模型 (Model ID)' : 'Chat / Quest Model'}</span>
                  <input
                    type="text"
                    className="field"
                    placeholder={mode === 'local' ? 'qwen2.5:7b' : isGeminiEndpoint ? 'gemini-2.5-flash' : 'gpt-4o-mini'}
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  />
                </label>

                <button
                  type="button"
                  className="btn btn-sm ai-detect-btn"
                  disabled={detectBusy || !baseUrl.trim()}
                  onClick={() => void handleDetectModels()}
                  title={zh ? '从接口自动读取可用模型列表' : 'Fetch available models from /models'}
                >
                  {detectBusy ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
                  <span>{zh ? '检测模型' : 'Detect Models'}</span>
                </button>
              </div>

              {detectedModels.length > 0 && (
                <div className="ai-detected-list">
                  {detectedModels.slice(0, 12).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`ai-preset-chip ${model === m ? 'on' : ''}`}
                      onClick={() => setModel(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              <label className="visited-field-label" style={{ marginTop: 10 }}>
                <span className="eyebrow">
                  {zh ? '多模态视觉模型（选填，用于拍照打卡核验）' : 'Vision Model (Optional, for photo verification)'}
                </span>
                <input
                  type="text"
                  className="field"
                  placeholder={
                    mode === 'local'
                      ? zh
                        ? '留空默认同上，或填 llava:latest / qwen2.5vl:7b'
                        : 'Optional (e.g. llava:latest or qwen2.5vl:7b)'
                      : zh
                        ? '留空默认使用上方主模型'
                        : 'Leave blank to reuse chat model'
                  }
                  value={visionModel}
                  onChange={(e) => setVisionModel(e.target.value)}
                />
              </label>
            </div>
          )}

          {mode === 'env' && (
            <div className="ai-config-panel">
              <p className="tiny muted" style={{ margin: 0, lineHeight: 1.6 }}>
                {zh
                  ? '当前使用项目根目录 .env 文件中的配置（支持 AI_PROVIDER、AI_BASE_URL、AI_API_KEY、AI_MODEL 或 GEMINI_API_KEY），任何已激活的模型都会自动开启实时联网搜索考据。若均未配置，应用将自动运行于免密钥离线图鉴模式。'
                  : 'Uses variables from your server .env file (AI_PROVIDER, AI_BASE_URL, AI_API_KEY, AI_MODEL, or GEMINI_API_KEY) with live web search grounding enabled automatically. When none are set, Terra Incognita runs in zero-key Offline Atlas mode.'}
              </p>
            </div>
          )}

          {mode === 'off' && (
            <div className="ai-config-panel">
              <p className="tiny muted" style={{ margin: 0, lineHeight: 1.6 }}>
                {zh
                  ? '已关闭外部大模型调用。所有探索任务、维基百科历史考据、实地游客样片与本地 Kokoro 温柔人声导览仍可 100% 正常使用。'
                  : 'External LLM calls are disabled. Curated quests, live Wikipedia historical notes, on-site visitor photos, and local Kokoro neural narration remain 100% functional.'}
              </p>
            </div>
          )}

          {status && (
            <div className={`verdict ${status.ok ? 'pass' : 'fail'}`} style={{ marginTop: 12 }}>
              <div className="tiny">{status.msg}</div>
            </div>
          )}
        </div>

        <div className="visited-foot">
          {(mode === 'openai' || mode === 'local') && (
            <button
              type="button"
              className="btn btn-ghost"
              disabled={testBusy || saveBusy}
              onClick={() => void handleTest()}
            >
              {testBusy ? <Loader2 size={14} className="spin" /> : <PlugZap size={14} />}
              <span>{zh ? '测试连接' : 'Test'}</span>
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {zh ? '取消' : 'Cancel'}
          </button>
          <button
            type="button"
            className="btn btn-gold"
            style={{ flex: 1 }}
            disabled={saveBusy}
            onClick={() => void handleSave()}
          >
            {saveBusy ? <Loader2 size={15} className="spin" /> : <Check size={15} />}
            <span>{zh ? '保存并启用' : 'Save & Apply'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
