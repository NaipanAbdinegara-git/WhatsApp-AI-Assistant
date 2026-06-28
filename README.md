<div align="center">

<img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" />
<img src="https://img.shields.io/badge/NVIDIA_NIM-76B900?style=for-the-badge&logo=nvidia&logoColor=white" />

# 🤖 WhatsApp AI Assistant

**A personal AI assistant running on WhatsApp — modular, resilient, and built to grow.**

*Powered by NVIDIA NIM / OpenRouter · Long-term Memory · Tool Calling · Conversation Context*

</div>

---

## ✨ Features

| Feature | Status | Description |
|---|---|---|
| WhatsApp Integration | ✅ | Via Baileys (multi-device) |
| AI Gateway | ✅ | Auto retry, fallback, and timeout |
| NVIDIA NIM Provider | ✅ | Default provider |
| OpenRouter Provider | ✅ | Fallback provider |
| Long-term Memory | ✅ | Save facts with `ingat ya ...` |
| Conversation Memory | ✅ | Rolling buffer of last 20 messages |
| Personality System | ✅ | Customizable via vault markdown |
| Tool Calling | ✅ | Calculator, Time, and more |
| RAG / Semantic Search | 🔜 | Coming in a future phase |
| Automation / Scheduler | 🔜 | Coming in a future phase |

---

## 🏗️ Pipeline Architecture

![Pipeline Architecture](assets/pipeline.png)

Every incoming WhatsApp message passes through a sequential pipeline before reaching the AI. The full context sent to the model per message:

```
[system]  personality prompt
[system]  long-term memory (from vault)
[system]  recent conversation (rolling 20 messages)
[system]  available tools
[user]    user message
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/NaipanAbdinegara-git/whatsapp-ai-assistant.git
cd whatsapp-ai-assistant
npm install
```

### 2. Configure

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
AI_PROVIDER=nvidia

NVIDIA_API_KEY=nvapi-xxx
NVIDIA_MODEL=meta/llama-3.1-8b-instruct
NVIDIA_BASE_URL=https://integrate.api.nvidia.com

OPENROUTER_API_KEY=sk-or-xxx
OPENROUTER_MODEL=google/gemma-4-31b-it:free

REQUEST_TIMEOUT=60
MAX_RETRIES=2
```

### 3. Build & Run

```bash
npm run build
npm start
```

Scan the QR code in your terminal with WhatsApp — the bot is live.

---

## 💬 Usage

### Saving Memories

Send any of these to make the bot remember something across all future sessions:

```
ingat ya my name is Budi
catat ya I prefer dark coffee
remember I prefer English responses
note my timezone is WIB (UTC+7)
```

Memories are stored as plain text in `vault/Memory/inbox.md` — you can edit or clear this file at any time.

### Customizing Personality

Create `vault/personality.md`:

```markdown
# Assistant Personality

Nama:
Jarvis

Relationship:
Coding Partner

Language:
Indonesia

Tone:
Santai

Style:
Gen Z

Formality:
Low

Humor:
Medium

Emoji:
Medium

Principles:

* Non-judgmental
* Honest and accurate
* Collaborative
```

If the file doesn't exist, the bot uses the built-in default personality.

---

## 📁 Project Structure

```
.
├── assets/
│   └── pipeline.png          # Architecture diagram
├── src/
│   ├── ai/                   # AI Gateway & providers
│   │   ├── gateway.ts        # Retry, fallback, timeout
│   │   ├── nvidia.ts         # NVIDIA NIM provider
│   │   ├── openrouter.ts     # OpenRouter provider
│   │   └── provider.ts       # Provider factory
│   ├── assistant/
│   │   └── pipeline/
│   │       └── stages/       # One file per pipeline stage
│   ├── context/              # Long-term memory loader
│   ├── conversation/         # Short-term conversation memory
│   ├── memory/               # Memory engine & repository
│   ├── personality/          # Personality builder
│   ├── toolcalling/          # Tool call parser & executor
│   ├── tools/                # Tool registry & definitions
│   ├── whatsapp/             # WhatsApp client (Baileys)
│   └── utils/                # Logger
├── vault/
│   └── Memory/
│       └── inbox.md          # Long-term memory storage
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|---|---|---|
| `AI_PROVIDER` | `openrouter` | Primary provider: `nvidia` or `openrouter` |
| `AI_FALLBACK_PROVIDER` | auto | Automatically set to the other provider |
| `NVIDIA_API_KEY` | — | From [build.nvidia.com](https://build.nvidia.com) |
| `NVIDIA_MODEL` | — | e.g. `meta/llama-3.1-8b-instruct` |
| `NVIDIA_BASE_URL` | `https://integrate.api.nvidia.com` | NVIDIA NIM base URL |
| `OPENROUTER_API_KEY` | — | From [openrouter.ai](https://openrouter.ai) |
| `OPENROUTER_MODEL` | — | e.g. `google/gemma-4-31b-it:free` |
| `MAX_RETRIES` | `2` | Retry attempts per provider |
| `REQUEST_TIMEOUT` | `30` | Timeout in seconds (use 60+ for large models) |
| `VAULT_PATH` | `./vault` | Path to the Obsidian vault |
| `WHATSAPP_SESSION_DIR` | `./sessions` | WhatsApp session storage |

---

## 🧪 Testing

```bash
# AI Gateway scenarios (retry, fallback, timeout)
npm run test:gateway

# Tool Calling (parser + executor)
npm run build && node --env-file=.env dist/index.js tool-calling-test
```

---

## 🗺️ Roadmap

- [x] Phase 1 — Foundation & project structure
- [x] Phase 2 — WhatsApp integration (Baileys)
- [x] Phase 3 — AI Provider abstraction
- [x] Phase 4 — AI Gateway (retry, fallback, timeout)
- [x] Phase 5 — NVIDIA NIM + OpenRouter providers
- [x] Phase 6 — Long-term Memory (Obsidian vault)
- [x] Phase 7 — Personality system
- [x] Phase 8 — Conversation Memory (rolling buffer)
- [x] Phase 9 — Tool Registry
- [x] Phase 10 — Tool Calling (calculator, time)
- [ ] Phase 11 — RAG / Semantic Search
- [ ] Phase 12 — Automation & Scheduler
- [ ] Phase 13 — Production hardening

---

## 🔒 Security

- **Never commit `.env`** — already excluded via `.gitignore`
- **Vault is git-ignored** — contains personal memory data
- **WhatsApp session is git-ignored** — `sessions/` is not tracked
- If an API key is accidentally committed, revoke it immediately at your [NVIDIA](https://build.nvidia.com) / [OpenRouter](https://openrouter.ai) dashboard

---

## 📄 License

MIT — free to use and modify.

---

<div align="center">
  Built with ☕ + TypeScript
</div>
