import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Bot, BotType, FaceStyle, ModelProvider, BotTrigger, BotModelDesign } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import type { DownloadedLocalModel } from '../services/modelLibraryStore';
import { formatBytes } from '../services/modelLibraryStore';
import { BotFace } from './BotFace';
import { AppLogo } from './AppLogo';
import { TASK_PRESETS, PRESET_CATEGORIES, type TaskPreset } from '../data/taskPresets';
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
  ShieldCheck,
  Smile,
  RefreshCw,
  Search,
  Dices,
  Play,
  CheckCircle2,
  Cpu,
  HardDrive,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CreateBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveBot: (bot: Bot) => void;
  downloadedModels?: DownloadedLocalModel[];
  preselectedLocalModel?: DownloadedLocalModel | null;
  onOpenModelsLibrary?: () => void;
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
  { name: 'Crimson Laser', hex: '#EF4444' },
  { name: 'Deep Cobalt', hex: '#3B82F6' },
  { name: 'Mint Frost', hex: '#2DD4BF' },
  { name: 'Vapor Lilac', hex: '#C084FC' },
];

const VOICE_PRESETS = [
  { id: 'nova', name: 'Nova', desc: 'Calm, balanced & natural', previewFreq: 440 },
  { id: 'echo', name: 'Echo', desc: 'Deep, clear & authoritative', previewFreq: 220 },
  { id: 'alloy', name: 'Alloy', desc: 'Friendly digital butler', previewFreq: 330 },
  { id: 'synth', name: 'Cyber Synth', desc: 'Futuristic ambient robotic', previewFreq: 520 },
  { id: 'fable', name: 'Fable', desc: 'Energetic, witty & quick', previewFreq: 480 },
  { id: 'onyx', name: 'Onyx', desc: 'Deep cinematic baritone', previewFreq: 180 },
  { id: 'shimmer', name: 'Shimmer', desc: 'Warm, expressive & friendly', previewFreq: 500 },
  { id: 'cortex', name: 'Cortex', desc: 'Crisp analytical neural AI', previewFreq: 380 },
  { id: 'breeze', name: 'Breeze', desc: 'Soft, ambient & gentle guide', previewFreq: 392 },
  { id: 'valkyrie', name: 'Valkyrie', desc: 'Sharp, tactical co-pilot', previewFreq: 466 },
  { id: 'atlas', name: 'Atlas', desc: 'Grounded enterprise advisor', previewFreq: 240 },
  { id: 'pixel', name: 'Pixel', desc: 'Playful 8-bit retro companion', previewFreq: 620 },
];

const RANDOM_SUGGESTIONS = [
  { name: 'Git Sentinel', tagline: 'Watches repo diffs and catches security leaks', vibe: 'Strict Code & Security Auditor' },
  { name: 'Deal Hunter', tagline: 'Scrapes target URLs and alerts on price drops', vibe: 'Witty & Edgy' },
  { name: 'Daily Standup', tagline: 'Synthesizes morning calendar and pending git commits', vibe: 'Executive & Direct' },
  { name: 'Downloads Janitor', tagline: 'Categorizes incoming files and creates clean safe diffs', vibe: 'Quiet Ambient Watcher' },
  { name: 'Invoice Matcher', tagline: 'Extracts PO numbers and line items from PDF receipts', vibe: 'Executive & Direct' },
  { name: 'Thread Crafter', tagline: 'Turns technical articles into viral engagement threads', vibe: 'Creative Storyteller & Poet' },
  { name: 'Bug Triager', tagline: 'Parses CI/CD logs, finds errors, and prepares code patches', vibe: 'Stoic Tactical Analyst' },
  { name: 'ArXiv Radar', tagline: 'Scrapes latest AI research preprints and summarizes key math', vibe: 'Deep Academic & Technical' },
];

export const CreateBotModal: React.FC<CreateBotModalProps> = ({
  isOpen,
  onClose,
  onSaveBot,
  downloadedModels = [],
  preselectedLocalModel = null,
  onOpenModelsLibrary,
  language = 'en',
  smoothMode = true,
}) => {
  const t = TRANSLATIONS[language];
  const [step, setStep] = useState(1);

  // Presets Explorer Modal
  const [showPresetsModal, setShowPresetsModal] = useState(false);
  const [presetSearch, setPresetSearch] = useState('');
  const [presetCategory, setPresetCategory] = useState<string>('all');
  const [presetAppliedNotice, setPresetAppliedNotice] = useState<string | null>(null);

  // Step 1: Identity, Model Architecture & Voice
  const [modelDesign, setModelDesign] = useState<BotModelDesign>('model-1');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [faceStyle, setFaceStyle] = useState<FaceStyle>('cyber-neon');
  const [accentColor, setAccentColor] = useState('#00FFA3');
  const [voice, setVoice] = useState('nova');
  const [voiceSpeed, setVoiceSpeed] = useState('1.0x');
  const [voiceClarity, setVoiceClarity] = useState('Natural');
  const [personalityVibe, setPersonalityVibe] = useState('Helpful & Polite Butler');

  // Step 2: Archetype & Execution
  const [botType, setBotType] = useState<BotType>('single-task');
  const [executionMode, setExecutionMode] = useState<'silent' | 'dialog' | 'diff-only'>('diff-only');

  // Step 3: Triggers, Filters & Continuous Loop
  const [trigger, setTrigger] = useState<BotTrigger>('schedule');
  const [triggerDetail, setTriggerDetail] = useState('Every 30 mins');
  const [fileFilter, setFileFilter] = useState('*.pdf, *.zip, *.csv');
  const [isLoop, setIsLoop] = useState(false);
  const [loopIntervalSeconds, setLoopIntervalSeconds] = useState(30);
  const [maxLoopIterations, setMaxLoopIterations] = useState(0); // 0 = infinite
  const [loopCondition, setLoopCondition] = useState('Continuous loop until manual stop');

  // Step 4: AI Brain & Reasoning
  const [model, setModel] = useState<ModelProvider>('local-ollama');
  const [selectedLocalModelId, setSelectedLocalModelId] = useState<string | null>(null);
  const [creativity, setCreativity] = useState<'precise' | 'balanced' | 'creative'>('balanced');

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

  const audioCtxRef = useRef<AudioContext | null>(null);

  const resetWizard = () => {
    setStep(1);
    setShowPresetsModal(false);
    setPresetSearch('');
    setPresetCategory('all');
    setPresetAppliedNotice(null);
    setModelDesign('model-1');
    setName('');
    setTagline('');
    setFaceStyle('cyber-neon');
    setAccentColor('#00FFA3');
    setVoice('nova');
    setVoiceSpeed('1.0x');
    setVoiceClarity('Natural');
    setPersonalityVibe('Helpful & Polite Butler');
    setBotType('single-task');
    setExecutionMode('diff-only');
    setTrigger('schedule');
    setTriggerDetail('Every 30 mins');
    setFileFilter('*.pdf, *.zip, *.csv');
    setIsLoop(false);
    setLoopIntervalSeconds(30);
    setMaxLoopIterations(0);
    setLoopCondition('Continuous loop until manual stop');
    setModel(preselectedLocalModel ? 'local-hf' : 'local-ollama');
    setSelectedLocalModelId(preselectedLocalModel ? preselectedLocalModel.id : null);
    setCreativity('balanced');
    setSelectedTools(['Web Search', 'File Access', 'Safe Diff Sandbox', 'Screen Vision']);
    setSystemPrompt(
      'You are a dedicated specialist autonomous agent in Open Bots. Execute tasks reliably with zero data loss.'
    );
  };

  useEffect(() => {
    if (!preselectedLocalModel) return;
    const raf = requestAnimationFrame(() => {
      setModel('local-hf');
      setSelectedLocalModelId(preselectedLocalModel.id);
    });
    return () => cancelAnimationFrame(raf);
  }, [preselectedLocalModel]);

  const handleCloseModal = () => {
    resetWizard();
    onClose();
  };

  // Synthesize pleasant voice preview chime (reuses AudioContext singleton)
  const playVoiceChime = (freq: number) => {
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } catch {}
  };

  const handleRollRandom = () => {
    const pick = RANDOM_SUGGESTIONS[Math.floor(Math.random() * RANDOM_SUGGESTIONS.length)];
    setName(pick.name);
    setTagline(pick.tagline);
    setPersonalityVibe(pick.vibe);
  };

  const filteredPresets = useMemo(() => {
    return TASK_PRESETS.filter((p) => {
      const matchesCat = presetCategory === 'all' || p.category === presetCategory;
      const query = presetSearch.toLowerCase().trim();
      const matchesSearch = !query || 
        p.name.toLowerCase().includes(query) || 
        p.tagline.toLowerCase().includes(query) || 
        p.categoryLabel.toLowerCase().includes(query) ||
        p.tools.some(t => t.toLowerCase().includes(query));
      return matchesCat && matchesSearch;
    });
  }, [presetCategory, presetSearch]);

  const handleApplyPreset = (p: TaskPreset) => {
    setName(p.name);
    setTagline(p.tagline);
    setModelDesign(p.modelDesign);
    setFaceStyle(p.faceStyle);
    setAccentColor(p.accentColor);
    setVoice(p.voice);
    setPersonalityVibe(p.personalityVibe);
    setBotType(p.botType);
    setTrigger(p.trigger);
    setTriggerDetail(p.triggerDetail);
    if (p.isLoop) {
      setIsLoop(true);
      setLoopIntervalSeconds(p.loopIntervalSeconds || 30);
      setMaxLoopIterations(p.maxLoopIterations || 0);
      setLoopCondition(p.loopCondition || 'Continuous loop until manual stop');
    } else {
      setIsLoop(false);
    }
    setModel(p.model);
    setSystemPrompt(p.prompt);
    setSelectedTools(p.tools);
    setShowPresetsModal(false);

    setPresetAppliedNotice(`Applied preset: ${p.name}`);
    setTimeout(() => setPresetAppliedNotice(null), 3500);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.5 },
      colors: [p.accentColor, '#00D8F6'],
    });
  };

  if (!isOpen) return null;

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const handleCreate = () => {
    const isLoopActive = trigger === 'loop' || isLoop;
    const pickedLocal = selectedLocalModelId
      ? downloadedModels.find((dm) => dm.id === selectedLocalModelId)
      : undefined;

    const newBot: Bot = {
      id: `bot-${Date.now()}`,
      name: name.trim() || (pickedLocal ? `${pickedLocal.name.split(' ')[0]} Agent` : 'Custom Specialist'),
      tagline: tagline.trim() || (isLoopActive ? 'Recurring Continuous Loop Agent' : 'Custom Autonomous Bot'),
      personality: `${personalityVibe} • Voice: ${voice} (${voiceSpeed}, ${voiceClarity}) • ${creativity}`,
      type: botType,
      modelDesign,
      faceStyle,
      accentColor,
      trigger,
      triggerDetail: isLoopActive
        ? `Loop every ${loopIntervalSeconds}s`
        : trigger === 'folder-watcher'
        ? `${triggerDetail} (${fileFilter})`
        : triggerDetail,
      isLoop: isLoopActive,
      loopIntervalSeconds: isLoopActive ? loopIntervalSeconds : undefined,
      maxLoopIterations: isLoopActive ? maxLoopIterations : undefined,
      loopCondition: isLoopActive ? loopCondition : undefined,
      model: pickedLocal ? 'local-hf' : model,
      localModelId: pickedLocal?.id,
      localModelName: pickedLocal?.name,
      localModelPath: pickedLocal?.filePath,
      voice,
      voiceSpeed,
      voiceClarity,
      executionMode,
      creativity,
      fileFilter: trigger === 'folder-watcher' ? fileFilter : undefined,
      systemPrompt,
      tools: isLoopActive && !selectedTools.includes('Continuous Loop') ? [...selectedTools, 'Continuous Loop'] : selectedTools,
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
    resetWizard();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/75 backdrop-blur-lg animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl liquid-glass-surface rounded-3xl overflow-hidden flex flex-col max-h-[92vh] transition-colors duration-200">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-theme bg-theme-elevated/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <AppLogo size="sm" accentColor={accentColor} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm md:text-base font-semibold text-theme-primary">
                  {t.createCustomBot}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input text-emerald-400 font-mono border border-emerald-500/30">
                  Step {step}/5
                </span>
              </div>
              <p className="text-[11px] text-theme-muted">
                {step === 1 ? 'Identity, Appearance & Voice' : step === 2 ? 'Archetype & Execution Policy' : step === 3 ? 'Triggers & Loop Cycles' : step === 4 ? 'Brain & Reasoning' : 'Tools & System Instructions'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Reset Draft Button */}
            <button
              type="button"
              onClick={resetWizard}
              title="Reset wizard fields to defaults"
              className="w-8 h-8 liquid-glass-circle text-theme-muted hover:text-theme-primary cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* ⚡ Browse 50 Presets Button */}
            <button
              type="button"
              onClick={() => setShowPresetsModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-purple-500/20 border border-emerald-500/40 hover:border-emerald-400 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-all shadow-sm hover:scale-102 cursor-pointer"
              title="Browse 50 Popular Autonomous Agent Tasks & Jobs"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Presets (50 Tasks)</span>
            </button>

            <button
              type="button"
              onClick={handleCloseModal}
              className="w-8 h-8 liquid-glass-circle text-theme-muted hover:text-theme-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clickable 5-Step Progress Strip */}
        <div className="grid grid-cols-5 gap-1 px-5 py-2 border-b border-theme bg-theme-elevated/35">
          {[
            { num: 1, label: 'Identity' },
            { num: 2, label: 'Policy' },
            { num: 3, label: 'Triggers' },
            { num: 4, label: 'AI Brain' },
            { num: 5, label: 'Deploy' },
          ].map((s) => {
            const active = step === s.num;
            const completed = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                  active
                    ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                    : completed
                    ? 'bg-theme-surface border-theme text-theme-primary hover:border-emerald-500/30'
                    : 'bg-transparent border-transparent text-theme-muted hover:text-theme-primary hover:bg-theme-surface/50'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-mono ${
                    active
                      ? 'bg-emerald-500 text-neutral-950 font-bold'
                      : completed
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-theme-input text-theme-muted'
                  }`}
                >
                  {completed ? '✓' : s.num}
                </span>
                <span className="hidden sm:inline truncate">{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Preset Applied Flash Notice */}
        {presetAppliedNotice && (
          <div className="px-4 py-2 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between animate-in fade-in">
            <span className="font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {presetAppliedNotice}
            </span>
            <span className="text-[10px] text-emerald-300/80">Customize settings or click Next</span>
          </div>
        )}

        {/* Wizard Steps Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-theme-primary">
          
          {/* STEP 1: Identity & Voice Persona */}
          {step === 1 && (
            <div className="space-y-4">
              {/* Live Face Preview */}
              <div className="flex flex-col items-center justify-center p-3.5 bg-theme-elevated rounded-2xl border border-theme">
                <BotFace
                  state="idle"
                  modelDesign={modelDesign}
                  style={faceStyle}
                  accentColor={accentColor}
                  size="lg"
                  interactive={true}
                  smoothMode={smoothMode}
                />
                <span className="text-[10px] text-theme-muted mt-2 font-mono text-center">
                  Live Interactive Face Preview (Eyes track cursor, blinks naturally)
                </span>
              </div>

              {/* Bot SVG Vector Model Selection (5 Models) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
                    <BotIcon className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t.modelDesignSelect || 'Bot Face Architecture (Choose Design)'}</span>
                  </label>
                  <span className="text-[10px] text-theme-muted font-mono">
                    {modelDesign === 'model-1' ? '★ Official Default' : 'SVG Vector Model'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {([
                    { id: 'model-1' as BotModelDesign, name: 'Squircle Core', badge: 'Default', desc: 'Classic Ambient' },
                    { id: 'model-2' as BotModelDesign, name: 'Cyber Hexagon', badge: 'Tactical', desc: 'Sharp Chamfer' },
                    { id: 'model-3' as BotModelDesign, name: 'Iso-Cylinder', badge: '3D Wire', desc: 'Isometric Grid' },
                    { id: 'model-4' as BotModelDesign, name: 'Pebble Dome', badge: 'Organic', desc: 'Smooth Arch' },
                    { id: 'model-5' as BotModelDesign, name: 'Stadium Capsule', badge: 'Original', desc: 'Rounded Capsule' },
                  ]).map((m) => {
                    const isSelected = modelDesign === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setModelDesign(m.id)}
                        className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/10 shadow-sm ring-1 ring-emerald-500/30'
                            : 'border-theme bg-theme-surface hover:border-theme-hover hover:bg-theme-elevated'
                        }`}
                      >
                        <div className="w-10 h-10 flex items-center justify-center my-0.5">
                          <BotFace
                            state="idle"
                            modelDesign={m.id}
                            style={faceStyle}
                            accentColor={accentColor}
                            size="sm"
                            smoothMode={smoothMode}
                          />
                        </div>
                        <span className="text-xs font-semibold text-theme-primary truncate w-full mt-1">
                          {m.name}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-theme-input text-theme-muted font-mono mt-0.5">
                          {m.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color Palette (12 Vibrant Colors) */}
              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1.5">
                  Bot Accent & Cyber Illumination (12 Colors)
                </label>
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setAccentColor(c.hex)}
                      className={`h-7 rounded-xl flex items-center justify-center transition-transform hover:scale-110 border ${
                        accentColor === c.hex ? 'ring-2 ring-white border-transparent' : 'border-white/10'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    >
                      {accentColor === c.hex && <Check className="w-3.5 h-3.5 text-black" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Tagline + Roll Random Button */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-theme-primary">Bot Identity & Purpose</span>
                  <button
                    type="button"
                    onClick={handleRollRandom}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    <Dices className="w-3 h-3" />
                    <span>Roll Random Idea</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Price Watcher, Code Auditor"
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="e.g. Scrapes target URLs every 30m"
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Quick Inspiration Pills */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span className="text-[10px] text-theme-muted">Suggestions:</span>
                  {[
                    { label: 'Code Reviewer', sub: 'Inspects PR diffs & catches leaks' },
                    { label: 'Price Hound', sub: 'Scrapes e-commerce prices every 45s' },
                    { label: 'Daily Standup', sub: 'Chains calendar & git updates at 9 AM' },
                    { label: 'File Janitor', sub: 'Sorts Downloads with safe diffs' },
                    { label: 'Secret Shield', sub: 'Blocks exposed tokens in commits' },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => {
                        setName(s.label);
                        setTagline(s.sub);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-theme-elevated hover:bg-theme-input border border-theme text-[10px] text-theme-secondary hover:text-theme-primary transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Expanded Voice Persona Selector (12 Voices + Audio Preview & Nuance) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Voice Persona (12 High-Definition Voices)</span>
                  </label>
                  <span className="text-[10px] text-theme-muted">Click to preview chime</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {VOICE_PRESETS.map((v) => {
                    const isSelected = voice === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVoice(v.id);
                          playVoiceChime(v.previewFreq);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all relative group ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold shadow-sm'
                            : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover hover:bg-theme-elevated'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs">{v.name}</span>
                          <Play className={`w-2.5 h-2.5 opacity-60 group-hover:opacity-100 ${isSelected ? 'text-emerald-400' : 'text-theme-muted'}`} />
                        </div>
                        <div className="text-[9px] text-theme-muted truncate mt-0.5">{v.desc}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Voice Speed & Clarity Nuance Controls */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-theme-input border border-theme">
                    <span className="text-[10px] text-theme-muted">Speaking Speed:</span>
                    <div className="flex items-center gap-1">
                      {['0.85x', '1.0x', '1.15x', '1.3x'].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setVoiceSpeed(spd)}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-mono transition-colors ${
                            voiceSpeed === spd ? 'bg-emerald-500 text-black font-bold' : 'text-theme-muted hover:text-theme-primary'
                          }`}
                        >
                          {spd}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-xl bg-theme-input border border-theme">
                    <span className="text-[10px] text-theme-muted">Clarity Mode:</span>
                    <div className="flex items-center gap-1">
                      {['Natural', 'High-Clarity', 'Studio'].map((clr) => (
                        <button
                          key={clr}
                          type="button"
                          onClick={() => setVoiceClarity(clr)}
                          className={`px-1.5 py-0.5 rounded text-[9px] transition-colors ${
                            voiceClarity === clr ? 'bg-cyan-500 text-black font-bold' : 'text-theme-muted hover:text-theme-primary'
                          }`}
                        >
                          {clr}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personality Vibe & Style (Expanded to 16 Tones & 10 Aesthetics) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5 mb-1.5">
                    <Smile className="w-3.5 h-3.5 text-amber-400" />
                    <span>Personality Tone (16 Tones)</span>
                  </label>
                  <select
                    value={personalityVibe}
                    onChange={(e) => setPersonalityVibe(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Helpful & Polite Butler">Helpful & Polite Butler</option>
                    <option value="Witty & Edgy">Witty & Edgy</option>
                    <option value="Executive & Direct">Executive & Direct</option>
                    <option value="Deep Academic & Technical">Deep Academic & Technical</option>
                    <option value="Playful & Humorous">Playful & Humorous</option>
                    <option value="Sarcastic Cyberpunk Hacker">Sarcastic Cyberpunk Hacker</option>
                    <option value="Warm Empathetic Companion">Warm Empathetic Companion</option>
                    <option value="Stoic Tactical Analyst">Stoic Tactical Analyst</option>
                    <option value="Creative Storyteller & Poet">Creative Storyteller & Poet</option>
                    <option value="Socratic Tutor & Mentor">Socratic Tutor & Mentor</option>
                    <option value="Strict Code & Security Auditor">Strict Code & Security Auditor</option>
                    <option value="Minimalist Zen Guide">Minimalist Zen Guide</option>
                    <option value="High-Energy Hype Coach">High-Energy Hype Coach</option>
                    <option value="Legal & Compliance Inspector">Legal & Compliance Inspector</option>
                    <option value="Investigative Journalist">Investigative Journalist</option>
                    <option value="Quiet Ambient Watcher">Quiet Ambient Watcher</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Face Visual Aesthetic (10 Styles)</span>
                  </label>
                  <select
                    value={faceStyle}
                    onChange={(e) => setFaceStyle(e.target.value as FaceStyle)}
                    className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value="cyber-neon">Cyber Neon</option>
                    <option value="oled-minimal">Clean Minimalist OLED</option>
                    <option value="cyber-amber">Retro Amber Terminal</option>
                    <option value="matrix-green">Matrix Digital Rain</option>
                    <option value="ultraviolet">Cyberpunk Ultraviolet</option>
                    <option value="solar-gold">Solar Flare Gold</option>
                    <option value="synthwave">Glitch Synthwave</option>
                    <option value="matte-carbon">Stealth Matte Carbon</option>
                    <option value="deep-aqua">Bioluminescent Deep Aqua</option>
                    <option value="frost-ice">Frostbite Ice Blue</option>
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
                  { id: 'loop', title: t.continuousLoop || 'Autonomous Loop', icon: RefreshCw, desc: t.continuousLoopDesc || 'Repeats continuously in loop cycles' },
                  { id: 'folder-watcher', title: 'Folder Watcher', icon: FolderGit2, desc: 'Triggers when a file is added/modified' },
                  { id: 'hotkey', title: 'Global Hotkey Only', icon: BotIcon, desc: 'Wakes up only when you invoke it' },
                  { id: 'clipboard', title: 'Clipboard Trigger', icon: Sparkles, desc: 'Triggers when specific text/links are copied' },
                ].map((trig) => {
                  const Icon = trig.icon;
                  const isTrigSelected = trigger === trig.id;
                  return (
                    <div
                      key={trig.id}
                      onClick={() => {
                        setTrigger(trig.id as BotTrigger);
                        setIsLoop(trig.id === 'loop');
                        if (trig.id === 'hotkey') setTriggerDetail('Alt + Shift + B');
                        else if (trig.id === 'folder-watcher') setTriggerDetail('C:/Users/Downloads');
                        else if (trig.id === 'clipboard') setTriggerDetail('https://*');
                        else if (trig.id === 'schedule') setTriggerDetail('Every 30 mins');
                      }}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                        isTrigSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary shadow-sm'
                          : 'border-theme bg-theme-elevated hover:border-theme-hover'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-semibold">{trig.title}</span>
                      </div>
                      <p className="text-[10px] text-theme-muted">{trig.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Trigger Fine-tuning Details */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-theme-primary">
                    Trigger Configuration
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    {trigger}
                  </span>
                </div>

                {trigger === 'schedule' && (
                  <div>
                    <label className="text-[11px] text-theme-muted block mb-1">
                      Interval / Schedule Expression
                    </label>
                    <input
                      type="text"
                      value={triggerDetail}
                      onChange={(e) => setTriggerDetail(e.target.value)}
                      placeholder="e.g. Every 15 mins, Daily at 09:00"
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}

                {/* Autonomous Continuous Loop Configuration */}
                {(trigger === 'loop' || isLoop) && (
                  <div className="space-y-3 p-3 rounded-xl bg-theme-input border border-theme">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Loop Cycle Timing & Safety Controls</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                        Active
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-theme-muted block mb-1">
                          Cycle Interval (Seconds): {loopIntervalSeconds}s
                        </label>
                        <input
                          type="range"
                          min="5"
                          max="300"
                          step="5"
                          value={loopIntervalSeconds}
                          onChange={(e) => setLoopIntervalSeconds(Number(e.target.value))}
                          className="w-full accent-emerald-500 cursor-pointer"
                        />
                        <div className="flex justify-between text-[9px] text-theme-muted font-mono mt-0.5">
                          <span>5s</span>
                          <span>30s</span>
                          <span>60s</span>
                          <span>300s</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-theme-muted block mb-1">
                          Max Cycles (0 = Infinite): {maxLoopIterations === 0 ? 'Infinite Loop' : `${maxLoopIterations} cycles`}
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="1000"
                          value={maxLoopIterations}
                          onChange={(e) => setMaxLoopIterations(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-theme-surface border border-theme text-xs text-theme-primary focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-theme-muted block mb-1">
                        Breakout Condition (Optional rule to exit loop)
                      </label>
                      <input
                        type="text"
                        value={loopCondition}
                        onChange={(e) => setLoopCondition(e.target.value)}
                        placeholder="e.g. Exit loop when price < $200 or error rate > 5%"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-theme-surface border border-theme text-xs text-theme-primary focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {trigger === 'folder-watcher' && (
                  <div className="space-y-2">
                    <div>
                      <label className="text-[11px] text-theme-muted block mb-1">
                        Folder to Monitor
                      </label>
                      <input
                        type="text"
                        value={triggerDetail}
                        onChange={(e) => setTriggerDetail(e.target.value)}
                        placeholder="e.g. C:/Users/Downloads or ~/Documents/Invoices"
                        className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-theme-muted block mb-1">
                        File Match Filter
                      </label>
                      <input
                        type="text"
                        value={fileFilter}
                        onChange={(e) => setFileFilter(e.target.value)}
                        placeholder="*.pdf, *.zip, *.csv"
                        className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {trigger === 'clipboard' && (
                  <div>
                    <label className="text-[11px] text-theme-muted block mb-1">
                      Clipboard Text Filter / Regex
                    </label>
                    <input
                      type="text"
                      value={triggerDetail}
                      onChange={(e) => setTriggerDetail(e.target.value)}
                      placeholder="e.g. https://github.com/* or amazon.com/dp/*"
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}

                {trigger === 'hotkey' && (
                  <div>
                    <label className="text-[11px] text-theme-muted block mb-1">
                      Global Wakeup Hotkey Binding
                    </label>
                    <input
                      type="text"
                      value={triggerDetail}
                      onChange={(e) => setTriggerDetail(e.target.value)}
                      placeholder="e.g. Alt + Shift + B"
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: AI Brain & Reasoning */}
          {step === 4 && (
            <div className="space-y-4">
              {/* Downloaded HuggingFace Local Rig Models */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>Downloaded Local Models on Your Rig ({downloadedModels.length})</span>
                  </label>
                  {onOpenModelsLibrary && (
                    <button
                      type="button"
                      onClick={() => {
                        handleCloseModal();
                        onOpenModelsLibrary();
                      }}
                      className="text-[11px] text-cyan-400 hover:underline font-medium cursor-pointer"
                    >
                      Open AI Models Library →
                    </button>
                  )}
                </div>

                {downloadedModels.length === 0 ? (
                  <p className="text-[11px] text-theme-muted">
                    No HuggingFace models downloaded yet. Pull Qwen (1B/2B/4B/9B), Gemma, Spark, or Inkling from the AI Models Library to assign them directly to your custom bots!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                    {downloadedModels.map((dm) => {
                      const picked = model === 'local-hf' && selectedLocalModelId === dm.id;
                      return (
                        <button
                          key={dm.id}
                          type="button"
                          onClick={() => {
                            setModel('local-hf');
                            setSelectedLocalModelId(dm.id);
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            picked
                              ? 'border-emerald-500 bg-emerald-500/15 text-theme-primary font-semibold'
                              : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                          }`}
                        >
                          <div className="text-xs font-semibold truncate">{dm.name}</div>
                          <div className="text-[9px] font-mono text-emerald-400 mt-0.5 truncate">
                            Local Rig • {dm.quantization} • {formatBytes(dm.sizeBytes)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1">
                  Select AI Reasoning Engine (Local & Cloud Providers)
                </label>
                <p className="text-[11px] text-theme-muted mb-2">
                  Choose local zero-cost runtimes or frontier cloud APIs.
                </p>

                <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                  {[
                    { id: 'local-ollama', name: 'Local Ollama / Llama.cpp', badge: '100% Free & Private' },
                    { id: 'deepseek', name: 'DeepSeek (R1 Reasoning / V3)', badge: 'Deep Logic' },
                    { id: 'groq-lpu', name: 'Groq Cloud (Llama 3.3 70B)', badge: 'Ultra-Fast 300+ t/s' },
                    { id: 'anthropic-claude', name: 'Claude 3.7 Sonnet', badge: 'Best Coding & Diffs' },
                    { id: 'openai-gpt', name: 'OpenAI GPT-4o', badge: 'Multimodal Vision' },
                    { id: 'xai-direct', name: 'xAI Grok 3 Direct', badge: 'Live News & Direct' },
                    { id: 'google-gemini', name: 'Google Gemini 2.5 Pro', badge: 'Huge 2M Context' },
                    { id: 'openrouter', name: 'OpenRouter Gateway', badge: '250+ Models' },
                    { id: 'mistral-ai', name: 'Mistral AI (Large)', badge: 'Open Weights' },
                    { id: 'perplexity', name: 'Perplexity Sonar', badge: 'Live Citations' },
                    { id: 'custom-endpoint', name: 'Custom Local Endpoint', badge: 'vLLM / LM Studio' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModel(m.id as ModelProvider);
                        setSelectedLocalModelId(null);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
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

              {/* Reasoning Temperature */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <label className="text-xs font-semibold text-theme-primary block">
                  Reasoning Precision vs Creativity
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'precise', label: 'Strict & Deterministic', desc: 'Zero hallucinations, exact code' },
                    { id: 'balanced', label: 'Balanced Default', desc: 'Standard conversational reasoning' },
                    { id: 'creative', label: 'Creative & Divergent', desc: 'Brainstorming & storytelling' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCreativity(c.id as any)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        creativity === c.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold'
                          : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                      }`}
                    >
                      <div className="text-[11px] font-semibold">{c.label}</div>
                      <div className="text-[9px] text-theme-muted mt-0.5">{c.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Tools & System Instructions */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1">
                  Active Capabilities & Autonomous Tools
                </label>
                <p className="text-[11px] text-theme-muted mb-2">
                  Grant specific superpowers to this bot.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'File Access', desc: 'Can read, analyze and stage local file updates' },
                    { name: 'Safe Diff Sandbox', desc: 'Generates human-in-the-loop preview diffs' },
                    { name: 'Screen Vision', desc: 'Snaps active window or screen to parse visual context' },
                    { name: 'Web Search', desc: 'Live web scraping, DuckDuckGo & Google search' },
                    { name: 'Clipboard Watcher', desc: 'Monitors and formats clipboard copies' },
                    { name: 'Voice Studio (TTS)', desc: 'Reads answers aloud using selected voice' },
                    { name: 'Continuous Loop', desc: 'Runs autonomous cycles in non-blocking loop' },
                    { name: 'Secret Scanner', desc: 'Pre-commit filter for private keys & credentials' },
                  ].map((tool) => {
                    const isSelected = selectedTools.includes(tool.name);
                    return (
                      <div
                        key={tool.name}
                        onClick={() => toggleTool(tool.name)}
                        className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/10 text-theme-primary font-semibold'
                            : 'border-theme bg-theme-elevated text-theme-secondary hover:border-theme-hover'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs">{tool.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <p className="text-[10px] text-theme-muted">{tool.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-theme-primary block mb-1">
                  System Prompt & Operational Directive
                </label>
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
                  placeholder="You are an autonomous bot dedicated to..."
                />
              </div>

              {/* Pre-Deploy Blueprint Summary Card */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-emerald-500/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BotFace
                    state="idle"
                    modelDesign={modelDesign}
                    style={faceStyle}
                    accentColor={accentColor}
                    size="sm"
                    smoothMode={smoothMode}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-theme-primary truncate">
                      {name.trim() || 'Custom Specialist'} • {botType}
                    </div>
                    <div className="text-[10px] font-mono text-theme-muted truncate">
                      {executionMode} • {trigger} • {selectedTools.length} tools • {voice} ({voiceClarity})
                    </div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 font-mono border border-emerald-500/30 flex items-center gap-1 shrink-0">
                  <Cpu className="w-3 h-3" />
                  <span>
                    {selectedLocalModelId
                      ? downloadedModels.find((d) => d.id === selectedLocalModelId)?.name || 'local-hf'
                      : model}
                  </span>
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Wizard Footer Controls */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-theme bg-theme-elevated/70">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-theme-surface hover:bg-theme-elevated border border-theme text-xs font-medium text-theme-secondary hover:text-theme-primary transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowPresetsModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>50 Presets</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold shadow-sm transition-all hover:scale-102"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreate}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold shadow-sm transition-all hover:scale-102"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Deploy Bot</span>
              </button>
            )}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* PRESETS EXPLORER MODAL (50 Popular Tasks & Jobs)     */}
        {/* ---------------------------------------------------- */}
        {showPresetsModal && (
          <div className="absolute inset-0 z-50 bg-theme-surface/98 backdrop-blur-xl flex flex-col p-4 md:p-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-theme">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm md:text-base font-bold text-theme-primary">
                    Autonomous Task & Job Presets Library (50 Presets)
                  </h3>
                  <p className="text-[11px] text-theme-muted">
                    Curated popular workflows across Engineering, Web Intelligence, Docs, Finance & OS.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPresetsModal(false)}
                className="p-1.5 rounded-xl text-theme-muted hover:text-theme-primary hover:bg-theme-elevated transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Bar & Category Filters */}
            <div className="py-3 space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
                <input
                  type="text"
                  value={presetSearch}
                  onChange={(e) => setPresetSearch(e.target.value)}
                  placeholder="Search 50 autonomous tasks & jobs (e.g. PR review, scrape price, invoice, docker, standup)..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {PRESET_CATEGORIES.map((cat) => {
                  const isCatSelected = presetCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setPresetCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-medium whitespace-nowrap transition-all border ${
                        isCatSelected
                          ? 'bg-emerald-500 text-black border-emerald-400 font-semibold shadow-sm'
                          : 'bg-theme-elevated text-theme-secondary hover:text-theme-primary border-theme hover:border-theme-hover'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`ml-1 text-[9px] px-1.5 py-0.2 rounded-full ${isCatSelected ? 'bg-black/20 text-black' : 'bg-theme-input text-theme-muted'}`}>
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Presets Grid */}
            <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredPresets.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-2xl bg-theme-elevated border border-theme hover:border-emerald-500/50 hover:bg-theme-input transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-theme-surface border border-theme flex items-center justify-center shrink-0">
                          <BotFace
                            state="idle"
                            modelDesign={p.modelDesign}
                            style={p.faceStyle}
                            accentColor={p.accentColor}
                            size="sm"
                            smoothMode={false}
                          />
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-theme-primary leading-tight">
                            {p.name}
                          </h4>
                          <span className="text-[9px] text-theme-muted font-mono">
                            {p.categoryLabel}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyPreset(p)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-semibold transition-transform hover:scale-105 shrink-0"
                      >
                        Use Preset
                      </button>
                    </div>

                    <p className="text-[11px] text-theme-muted line-clamp-2 leading-relaxed">
                      {p.tagline}
                    </p>
                  </div>

                  {/* Metadata Chips */}
                  <div className="pt-2 mt-2 border-t border-theme/60 flex items-center justify-between text-[9px] text-theme-muted font-mono">
                    <span className="truncate max-w-[150px] text-emerald-400">
                      ⚡ {p.triggerDetail}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-theme-surface border border-theme text-theme-secondary">
                      {p.model}
                    </span>
                  </div>
                </div>
              ))}

              {filteredPresets.length === 0 && (
                <div className="col-span-2 py-12 text-center text-theme-muted">
                  <p className="text-xs">No preset matching "{presetSearch}" in this category.</p>
                </div>
              )}
            </div>

            {/* Presets Footer Note */}
            <div className="pt-3 border-t border-theme flex items-center justify-between text-[11px] text-theme-muted">
              <span>Showing {filteredPresets.length} of {TASK_PRESETS.length} presets</span>
              <span>1-Click auto fills identity, model, trigger & system prompt</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
