# Open Bots — Ambient Always-On AI Companion & Fleet (`v1.3.0`)

> **100% Free & Open-Source (MIT) Ambient Desktop AI Assistant & Local Model Runner**  
> Refractive Liquid Glass UI • Expressive 6-DOF reactive vector bot faces • Standalone Transparent Floating Island • HuggingFace Local Models Library with Hardware Rig Profiling • Autonomous Loops • Safe Human-in-the-Loop Diff Sandbox.

---

## Key Features

### 1. Liquid Glass Ambient Fleet Studio (`App Studio`)
- **Refractive Liquid Glass UI System**: Translucent frosted surfaces with specular rim highlights, stadium capsule controls, segmented glass pill filters, glossy sliders, and subtle ambient aurora refraction across all 6 themes.
- **Collapsible Sidebar & Quick Fleet Switch**: Compact 64px icon rail or expanded 256px workspace dock with live active companion status and `Ctrl + K` Global Command Palette.
- **Active Bot Chat Studio**: Live reasoning state indicators, thread search, copy / read-aloud / re-run controls, quick slash commands (`/snap`, Clipboard attach, Status Brief), and a collapsible **6-DOF Companion Inspector Rail**.
- **Specialist Bot Fleet Center**: Real-time KPI telemetry strip, search & archetype filters (`Companion`, `Single-Task`, `Workflow`, `Loops`), Card Grid / Compact List views, Clone / Delete / Batch Pause & Resume.
- **Background Tasks & Loops Center**: Live cycle progress bars, batch loop controls, loop interval & breakout condition inspection, task re-run, and pending approval alerts.

### 2. Standalone Floating Desktop Island
- **Always-On-Top Transparent Overlay (Windows / Tauri 2)**: Detached desktop pill with global Win32 cursor eye-tracking, system tray integration, dedicated drag grip handle, voice push-to-talk, screen snapshot, bot switcher dropdown, and customizable return hotkey (`Alt + Space`).
- **Transparent Mode (ON / OFF)**: Toggle between crystal see-through glass tints (`15%–85%`) or 100% solid surface from Settings.

### 3. AI Models Library & Hardware Rig Profiling
- **Popular Open-Weights Catalog**: Direct HuggingFace GGUF pulls for **Qwen 3.5** (`0.8B / 1B`, `2B`, `4B`, `9B`), **Google Gemma 3** (`1B`, `4B`, `12B`), **Spark** (`Spark X2.5 4B`, `Muse Spark Open 816B MoE`), **Inkling 2 Mini**, and **Llama 3.2 3B**.
- **HuggingFace URL / Repo Puller**: Paste any HuggingFace repository URL or `owner/repo` ID to inspect weight files live with exact sizes and quantization tags.
- **Opt-In Rig Compatibility Engine**: Optionally inspect your CPU cores, System RAM, GPU VRAM, and free disk space—or point Open Bots to a custom folder on your rig—to verify `GPU Optimal`, `Hybrid RAM Fit`, `Tight Fit`, or `Exceeds Rig` verdicts before downloading.

### 4. 5-Step Custom Bot Architect & 50 Task Presets
- **5 Animated Vector Bot Models** (`Squircle Core`, `Cyber Hexagon`, `Iso-Cylinder`, `Pebble Dome`, `Stadium Capsule`) with smooth blinking & cursor gaze tracking.
- **50 Curated Presets** across 7 workflow categories, 12 voice personas, 16 tones, 10 styles, trigger policies, and loop safety controls.

### 5. Settings & Control Center (`Ctrl + ,`)
- **6 Built-in Themes** (`Obsidian Dark`, `Clean Daylight`, `Cyber Matrix`, `Midnight Ocean`, `Cyber Amethyst`, `Solar Amber`) + **English (LTR) & Arabic (RTL)**.
- **Customizable Key-Shortcuts**: Interactive keyboard shortcut recorder + preset profiles for 6 core actions.
- **Local Privacy Shield**: Automatic client-side scrubbing of API keys, emails, phone numbers, file paths, and card numbers before prompts leave your machine, plus a live redaction tester.
- **Local Ollama + 10-Provider BYOK Vault** & full `.json` workspace backup/restore.

---

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Desktop Backend**: Tauri v2 (Rust Win32 cursor tracking, tray icon, hardware rig profiler, and streaming HuggingFace GGUF downloader)

---

## Getting Started

### Prerequisites
- Node.js 20+ & `pnpm`
- Rust toolchain (only required for native Tauri desktop compilation)

### Run Web Development Preview
```bash
pnpm install
pnpm dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser (`http://localhost:5173/#island` previews the standalone Floating Island view).

### Run & Build Desktop App (Tauri v2)
```bash
pnpm tauri dev
pnpm tauri build
```

---

## License
Distributed under the [MIT License](LICENSE).
