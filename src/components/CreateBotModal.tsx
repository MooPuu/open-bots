import React, { useState } from 'react';
import type { Bot, BotType, FaceStyle, ModelProvider, BotTrigger } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { GrokBotFace } from './GrokBotFace';
import { 
  X, 
  Sparkles, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Bot as BotIcon, 
  Clock, 
  FolderGit2, 
  Wrench,
  Volume2,
  Brain,
  ShieldCheck,
  Smile
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CreateBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveBot: (bot: Bot) => void;
  language?: Language;
  smoothMode?: boolean;
}

const COLOR_PRESETS = [
  { name: 'Cyber Emerald', hex: '#00FFA3' },
  { name: 'Neon Cyan', hex: '#00D8F6' },
  { name: 'Amber CRT', hex: '#FFB800' },
  { name: 'Spicy Pink', hex: '#FF3366' },
  { name: 'Electric Violet', hex: '#A855F7' },
  { name: 'OLED Ice', hex: '#E2E8F0' },
  { name: 'Matrix Green', hex: '#39FF14' },
  { name: 'Solar Orange', hex: '#FF7A00' },
];

const VOICE_PRESETS = [
  { id: 'nova', name: 'Nova', desc: 'Calm, balanced & natural' },
  { id: 'echo', name: 'Echo', desc: 'Deep, clear & authoritative' },
  { id: 'alloy', name: 'Alloy', desc: 'Friendly digital butler' },
  { id: 'synth', name: 'Cyber Synth', desc: 'Grok-style futuristic robotic' },
  { id: 'fable', name: 'Fable', desc: 'Energetic, witty & quick' },
];

const PROMPT_TEMPLATES = [
  {
    label: 'Code Auditor & PR Reviewer',
    tagline: 'Reviews git diffs, catches vulnerabilities and suggests clean code.',
    type: 'single-task' as BotType,
    trigger: 'folder-watcher' as BotTrigger,
    model: 'claude' as ModelProvider,
    prompt: 'You are an elite software architect and security auditor. Inspect code diffs, verify type safety, catch memory leaks, and generate concise changelogs.',
  },
  {
    label: 'Deal Hunter & Price Drop Tracker',
    tagline: 'Scrapes e-commerce listings every 30m and notifies on price drops.',
    type: 'single-task' as BotType,
    trigger: 'schedule' as BotTrigger,
    model: 'grok' as ModelProvider,
    prompt: 'You are a relentless bargain hunter. Scrape target product pages, extract current price points, track historical lows, and alert when prices dip below target.',
  },
  {
    label: 'Downloads & Desktop Janitor',
    tagline: 'Auto-categorizes messy incoming files and creates clean safe diffs.',
    type: 'single-task' as BotType,
    trigger: 'folder-watcher' as BotTrigger,
    model: 'local-ollama' as ModelProvider,
    prompt: 'You are a meticulous workspace organizer. When files arrive in Downloads or Desktop, categorize by file type, prepare safe diffs, and keep files orderly.',
  },
  {
    label: 'Executive Morning Briefing',
    tagline: 'Chains news scraping, weather, calendar synthesis, and audio TTS.',
    type: 'multi-task' as BotType,
    trigger: 'schedule' as BotTrigger,
    model: 'openai-gpt' as ModelProvider,
    prompt: 'Synthesize daily news, summarize upcoming calendar events, highlight critical emails, and formulate a 3-minute executive brief ready for audio read-out.',
  },
];

export const CreateBotModal: React.FC<CreateBotModalProps> = ({
  isOpen,
  onClose,
  onSaveBot,
  language = 'en',
  smoothMode = true,
}) => {
  const t = TRANSLATIONS[language];
  const [step, setStep] = useState(1);

  // Step 1: Identity & Voice
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [faceStyle, setFaceStyle] = useState<FaceStyle>('grok-neon');
  const [accentColor, setAccentColor] = useState('#00FFA3');
  const [voice, setVoice] = useState('nova');
  const [personalityVibe, setPersonalityVibe] = useState('Helpful Butler');

  // Step 2: Archetype & Execution
  const [botType, setBotType] = useState<BotType>('single-task');
  const [executionMode, setExecutionMode] = useState<'silent' | 'dialog' | 'diff-only'>('diff-only');

  // Step 3: Triggers & Filters
  const [trigger, setTrigger] = useState<BotTrigger>('schedule');
  const [triggerDetail, setTriggerDetail] = useState('Every 30 mins');
  const [fileFilter, setFileFilter] = useState('*.pdf, *.zip, *.csv');

  // Step 4: AI Brain & Reasoning
  const [model, setModel] = useState<ModelProvider>('local-ollama');
  const [creativity, setCreativity] = useState<'precise' | 'balanced' | 'creative'>('balanced');
  const [deepThinking, setDeepThinking] = useState(true);

  // Step 5: Tools & System Instructions
  const [selectedTools, setSelectedTools] = useState<string[]>([
    'Web Search',
    'File Access',
    'Safe Diff Sandbox',
    'Screen Vision',
  ]);
  const [systemPrompt, setSystemPrompt] = useState(
    'You are a dedicated specialist autonomous agent in Open Bots. Execute tasks reliably with zero data loss.'
  );

  if (!isOpen) return null;

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const applyTemplate = (tmpl: typeof PROMPT_TEMPLATES[0]) => {
    setName(tmpl.label);
    setTagline(tmpl.tagline);
    setBotType(tmpl.type);
    setTrigger(tmpl.trigger);
    setSystemPrompt(tmpl.prompt);
  };

  const handleCreate = () => {
    const newBot: Bot = {
      id: `bot-${Date.now()}`,
      name: name.trim() || 'Custom Specialist',
      tagline: tagline.trim() || 'Custom Autonomous Bot',
      personality: `${personalityVibe} • Voice: ${voice} • ${creativity}`,
      type: botType,
      faceStyle,
      accentColor,
      trigger,
      triggerDetail,
      model,
      systemPrompt,
      tools: selectedTools,
      status: 'active',
      taskCount: 0,
    };

    confetti({
      particleCount: 90,
      spread: 85,
      origin: { y: 0.5 },
      colors: [accentColor, '#00D8F6', '#FFFFFF'],
    });

    onSaveBot(newBot);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-theme-surface border border-theme rounded-3xl shadow-theme overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-200">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-theme bg-theme-elevated/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <BotIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-semibold text-theme-primary">
                {t.createCustomBot}
              </h2>
              <p className="text-[11px] text-theme-muted">
                Step {step} of 5 • {step === 1 ? 'Identity & Voice' : step === 2 ? 'Archetype & Mode' : step === 3 ? 'Triggers & Filters' : step === 4 ? 'Brain & Reasoning' : 'Tools & Custom Prompt'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-theme-muted hover:text-theme-primary rounded-xl hover:bg-theme-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wizard Steps Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-theme-primary">
          
          {/* STEP 1: Identity & Voice Persona */}
          {step === 1 && (
            <div className="space-y-4">
              {/* Live Face Preview */}
              <div className="flex flex-col items-center justify-center p-3.5 bg-theme-elevated rounded-2xl border border-theme">
                <GrokBotFace
                  state="idle"
                  style={faceStyle}
                  accentColor={accentColor}
                  size="lg"
                  interactive={true}
                  smoothMode={smoothMode}
                />
                <span className="text-[10px] text-theme-muted mt-2 font-mono text-center">
                  Live Interactive Face Preview (Eyes follow your cursor globally, blinks naturally)
                </span>
              </div>

              {/* Quick Template Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-theme-primary flex items-center justify-between">
                  <span>Quick Starter Recipe (Optional)</span>
                  <span className="text-[10px] text-emerald-400 font-mono">1-Click Setup</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PROMPT_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.label}
                      type="button"
                      onClick={() => applyTemplate(tmpl)}
                      className="p-2 rounded-xl border border-theme bg-theme-surface hover:border-emerald-500 text-left transition-colors"
                    >
                      <div className="font-semibold text-theme-primary truncate">{tmpl.label}</div>
                      <div className="text-[10px] text-theme-muted truncate">{tmpl.tagline}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color Picker */}
              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1.5">
                  Cyber Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {COLOR_PRESETS.map((col) => (
                    <button
                      key={col.hex}
                      type="button"
                      onClick={() => setAccentColor(col.hex)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        accentColor === col.hex ? 'scale-125 border-white shadow-md' : 'border-transparent hover:scale-110'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      title={col.name}
                    />
                  ))}
                </div>
              </div>

              {/* Name & Tagline */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-theme-primary block mb-1">
                    Bot Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Price Watcher, Code Auditor"
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-theme-primary block mb-1">
                    Purpose / Tagline
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Scrapes target URLs every 30m"
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Voice Persona Selector */}
              <div>
                <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5 mb-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Voice Persona (TTS Audio)</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {VOICE_PRESETS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVoice(v.id)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        voice === v.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold shadow-sm'
                          : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                      }`}
                    >
                      <div className="font-semibold text-xs">{v.name}</div>
                      <div className="text-[9px] text-theme-muted truncate">{v.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Personality Vibe & Style */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5 mb-1.5">
                    <Smile className="w-3.5 h-3.5 text-amber-400" />
                    <span>Personality Tone</span>
                  </label>
                  <select
                    value={personalityVibe}
                    onChange={(e) => setPersonalityVibe(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Helpful Butler">Helpful & Polite Butler</option>
                    <option value="Witty & Edgy (Grok style)">Witty & Edgy (Grok-style)</option>
                    <option value="Executive & Concise">Executive & Direct (No Fluff)</option>
                    <option value="Deep Academic">Deep Academic & Technical</option>
                    <option value="Playful Creative">Playful & Humorous</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Face Visual Aesthetic</span>
                  </label>
                  <select
                    value={faceStyle}
                    onChange={(e) => setFaceStyle(e.target.value as FaceStyle)}
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value="grok-neon">Grok Cyber Neon</option>
                    <option value="clean-cyber">Clean Minimalist</option>
                    <option value="classic-terminal">Retro Amber Terminal</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Archetype & Execution Mode */}
          {step === 2 && (
            <div className="space-y-4">
              <label className="text-xs font-semibold text-theme-primary block">
                Choose Bot Archetype
              </label>

              <div className="grid grid-cols-1 gap-2.5">
                <div
                  onClick={() => setBotType('general')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    botType === 'general'
                      ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary shadow-sm'
                      : 'border-theme bg-theme-elevated hover:border-theme-hover'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      General Ambient Companion
                    </span>
                    {botType === 'general' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <p className="text-[11px] text-theme-muted">
                    Always available via hotkey (Alt+Space). Screen-aware, clipboard-aware, answers any prompt.
                  </p>
                </div>

                <div
                  onClick={() => setBotType('single-task')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    botType === 'single-task'
                      ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary shadow-sm'
                      : 'border-theme bg-theme-elevated hover:border-theme-hover'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold flex items-center gap-2">
                      <Wrench className="w-3.5 h-3.5 text-amber-400" />
                      Single-Task Specialist
                    </span>
                    {botType === 'single-task' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <p className="text-[11px] text-theme-muted">
                    Dedicated to one specific job (e.g. organizing Downloads, monitoring a price, renaming invoices).
                  </p>
                </div>

                <div
                  onClick={() => setBotType('multi-task')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    botType === 'multi-task'
                      ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary shadow-sm'
                      : 'border-theme bg-theme-elevated hover:border-theme-hover'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold flex items-center gap-2">
                      <FolderGit2 className="w-3.5 h-3.5 text-cyan-400" />
                      Multi-Task Workflow Conductor
                    </span>
                    {botType === 'multi-task' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <p className="text-[11px] text-theme-muted">
                    Chains multiple automated steps in sequence (e.g. Scrape -&gt; Summarize -&gt; Image -&gt; Export).
                  </p>
                </div>
              </div>

              {/* Execution Safety Policy */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Execution & Approval Mode</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'diff-only', name: 'Safe Diff Approval', desc: 'Always asks before file modifications' },
                    { id: 'silent', name: 'Silent Auto-Run', desc: 'Runs fully autonomous in background' },
                    { id: 'dialog', name: 'Interactive Prompt', desc: 'Opens chat thread when trigger fires' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setExecutionMode(m.id as any)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        executionMode === m.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold'
                          : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                      }`}
                    >
                      <div className="text-[11px] font-semibold">{m.name}</div>
                      <div className="text-[9px] text-theme-muted mt-0.5">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Triggers & Filters */}
          {step === 3 && (
            <div className="space-y-4">
              <label className="text-xs font-semibold text-theme-primary block">
                When Should This Bot Wake Up and Run?
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'schedule', title: 'Recurring Schedule', icon: Clock, desc: 'Every 5m, 15m, 30m, 1h, or daily' },
                  { id: 'folder-watcher', title: 'Folder Watcher', icon: FolderGit2, desc: 'Triggers when a file is added/modified' },
                  { id: 'hotkey', title: 'Global Hotkey Only', icon: BotIcon, desc: 'Wakes up only when you invoke it' },
                  { id: 'clipboard', title: 'Clipboard Trigger', icon: Sparkles, desc: 'Triggers when specific text/links are copied' },
                ].map((trig) => {
                  const Icon = trig.icon;
                  return (
                    <div
                      key={trig.id}
                      onClick={() => setTrigger(trig.id as BotTrigger)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                        trigger === trig.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary shadow-sm'
                          : 'border-theme bg-theme-elevated hover:border-theme-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold flex items-center gap-1.5">
                          <Icon className="w-3 h-3 text-emerald-400" />
                          {trig.title}
                        </span>
                        {trigger === trig.id && <Check className="w-3 h-3 text-emerald-400" />}
                      </div>
                      <p className="text-[10px] text-theme-muted">{trig.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Trigger Customizer */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                <div>
                  <label className="text-xs font-semibold text-theme-primary block mb-1">
                    {trigger === 'schedule' ? 'Schedule Interval' : trigger === 'folder-watcher' ? 'Watch Directory Path' : 'Trigger Parameters'}
                  </label>
                  <input
                    type="text"
                    value={triggerDetail}
                    onChange={(e) => setTriggerDetail(e.target.value)}
                    placeholder="e.g. Every 30 mins, or C:/Users/Downloads"
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                {trigger === 'folder-watcher' && (
                  <div>
                    <label className="text-xs font-semibold text-theme-primary block mb-1">
                      Target File Extension Filter
                    </label>
                    <input
                      type="text"
                      value={fileFilter}
                      onChange={(e) => setFileFilter(e.target.value)}
                      placeholder="*.pdf, *.zip, *.csv (or *.* for all files)"
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: AI Brain & Reasoning */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-2">
                  Select AI Brain & Engine
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                  {[
                    { id: 'local-ollama', name: 'Local Ollama / Llama.cpp', badge: '100% Free & Private' },
                    { id: 'deepseek', name: 'DeepSeek (R1 Reasoning / V3)', badge: 'Deep Logic' },
                    { id: 'groq-lpu', name: 'Groq Cloud (Llama 3.3 70B)', badge: 'Ultra-Fast 300+ t/s' },
                    { id: 'anthropic-claude', name: 'Claude 3.5 Sonnet', badge: 'Best Coding & Diffs' },
                    { id: 'openai-gpt', name: 'OpenAI GPT-4o', badge: 'Multimodal Vision' },
                    { id: 'xai-grok', name: 'xAI Grok 2 / 3', badge: 'Live News & Edgy' },
                    { id: 'google-gemini', name: 'Google Gemini 2.0', badge: 'Huge 2M Context' },
                    { id: 'mistral-ai', name: 'Mistral AI (Large)', badge: 'Open Weights' },
                    { id: 'custom-endpoint', name: 'Custom Local Endpoint', badge: 'vLLM / LM Studio' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModel(m.id as ModelProvider)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        model === m.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary font-semibold shadow-sm'
                          : 'border-theme bg-theme-elevated text-theme-secondary hover:border-theme-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">{m.name}</span>
                      </div>
                      <span className="text-[9px] text-emerald-400 font-mono mt-0.5 block">
                        {m.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Reasoning & Temperature Controls */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="font-semibold text-theme-primary text-xs flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Deep Reasoning & Chain-of-Thought</span>
                    </h5>
                    <p className="text-[10px] text-theme-muted mt-0.5">
                      Forces the model to think step-by-step before finalizing background actions
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeepThinking(!deepThinking)}
                    className="text-emerald-400"
                  >
                    {deepThinking ? (
                      <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                    ) : (
                      <div className="w-4 h-4 rounded border border-theme" />
                    )}
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-theme-primary block mb-1.5">
                    Creativity & Temperature
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'precise', label: 'Deterministic (0.1)', desc: 'Coding & Files' },
                      { id: 'balanced', label: 'Balanced (0.7)', desc: 'General Tasks' },
                      { id: 'creative', label: 'Creative (1.0)', desc: 'Writing & Ideas' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCreativity(c.id as any)}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          creativity === c.id
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold'
                            : 'border-theme bg-theme-surface text-theme-muted hover:border-theme-hover'
                        }`}
                      >
                        <div className="text-[11px] font-semibold">{c.label}</div>
                        <div className="text-[9px]">{c.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Tools & Custom Prompt */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1.5">
                  Tool Permissions & Capabilities
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Web Search',
                    'Web Scraper',
                    'File Access',
                    'Safe Diff Sandbox',
                    'Screen Vision',
                    'Clipboard Watcher',
                    'Terminal/Shell (Sandboxed)',
                    'Notifications & Sound',
                    'Audio Voice Output',
                    'Memory Knowledge Base',
                  ].map((tool) => {
                    const isChecked = selectedTools.includes(tool);
                    return (
                      <div
                        key={tool}
                        onClick={() => toggleTool(tool)}
                        className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer text-[11px] transition-colors ${
                          isChecked
                            ? 'border-emerald-500/50 bg-emerald-500/10 text-theme-primary'
                            : 'border-theme bg-theme-elevated text-theme-muted hover:border-theme-hover'
                        }`}
                      >
                        <span>{tool}</span>
                        <div
                          className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                            isChecked
                              ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                              : 'border-theme'
                          }`}
                        >
                          {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1">
                  Custom System Prompt / Instructions
                </label>
                <textarea
                  rows={4}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs font-mono focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between px-5 py-3 bg-theme-elevated/80 border-t border-theme">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-theme-secondary hover:text-theme-primary hover:bg-theme-surface transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {t.back}
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors shadow-sm"
            >
              {t.nextStep}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
              {t.createAndDeploy}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
