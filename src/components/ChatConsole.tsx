import React, { useState, useRef, useEffect } from 'react';
import type { Bot, ChatMessage, BotFaceState, BackgroundTask, ModelProvider } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { formatBytes, type DownloadedLocalModel } from '../services/modelLibraryStore';
import { BotFace } from './BotFace';
import {
  Send,
  Mic,
  Camera,
  Cpu,
  ShieldAlert,
  ChevronDown,
  Check,
  Search,
  X,
  Copy,
  RotateCcw,
  Volume2,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  Wrench,
  Repeat,
  Play,
  ShieldCheck,
  ClipboardPaste,
  Trash2,
  Terminal,
} from 'lucide-react';

interface ChatConsoleProps {
  bot: Bot;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onUpdateBotModel?: (model: ModelProvider, localModel?: DownloadedLocalModel) => void;
  downloadedModels?: DownloadedLocalModel[];
  onOpenModelsLibrary?: () => void;
  onClearThread?: () => void;
  onTriggerBotRun?: () => void;
  onSpawnLoop?: () => void;
  faceState: BotFaceState;
  onTriggerScreenSnap: () => void;
  onToggleVoice: () => void;
  isVoiceActive: boolean;
  onOpenDiffModal: (task: BackgroundTask) => void;
  pendingTask?: BackgroundTask;
  language?: Language;
  smoothMode?: boolean;
  privacyShieldEnabled?: boolean;
  showTimestamps?: boolean;
}

const AVAILABLE_MODELS: { id: ModelProvider; label: string; desc: string }[] = [
  { id: 'anthropic-claude', label: 'Claude 3.7 Sonnet', desc: 'Anthropic Cloud' },
  { id: 'openai-gpt', label: 'GPT-4o Omnimodal', desc: 'OpenAI Cloud' },
  { id: 'google-gemini', label: 'Gemini 2.5 Flash / Pro', desc: 'Google Cloud' },
  { id: 'xai-direct', label: 'Grok 3 / 3-Mini', desc: 'xAI Direct' },
  { id: 'deepseek', label: 'DeepSeek-V3 Direct', desc: 'DeepSeek API' },
  { id: 'local-ollama', label: 'Local Llama 3.3 (0 Cloud)', desc: '100% Offline' },
];

export const ChatConsole: React.FC<ChatConsoleProps> = ({
  bot,
  messages,
  onSendMessage,
  onUpdateBotModel,
  downloadedModels = [],
  onOpenModelsLibrary,
  onClearThread,
  onTriggerBotRun,
  onSpawnLoop,
  faceState,
  onTriggerScreenSnap,
  onToggleVoice,
  isVoiceActive,
  onOpenDiffModal,
  pendingTask,
  language = 'en',
  smoothMode = true,
  privacyShieldEnabled = true,
  showTimestamps = true,
}) => {
  const t = TRANSLATIONS[language];
  const isAr = language === 'ar';

  const [inputText, setInputText] = useState('');
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [showInspector, setShowInspector] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [threadSearch, setThreadSearch] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const modelDropdownRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target as Node)) {
        setIsModelDropdownOpen(false);
      }
    };
    if (isModelDropdownOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isModelDropdownOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, faceState]);

  const dispatchPrompt = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    if (trimmed === '/clear' && onClearThread) {
      onClearThread();
      setInputText('');
      return;
    }
    if (trimmed === '/snap') {
      onTriggerScreenSnap();
      setInputText('');
      return;
    }
    if (trimmed === '/loop' && onSpawnLoop) {
      onSpawnLoop();
      setInputText('');
      return;
    }

    onSendMessage(trimmed);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatchPrompt(inputText);
  };

  const handleCopyMessage = (msgId: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 1800);
  };

  const handleSpeakMessage = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = isAr ? 'ar-SA' : 'en-US';
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setInputText((prev) => (prev ? `${prev}\n${clip}` : `Analyze clipboard: ${clip}`));
      } else {
        setInputText((prev) => (prev ? prev : 'Summarize my recent clipboard data and extract key items.'));
      }
    } catch {
      setInputText((prev) => (prev ? prev : 'Summarize my recent clipboard data and extract key items.'));
    }
    textareaRef.current?.focus();
  };

  const q = threadSearch.trim().toLowerCase();
  const visibleMessages = q
    ? messages.filter((m) => m.text.toLowerCase().includes(q))
    : messages;

  const liveStatusLabel = isVoiceActive
    ? isAr
      ? 'يستمع الآن...'
      : 'Listening...'
    : faceState === 'thinking'
    ? isAr
      ? 'يفكر ويحلل...'
      : 'Thinking...'
    : faceState === 'speaking'
    ? isAr
      ? 'يتحدث...'
      : 'Responding...'
    : isAr
    ? 'متصل وجاهز'
    : 'Ambient Ready';

  return (
    <div className="flex flex-col h-full bg-transparent transition-colors duration-200 overflow-hidden">
      {/* Studio Top Bar */}
      <div className="flex items-center justify-between gap-3 px-4 md:px-5 py-3 border-b border-theme bg-theme-elevated/45 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-1 rounded-2xl liquid-glass-surface shrink-0">
            <BotFace
              state={isVoiceActive ? 'speaking' : faceState}
              modelDesign={bot.modelDesign || 'model-1'}
              style={bot.faceStyle}
              accentColor={bot.accentColor}
              size="sm"
              smoothMode={smoothMode}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-theme-primary truncate">{bot.name}</h3>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-theme-input text-theme-muted border border-theme font-mono">
                {bot.type}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                  faceState === 'thinking'
                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                    : isVoiceActive
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    faceState === 'thinking'
                      ? 'bg-cyan-400 animate-ping'
                      : isVoiceActive
                      ? 'bg-rose-400 animate-ping'
                      : 'bg-emerald-400'
                  }`}
                />
                {liveStatusLabel}
              </span>
            </div>
            <p className="text-[11px] text-theme-muted truncate max-w-md">{bot.tagline}</p>
          </div>
        </div>

        {/* Right Header Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Search Thread Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((prev) => !prev);
              setThreadSearch('');
            }}
            title={isAr ? 'بحث في المحادثة' : 'Search messages in thread'}
            className={`w-8 h-8 liquid-glass-circle cursor-pointer ${
              isSearchOpen
                ? 'liquid-glass-active-pill text-emerald-400'
                : 'text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* Interactive Model Selector Pill */}
          <div ref={modelDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsModelDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 liquid-glass-pill text-[11px] font-mono text-theme-secondary hover:text-theme-primary focus:outline-none cursor-pointer"
              title="Click to switch reasoning model or use a downloaded HuggingFace model"
            >
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline truncate max-w-[160px]">
                {bot.model === 'local-hf' && bot.localModelName ? bot.localModelName : bot.model}
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${
                  isModelDropdownOpen ? 'rotate-180 text-emerald-400' : 'text-theme-muted'
                }`}
              />
            </button>

            {isModelDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 p-2 liquid-glass-surface rounded-3xl z-50 animate-in fade-in zoom-in-95 duration-100 max-h-96 overflow-y-auto">
                {downloadedModels.length > 0 && (
                  <>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 px-2.5 py-1.5 border-b border-theme/60 mb-1 flex items-center justify-between">
                      <span>Downloaded Rig Models (HF)</span>
                      <span>{downloadedModels.length}</span>
                    </div>
                    <div className="space-y-0.5 mb-2">
                      {downloadedModels.map((dm) => {
                        const isSel = bot.model === 'local-hf' && bot.localModelId === dm.id;
                        return (
                          <button
                            key={dm.id}
                            type="button"
                            onClick={() => {
                              onUpdateBotModel?.('local-hf', dm);
                              setIsModelDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                              isSel
                                ? 'bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30'
                                : 'text-theme-secondary hover:bg-theme-elevated hover:text-theme-primary'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-[11px] truncate">{dm.name}</div>
                              <div className="text-[9px] text-theme-muted font-mono">
                                {dm.quantization} • {formatBytes(dm.sizeBytes)} • Local Rig
                              </div>
                            </div>
                            {isSel && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted px-2.5 py-1.5 border-b border-theme/60 mb-1 flex items-center justify-between">
                  <span>Reasoning Brain Engine</span>
                  {onOpenModelsLibrary && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsModelDropdownOpen(false);
                        onOpenModelsLibrary();
                      }}
                      className="text-cyan-400 hover:underline normal-case cursor-pointer"
                    >
                      + Get Models
                    </button>
                  )}
                </div>
                <div className="space-y-0.5">
                  {AVAILABLE_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onUpdateBotModel?.(m.id);
                        setIsModelDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        bot.model === m.id
                          ? 'bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30'
                          : 'text-theme-secondary hover:bg-theme-elevated hover:text-theme-primary'
                      }`}
                    >
                      <div>
                        <div className="font-mono text-[11px]">{m.id}</div>
                        <div className="text-[9px] text-theme-muted">
                          {m.label} • {m.desc}
                        </div>
                      </div>
                      {bot.model === m.id && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reset Thread Button */}
          {onClearThread && (
            <button
              type="button"
              onClick={onClearThread}
              title={isAr ? 'بدء محادثة نظيفة' : 'Reset conversation thread'}
              className="w-8 h-8 liquid-glass-circle text-theme-secondary hover:text-rose-400 cursor-pointer hidden sm:inline-flex"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Toggle Companion Inspector Drawer */}
          <button
            type="button"
            onClick={() => setShowInspector((prev) => !prev)}
            title={isAr ? 'إظهار/إخفاء لوحة تفاصيل البوت' : 'Toggle Companion Inspector Panel'}
            className={`hidden lg:inline-flex w-8 h-8 liquid-glass-circle cursor-pointer ${
              showInspector
                ? 'liquid-glass-active-pill text-emerald-400'
                : 'text-theme-secondary hover:text-theme-primary'
            }`}
          >
            {showInspector ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Inline Search Filter Bar */}
      {isSearchOpen && (
        <div className="px-5 py-2 border-b border-theme bg-theme-elevated/40 flex items-center gap-2 animate-in fade-in duration-150 shrink-0">
          <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={threadSearch}
            onChange={(e) => setThreadSearch(e.target.value)}
            placeholder={isAr ? 'فلترة رسائل المحادثة الحالية...' : 'Filter messages in this conversation...'}
            className="flex-1 bg-transparent text-xs text-theme-primary placeholder:text-theme-muted focus:outline-none"
            autoFocus
          />
          {threadSearch && (
            <span className="text-[10px] font-mono text-emerald-400">{visibleMessages.length} hits</span>
          )}
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              setThreadSearch('');
            }}
            className="text-theme-muted hover:text-theme-primary cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Split Studio Body: Chat Thread + Optional Companion Inspector */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left / Center Chat Column */}
        <div className="flex-1 flex flex-col min-w-0 h-full">
          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {/* Quick-Launch Action Cards Banner at Top */}
            {!q && messages.length <= 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pb-2">
                <button
                  type="button"
                  onClick={() => onSendMessage('Analyze my current screen')}
                  className="p-3.5 rounded-3xl liquid-glass-surface hover:border-emerald-500/45 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Camera className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[9px] font-mono text-theme-muted group-hover:text-emerald-400">Vision</span>
                  </div>
                  <div className="text-xs font-semibold text-theme-primary">
                    {isAr ? 'تحليل الشاشة الحالية' : 'Analyze my current screen'}
                  </div>
                  <div className="text-[10px] text-theme-muted mt-0.5">
                    {isAr ? 'فحص النوافذ والأكواد الظاهرة' : 'Inspect active window & extract insights'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    pendingTask
                      ? onOpenDiffModal(pendingTask)
                      : onSendMessage('Check background tasks and pending diff approvals')
                  }
                  className="p-3.5 rounded-3xl liquid-glass-surface hover:border-amber-500/45 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[9px] font-mono text-amber-400">
                      {pendingTask ? '1 Pending' : 'Sandbox'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-theme-primary">
                    {isAr ? 'فحص المهام والموافقات' : 'Audit pending file diffs'}
                  </div>
                  <div className="text-[10px] text-theme-muted mt-0.5">
                    {isAr ? 'مراجعة التعديلات الآمنة قبل التنفيذ' : 'Review staged changes with zero data loss'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSpawnLoop
                      ? onSpawnLoop()
                      : onSendMessage('Start an autonomous monitoring loop for my workspace')
                  }
                  className="p-3.5 rounded-3xl liquid-glass-surface hover:border-cyan-500/45 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Repeat className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[9px] font-mono text-theme-muted group-hover:text-cyan-400">Loop</span>
                  </div>
                  <div className="text-xs font-semibold text-theme-primary">
                    {isAr ? 'إطلاق حلقة مراقبة ذاتية' : 'Spawn autonomous loop'}
                  </div>
                  <div className="text-[10px] text-theme-muted mt-0.5">
                    {isAr ? 'تشغيل فحص دوري مستمر في الخلفية' : 'Schedule continuous background sweep'}
                  </div>
                </button>
              </div>
            )}

            {/* Message Bubbles */}
            {visibleMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              const isCopied = copiedMsgId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`group flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`relative max-w-[85%] sm:max-w-[78%] rounded-3xl p-4 text-xs leading-relaxed transition-all ${
                      isUser
                        ? 'liquid-glass-active-pill text-theme-primary rounded-tr-md'
                        : 'liquid-glass-surface text-theme-primary rounded-tl-md'
                    }`}
                  >
                    {/* Sender Header inside Bot Message */}
                    {!isUser && (
                      <div className="flex items-center justify-between gap-3 mb-1.5 pb-1.5 border-b border-theme/50">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: bot.accentColor }}
                          />
                          <span className="text-[11px] font-bold text-theme-primary">{bot.name}</span>
                          <span className="text-[9px] font-mono text-theme-muted">{bot.model}</span>
                        </div>

                        {/* Message Hover Actions */}
                        <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => handleSpeakMessage(msg.text)}
                            title={isAr ? 'قراءة صوتية' : 'Read aloud'}
                            className="p-1 rounded-lg hover:bg-theme-surface text-theme-muted hover:text-cyan-400 transition-colors cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.text)}
                            title={isAr ? 'نسخ النص' : 'Copy response'}
                            className="p-1 rounded-lg hover:bg-theme-surface text-theme-muted hover:text-emerald-400 transition-colors cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* User Hover Re-run / Copy */}
                    {isUser && (
                      <div className="hidden group-hover:flex items-center justify-end gap-1.5 mt-2 pt-1.5 border-t border-emerald-500/20">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className="text-[10px] font-mono text-theme-muted hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                        >
                          {isCopied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                          <span>{isCopied ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSendMessage(msg.text)}
                          className="text-[10px] font-mono text-theme-muted hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Re-run</span>
                        </button>
                      </div>
                    )}

                    {/* Tool Execution Card */}
                    {msg.toolAction && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-theme-input border border-theme font-mono text-[10px] text-theme-secondary flex items-center justify-between gap-2">
                        <span className="truncate">
                          ⚡ {msg.toolAction.name}: {msg.toolAction.details}
                        </span>
                        <span className="text-emerald-400 font-semibold shrink-0">{msg.toolAction.status}</span>
                      </div>
                    )}

                    {/* Suggested Action Chips */}
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-theme/70">
                        {msg.suggestedActions.map((action, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              action === t.reviewDiff && pendingTask
                                ? onOpenDiffModal(pendingTask)
                                : onSendMessage(action)
                            }
                            className="px-3 py-1 liquid-glass-pill text-[11px] text-theme-secondary hover:text-emerald-400 cursor-pointer"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {showTimestamps && (
                    <span className="text-[9px] text-theme-muted font-mono mt-1 px-1.5">
                      {msg.timestamp}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Live Animated Thinking Bubble */}
            {faceState === 'thinking' && (
              <div className="flex items-start animate-in fade-in duration-150">
                <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-theme-elevated border border-cyan-500/30 flex items-center gap-2.5 shadow-sm">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:240ms]" />
                  </div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {isAr ? `${bot.name} يحلل السياق...` : `${bot.name} is reasoning...`}
                  </span>
                </div>
              </div>
            )}

            {/* Pending Approval Diff Notification Banner */}
            {pendingTask && (
              <div className="p-4 rounded-3xl liquid-glass-surface !border-amber-500/40 !bg-amber-500/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 liquid-glass-circle !border-amber-500/35 !bg-amber-500/20 text-amber-400">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-amber-300 truncate">{pendingTask.title}</h4>
                      {pendingTask.diffData && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 font-mono border border-amber-500/30">
                          +{pendingTask.diffData.additions} staged
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-theme-secondary truncate mt-0.5">{pendingTask.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDiffModal(pendingTask)}
                  className="px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-all shrink-0 shadow-sm cursor-pointer"
                >
                  {t.reviewDiff}
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Upgraded Multimodal Composer Dock */}
          <div className="p-3.5 md:px-5 md:pb-4 border-t border-theme bg-theme-elevated/35 backdrop-blur-xl space-y-2 shrink-0">
            {/* Quick Slash & Context Strip */}
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono text-theme-muted flex items-center gap-1 pr-1">
                  <Terminal className="w-3 h-3 text-emerald-400" />
                  Quick:
                </span>
                <button
                  type="button"
                  onClick={onTriggerScreenSnap}
                  className="px-2.5 py-0.5 liquid-glass-pill text-[10px] font-mono text-theme-secondary hover:text-emerald-400 cursor-pointer whitespace-nowrap"
                >
                  {isAr ? 'التقاط شاشة' : '/snap'}
                </button>
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="px-2.5 py-0.5 liquid-glass-pill text-[10px] font-mono text-theme-secondary hover:text-emerald-400 cursor-pointer whitespace-nowrap"
                >
                  {isAr ? 'لصق الحافظة' : 'Clipboard'}
                </button>
                <button
                  type="button"
                  onClick={() => onSendMessage('Give me a concise status brief of active tasks and files.')}
                  className="px-2.5 py-0.5 liquid-glass-pill text-[10px] font-mono text-theme-secondary hover:text-emerald-400 cursor-pointer whitespace-nowrap"
                >
                  {isAr ? 'تلخيص المهام' : 'Status Brief'}
                </button>
              </div>

              {privacyShieldEnabled && (
                <div
                  className="hidden sm:flex items-center gap-1 text-[10px] font-mono text-emerald-400/90 shrink-0"
                  title="Local PII Redaction Shield scrubs API keys & emails automatically"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isAr ? 'درع الخصوصية مفعل' : 'Privacy Shield Active'}</span>
                </div>
              )}
            </div>

            {/* Composer Box */}
            <form
              onSubmit={handleSubmit}
              className="relative flex items-end gap-2 p-2 rounded-3xl liquid-glass-surface focus-within:border-emerald-500/70 transition-colors"
            >
              {/* Left Multimodal Triggers */}
              <div className="flex items-center gap-1.5 pb-0.5">
                <button
                  type="button"
                  onClick={onTriggerScreenSnap}
                  title={t.snapScreen}
                  className="w-8 h-8 liquid-glass-circle text-theme-secondary hover:text-emerald-400 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  title={isAr ? 'إدراج نص من الحافظة' : 'Attach Clipboard Context'}
                  className="w-8 h-8 liquid-glass-circle text-theme-secondary hover:text-cyan-400 cursor-pointer hidden sm:inline-flex"
                >
                  <ClipboardPaste className="w-4 h-4" />
                </button>
              </div>

              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    dispatchPrompt(inputText);
                  }
                }}
                placeholder={t.typeMessagePlaceholder}
                className="flex-1 bg-transparent py-2 px-1 text-xs text-theme-primary placeholder:text-theme-muted focus:outline-none resize-none max-h-32 leading-relaxed"
              />

              {/* Right Voice & Send Triggers */}
              <div className="flex items-center gap-1.5 pb-0.5">
                <button
                  type="button"
                  onClick={onToggleVoice}
                  title={isVoiceActive ? t.voiceListening : t.pushToTalk}
                  className={`w-8 h-8 liquid-glass-circle cursor-pointer ${
                    isVoiceActive
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
                      : 'text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>

                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  title={isAr ? 'إرسال (Enter)' : 'Send message (Enter)'}
                  className="w-9 h-9 rounded-full flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-neutral-950 font-bold transition-all shadow-md shadow-emerald-500/25 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Collapsible Companion Inspector Rail */}
        {showInspector && (
          <aside className="hidden lg:flex w-68 xl:w-72 shrink-0 border-l rtl:border-l-0 rtl:border-r border-theme bg-theme-elevated/30 backdrop-blur-xl p-4 flex-col justify-between overflow-y-auto space-y-4">
            <div className="space-y-4">
              {/* Interactive 6-DOF Companion Stage */}
              <div className="p-4 rounded-3xl liquid-glass-surface flex flex-col items-center text-center relative overflow-hidden">
                <div
                  className="absolute inset-x-0 top-0 h-16 opacity-20 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at 50% 0%, ${bot.accentColor}, transparent 75%)`,
                  }}
                />
                <BotFace
                  state={isVoiceActive ? 'speaking' : faceState}
                  modelDesign={bot.modelDesign || 'model-1'}
                  style={bot.faceStyle}
                  accentColor={bot.accentColor}
                  size="lg"
                  smoothMode={smoothMode}
                />
                <h4 className="text-sm font-bold text-theme-primary mt-2">{bot.name}</h4>
                <p className="text-[11px] text-theme-muted line-clamp-2 mt-0.5">"{bot.personality}"</p>

                <div className="flex items-center gap-1.5 mt-3">
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-mono">
                    6-DOF Gaze Active
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-theme-input text-theme-muted border border-theme font-mono">
                    {bot.modelDesign || 'model-1'}
                  </span>
                </div>
              </div>

              {/* Active Capabilities & Permissions */}
              <div className="p-3.5 rounded-3xl liquid-glass-surface space-y-2.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-theme-muted flex items-center justify-between">
                  <span>{isAr ? 'الأدوات والصلاحيات' : 'Sandbox Capabilities'}</span>
                  <Wrench className="w-3 h-3 text-emerald-400" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {bot.tools.length > 0 ? (
                    bot.tools.map((tool) => (
                      <span
                        key={tool}
                        className="text-[10px] px-2.5 py-0.5 rounded-full bg-theme-elevated text-theme-secondary border border-theme font-mono"
                      >
                        {tool}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-theme-muted">Pure reasoning mode</span>
                  )}
                </div>
              </div>

              {/* Quick Studio Actions */}
              <div className="p-3.5 rounded-3xl liquid-glass-surface space-y-2">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-theme-muted flex items-center justify-between">
                  <span>{isAr ? 'إجراءات سريعة' : 'Companion Actions'}</span>
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                </div>

                {onTriggerBotRun && (
                  <button
                    type="button"
                    onClick={onTriggerBotRun}
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>{isAr ? 'تشغيل مهمة فورية' : 'Run Specialist Job'}</span>
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                )}

                {onSpawnLoop && (
                  <button
                    type="button"
                    onClick={onSpawnLoop}
                    className="w-full flex items-center justify-between px-3.5 py-2 liquid-glass-pill text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    <span>{isAr ? 'بدء حلقة مستمرة' : 'Spawn Loop Sweep'}</span>
                    <Repeat className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* System Prompt Footer Preview */}
            <div className="p-3.5 rounded-3xl liquid-glass-surface space-y-1">
              <div className="text-[9px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'التعليمات البرمجية للبوت' : 'System Directive'}
              </div>
              <p className="text-[10px] text-theme-secondary line-clamp-3 leading-relaxed font-mono">
                {bot.systemPrompt}
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
