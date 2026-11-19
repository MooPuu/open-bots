import React, { useState } from 'react';
import type { Bot, BotType, FaceStyle, ModelProvider, BotTrigger } from '../types';
import { GrokBotFace } from './GrokBotFace';
import { X, Sparkles, Check, ChevronRight, ChevronLeft, Bot as BotIcon, Clock, FolderGit2, Wrench } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CreateBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveBot: (bot: Bot) => void;
}

const COLOR_PRESETS = [
  { name: 'Cyber Emerald', hex: '#00FFA3' },
  { name: 'Neon Cyan', hex: '#00D8F6' },
  { name: 'Amber CRT', hex: '#FFB800' },
  { name: 'Spicy Pink', hex: '#FF3366' },
  { name: 'OLED Ice', hex: '#E2E8F0' },
  { name: 'Matrix Green', hex: '#39FF14' },
];

export const CreateBotModal: React.FC<CreateBotModalProps> = ({
  isOpen,
  onClose,
  onSaveBot,
}) => {
  const [step, setStep] = useState(1);

  // Form State
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const personality = 'Proactive, friendly, and efficient';
  const [faceStyle, setFaceStyle] = useState<FaceStyle>('grok-neon');
  const [accentColor, setAccentColor] = useState('#00FFA3');
  const [botType, setBotType] = useState<BotType>('single-task');
  const [trigger, setTrigger] = useState<BotTrigger>('schedule');
  const [triggerDetail, setTriggerDetail] = useState('Every 30 mins');
  const [model, setModel] = useState<ModelProvider>('local-ollama');
  const [selectedTools, setSelectedTools] = useState<string[]>([
    'Web Search',
    'File Access',
  ]);

  if (!isOpen) return null;

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const handleCreate = () => {
    const newBot: Bot = {
      id: `bot-${Date.now()}`,
      name: name.trim() || 'New Specialist',
      tagline: tagline.trim() || 'Custom Autonomous Bot',
      personality,
      type: botType,
      faceStyle,
      accentColor,
      trigger,
      triggerDetail,
      model,
      systemPrompt: `You are ${name || 'an Open Bot'}. You run autonomously to assist the user with ${tagline || 'specialized background tasks'}.`,
      tools: selectedTools,
      status: 'active',
      taskCount: 0,
    };

    confetti({
      particleCount: 80,
      spread: 80,
      origin: { y: 0.5 },
      colors: [accentColor, '#00D8F6', '#FFFFFF'],
    });

    onSaveBot(newBot);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <BotIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-neutral-100">
                Create a Custom Bot
              </h2>
              <p className="text-xs text-neutral-400">
                Step {step} of 4 • {step === 1 ? 'Appearance & Face' : step === 2 ? 'Bot Archetype' : step === 3 ? 'Triggers & Schedule' : 'Brain & Tools'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-100 rounded-xl hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wizard Steps Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* STEP 1: Appearance & Animated Face */}
          {step === 1 && (
            <div className="space-y-6">
              {/* Live Face Preview */}
              <div className="flex flex-col items-center justify-center p-6 bg-neutral-950 rounded-2xl border border-neutral-800/80">
                <GrokBotFace
                  state="idle"
                  style={faceStyle}
                  accentColor={accentColor}
                  size="lg"
                  interactive={true}
                />
                <span className="text-xs text-neutral-400 mt-3 font-mono">
                  Live Interactive Face Preview (Move mouse to gaze)
                </span>
              </div>

              {/* Face Style Selector */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Face Style & Expressions
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'grok-neon', label: 'Grok Cyber Neon' },
                      { id: 'cyber-amber', label: 'Retro Amber CRT' },
                      { id: 'oled-minimal', label: 'OLED Minimalist' },
                      { id: 'kawaii-bot', label: 'Kawaii Companion' },
                      { id: 'matrix-green', label: 'Matrix Terminal' },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setFaceStyle(s.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs text-left transition-all ${
                        faceStyle === s.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-white font-medium'
                          : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color Picker */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Cyber Accent Color
                </label>
                <div className="flex items-center gap-3">
                  {COLOR_PRESETS.map((col) => (
                    <button
                      key={col.hex}
                      type="button"
                      onClick={() => setAccentColor(col.hex)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        accentColor === col.hex ? 'scale-125 border-white shadow-lg' : 'border-transparent hover:scale-110'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      title={col.name}
                    />
                  ))}
                </div>
              </div>

              {/* Name & Tagline */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                    Bot Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Price Watcher, Code Reviewer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-100 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                    Purpose / Tagline
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Scrapes target URLs every 30m"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-100 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Bot Archetype */}
          {step === 2 && (
            <div className="space-y-4">
              <label className="text-xs font-semibold text-neutral-300 block">
                Choose How This Bot Operates
              </label>

              <div className="grid grid-cols-1 gap-3">
                {/* 1. General Bot */}
                <div
                  onClick={() => setBotType('general')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    botType === 'general'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      General Ambient Companion
                    </span>
                    {botType === 'general' && <Check className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-xs text-neutral-400">
                    Always available via hotkey (Alt+Space). Screen-aware, clipboard-aware, answers any prompt, and coordinates other bots.
                  </p>
                </div>

                {/* 2. Single-Task Bot */}
                <div
                  onClick={() => setBotType('single-task')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    botType === 'single-task'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-amber-400" />
                      Single-Task Specialist
                    </span>
                    {botType === 'single-task' && <Check className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-xs text-neutral-400">
                    Dedicated to one specific job (e.g. organizing Downloads, monitoring a stock price, renaming invoices, reviewing git commits).
                  </p>
                </div>

                {/* 3. Multi-Task Pipeline */}
                <div
                  onClick={() => setBotType('multi-task')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    botType === 'multi-task'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-cyan-400" />
                      Multi-Task Workflow Conductor
                    </span>
                    {botType === 'multi-task' && <Check className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-xs text-neutral-400">
                    Chains multiple automated steps in sequence (e.g. 1. Scrape articles -&gt; 2. Summarize key points -&gt; 3. Generate image -&gt; 4. Email/Save digest).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Triggers & Schedule */}
          {step === 3 && (
            <div className="space-y-5">
              <label className="text-xs font-semibold text-neutral-300 block">
                When Should This Bot Wake Up and Run?
              </label>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'schedule', title: 'Recurring Schedule', icon: Clock, desc: 'Every 15m, 1h, or daily at 8 AM' },
                  { id: 'folder-watcher', title: 'Folder Watcher', icon: FolderGit2, desc: 'Triggers when a file is added/changed' },
                  { id: 'hotkey', title: 'Global Hotkey Only', icon: BotIcon, desc: 'Wakes up only when you invoke it' },
                  { id: 'clipboard', title: 'Clipboard Trigger', icon: Sparkles, desc: 'Triggers when specific text/links are copied' },
                ].map((trig) => {
                  const Icon = trig.icon;
                  return (
                    <div
                      key={trig.id}
                      onClick={() => setTrigger(trig.id as BotTrigger)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        trigger === trig.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-emerald-400" />
                          {trig.title}
                        </span>
                        {trigger === trig.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <p className="text-[11px] text-neutral-400">{trig.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                  Trigger Details / Path
                </label>
                <input
                  type="text"
                  value={triggerDetail}
                  onChange={(e) => setTriggerDetail(e.target.value)}
                  placeholder="e.g. Every 30 mins, or C:/Users/Downloads"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-100 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Brain & Tools */}
          {step === 4 && (
            <div className="space-y-6">
              {/* Model Brain Selector */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Select AI Brain
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'local-ollama', name: 'Local Model (Ollama / Llama.cpp)', badge: '100% Free & Private' },
                    { id: 'openrouter-free', name: 'OpenRouter Free Tier', badge: 'Cloud Free' },
                    { id: 'xai-grok', name: 'xAI Grok 2 / 3', badge: 'Live News & Edgy' },
                    { id: 'anthropic-claude', name: 'Claude 3.5 Sonnet', badge: 'Best Coding' },
                    { id: 'openai-gpt', name: 'OpenAI GPT-4o', badge: 'Multimodal' },
                    { id: 'google-gemini', name: 'Google Gemini 2.0', badge: 'Huge Context' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModel(m.id as ModelProvider)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        model === m.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">{m.name}</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-mono mt-1 block">
                        {m.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tools Toggles */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Tool Permissions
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
                    'Notifications',
                  ].map((tool) => {
                    const isChecked = selectedTools.includes(tool);
                    return (
                      <div
                        key={tool}
                        onClick={() => toggleTool(tool)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer text-xs transition-colors ${
                          isChecked
                            ? 'border-emerald-500/50 bg-emerald-500/10 text-neutral-100'
                            : 'border-neutral-800 bg-neutral-950/40 text-neutral-400 hover:border-neutral-700'
                        }`}
                      >
                        <span>{tool}</span>
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            isChecked
                              ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                              : 'border-neutral-700'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-950/80 border-t border-neutral-800">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
            >
              Next Step
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
              Create & Deploy Bot
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
