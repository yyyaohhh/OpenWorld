# Terra Incognita · 未知之地

**别只是路过世界，去解锁它。**

[![License](https://img.shields.io/badge/License-Apache_2.0-D97706.svg)](LICENSE)
![Vibe Coding](https://img.shields.io/badge/Built_with-Vibe_Coding-0F766E)
![AI Agnostic](https://img.shields.io/badge/AI-自定义_API_%7C_本地大模型_%7C_全模型联网搜索-7C3AED)
![Bilingual](https://img.shields.io/badge/i18n-中文_%2F_EN-1D4ED8)

[English](README.md) | **简体中文**

**Terra Incognita（未知之地）** 将真实地球笼罩在战争迷雾之下。无论是走入家门口的街巷，还是飞往地球另一端的古迹与空港，你都可以通过实地踏勘揭开土地背后的历史故事、完成现场探索挑战，并在探险家数字护照中亲手压印一枚雕版纪念印章。

> **Vibe Coding 独立作品** — 本项目是一个以旅行探索欲、制图美学与趣味实地交互为核心的 Vibe Coding 创意开源项目。

---

## 应用实机画面

| 真实世界战争迷雾与定制 Q 版地标图标 | 史料考据、温柔人声导览与实地游客实拍参考 |
| --- | --- |
| ![世界地图与战争迷雾](docs/screenshots/zh/world-map.png) | ![探索任务面板、温柔人声与实地游客实拍](docs/screenshots/zh/quest-photo-guide.png) |
| **探险家数字护照、国旗收集与雕版印章** | **自定义 AI API Key 与本地大模型设置** |
| ![探险家护照、国旗与雕版印章](docs/screenshots/zh/passport-stamps.png) | ![自定义 AI 接口与本地大模型配置](docs/screenshots/zh/ai-settings.png) |

---

## 核心亮点

- **真实世界战争迷雾（Fog of War）**
  - 基于 Web Mercator 投影的丝滑 Canvas 迷雾层，无缝覆盖于 Google Maps 或定制配色的 OpenStreetMap 瓦片底图之上。
  - 日夜双主题星盘海图美学，搭配按地标语义定制的 Q 版插画标记（长城/古堡、博物馆、神社寺庙、植物园、世界遗产徽章、民航枢纽等）。
  - **「点亮去过的地方」足迹回溯**：支持搜索或批量输入你曾经到访过的城市、景点与大型民用机场，一键驱散迷雾并补盖专属印章。

- **自由接入自定义 AI API Key 或本地大模型 —— 全部内置实时联网搜索考据**
  - **零密钥开箱即用**：未配置任何 API Key 时自动运行于「纯离线图鉴」模式（内置全球精选任务 + 维基百科实时史料考据）。
  - 可随时通过顶部状态栏 **CPU 图标（自定义 AI 接口与本地大模型）** 的四宫格面板或 `.env` 切换引擎：
    - **自定义 API Key**：一键预设接入 **OpenAI**、**DeepSeek**、**Google Gemini**、**通义千问（DashScope）**、**OpenRouter**、**SiliconFlow**、**Groq** 或任意 OpenAI `/v1` 兼容接口。
    - **本地大模型（免 API Key）**：支持直接连接 **Ollama** (`http://localhost:11434/v1`)、**LM Studio** (`http://localhost:1234/v1`)、**vLLM** 或 **llama.cpp** (`http://localhost:8000/v1`)，内置一键自动检测本地已运行模型。
    - **全模型实时联网搜索考据**：无论是云端自定义 API 还是本地离线大模型，生成地标探索手记时均自动并行检索多源实时网络资料（维基百科、维基导游、Wikidata、DuckDuckGo，以及服务商原生联网插件或可选 Tavily/SearXNG），并附上可点击核证链接。

- **3D 实体盖章仪式、雕版旅行护照与本地 SQLite 数据库**
  - 完成探索时触发可交互倾斜的 **3D 黄铜木柄盖章动画**。
  - 基于真实地标摄影渲染双色版画邮票与航空签注印章，配以收集国旗展示条、大洲/国家/城市统计、探险家等级与语音旅途手记。
  - **本地 SQLite 数据库（`.data/terra.db`）**：采用 WAL 事务模式将所有已解锁迷雾足迹、护照印章、现场打卡原图（二进制 BLOB 存储，突破浏览器 `localStorage` 容量限制）、进行中任务、AI 配置与联网考据缓存自动持久化至本地磁盘，跨浏览器或清理浏览器缓存均不丢档，并内置一键 JSON 备份导出与恢复。

- **世界文化遗产与大型民用机场双图鉴**
  - 内置 **UNESCO 世界遗产** 与经过核实的 **大型民用商业机场**（按 IATA 代码收录，如 `HND`、`NRT`、`SIN`、`PEK`、`PKX`、`PVG`、`LHR`、`CDG`、`JFK`、`SYD` 等，剔除私人机场与小型通航跑道）。

- **实地游客实拍与机位姿势参考**
  - 每个地点均自动检索**其他游客在该景点现场拍摄的真实样片**（经 Google Places 与 Wikimedia Commons 地理坐标校验），搭配九宫格取景框、焦段建议与站姿指导。

- **本地温柔人声导览（`温柔女声` / `温柔男声`）**
  - 基于开源多语种神经网络语音模型（`sherpa-onnx-node` + `Kokoro v1.1` 24kHz），告别机械生硬的系统自带朗读，且无需外部语音 API 密钥。
  - 支持中英双语一键切换 **温柔女声** 与 **温柔男声**、分句流式预取极速起播，以及 `0.9x`–`1.3x` 语速调节。

---

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量（可选）

应用在**不配置任何 API 密钥**的情况下即可直接启动运行。若需通过 `.env` 配置自定义 AI、本地大模型或 Google 地图服务，可复制示例配置：

```bash
cp .env.example .env
```

*（你也可以在启动应用后直接点击界面右上角 **CPU 图标** 可视化配置并测试 AI API Key 或本地大模型，无需重启服务。）*

### 3. 可选：下载本地温柔人声模型（`温柔女声` / `温柔男声`）

本地神经语音导览默认读取 `server/models/kokoro-int8-multi-lang-v1_1/` 目录：

```bash
mkdir -p server/models
curl -L https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_1.tar.bz2 | tar -xjf - -C server/models
```

### 4. 本地运行

开发模式（Vite 热更新 `http://localhost:5173` 并代理 `/api` 至 `:8080`）：

```bash
npm run dev
```

生产构建并由 Express 统一托管于 <http://localhost:8080>：

```bash
npm run build
npm start
```

---

## 自定义 AI 接口与本地大模型配置示例

**连接本地 Ollama 大模型（免密钥，自动启用实时联网搜索考据）：**
```ini
AI_PROVIDER=local
AI_BASE_URL=http://localhost:11434/v1
AI_MODEL=qwen2.5:7b
AI_VISION_MODEL=llava:latest
```

**接入自定义 API Key（DeepSeek / OpenAI / Google Gemini / 通义千问 / OpenRouter）：**
```ini
AI_PROVIDER=openai
AI_BASE_URL=https://api.deepseek.com/v1
AI_API_KEY=sk-your-key
AI_MODEL=deepseek-chat
```

*（若在自定义 API 中接入 Google Gemini，只需一键选择 `Google Gemini` 预设或将 `AI_BASE_URL` 设为 `https://generativelanguage.googleapis.com/v1beta/openai`、模型填 `gemini-2.5-flash` 并填入 `AIza...` 密钥即可。）*

---

## 开源许可（License）

本项目采用 **Apache License, Version 2.0** 开源许可证，详情请参阅 [LICENSE](LICENSE)。
