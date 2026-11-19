# Open Bots — Ambient Always-On AI Companion & Autonomous Fleet

> **Free, Open-Source (FOSS) Ambient AI Assistant**  
> Grok-style animated reactive bot faces • Always-on ambient desktop island • Autonomous background micro-agents • Human-in-the-loop diff protection • 100% Free local or multi-cloud BYOK.

---

## ⚡ Why Open Bots Beats Proprietary AI Giants

| Feature | OpenAI / Copilot | xAI Grok | Claude Duet | **Open Bots (FOSS)** |
| :--- | :--- | :--- | :--- | :--- |
| **Always-on Floating Island** | Limited / Recall privacy issues | Web / X app only | Web app only | **Native Dynamic Island (`Alt+Space`)** |
| **Animated Reactive Bot Faces** | Static logo | Web only | Static logo | **Vector Grok-style faces with real-time emotion** |
| **Bot Fleet (Single & Multi-Task)**| Custom GPTs (Web-only) | Static personas | Projects only | **Autonomous Background Fleet (General + Micro-bots)** |
| **Local File Safety** | Blind execution | None | Sandboxed web | **Safe Human-in-the-loop Diff Modal + 1-Click Undo** |
| **Model Independence** | Locked to OpenAI | Locked to Grok | Locked to Anthropic | **100% Free Local (Ollama/Llama.cpp) + BYOK** |
| **Privacy & Zero Surveillance** | Continuous cloud sync | Cloud sync | Cloud sync | **Client-side PII scrubber + Local OCR** |

---

## 🚀 Key Architectural Pillars

### 1. Grok-Style Reactive Bot Faces
- **Vector SVG Engine**: Super lightweight (`< 1%` CPU).
- **Dynamic Emotional States**:
  - `IDLE`: Periodic eye blinking, gaze follows mouse cursor.
  - `LISTENING`: Audio pulse rings, widened pupils.
  - `THINKING`: Grok-style rotating geometric cyber iris / matrix scanlines.
  - `SPEAKING`: Real-time audio waveform mouth equalizer.
  - `SUCCESS`: Winks and star sparkle eyes with confetti.
  - `ALERT`: Wide alert eyes when background tasks require diff approval.
- **5 Custom Styles**: Grok Cyber Neon, Retro Amber CRT, OLED Minimalist, Kawaii Companion, Matrix Terminal.

### 2. The Bot Fleet (General, Single-Task & Multi-Task)
- **General Copilot ("Aegis")**: Always-on ambient companion listening via `Alt + Space`, aware of active screen context and clipboard.
- **Single-Task Micro-Bots ("Janitor", "Price Hound")**: Silent background watchers that organize folders or scrape prices on schedule.
- **Multi-Task Conductors ("Morning Dispatch")**: Automated multi-stage pipelines chaining web search, summarization, and audio TTS.
- **Visual 4-Step Bot Creator**: Non-technical users can spin up custom specialist bots in 60 seconds.

### 3. Safe Human-in-the-Loop Diff Modal
- Prevents accidental file deletion or destructive scripts.
- Shows side-by-side additions and deletions with a 1-click **Approve & Execute** or **Reject** button.
- Backs up actions into `.openbot/history` for instant rollback.

---

## 💰 Monetization Strategy (100% Free & Open Source)

Open Bots stays free under permissive open-source licensing while monetizing through high-convenience layers:

1. **Open Bots Cloud (Micro-Markup / Pass-Through)**: Non-technical users who don't want to manage API keys can buy $5–$10 pre-funded credits to access frontier models (Claude, Grok, GPT-4o) with zero setup.
2. **Open Bots Sync ($4–$7/month)**: End-to-end encrypted cloud sync of all custom bots, animated face themes, memories, and task logs across Mac, Windows, Linux, and Mobile.
3. **Creator Bot & Theme Marketplace**: Community creators sell specialized automated bots and custom cyber face packs; platform takes a 15% cut.

---

## 🛠️ Quick Start & Development

### Web / UI Preview
```bash
pnpm install
pnpm dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Native Desktop App (Tauri v2)
```bash
pnpm tauri dev
```

### Build Production Binary
```bash
pnpm tauri build
```
Creates self-contained Windows installer (`.exe`), macOS (`.dmg`), or Linux (`.deb` / `.AppImage`).
