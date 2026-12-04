import React, { useState, useEffect, useRef } from 'react';
import type { Bot, BackgroundTask } from '../types';
import type { Language, Theme } from '../i18n/translations';
import { BotFace } from './BotFace';
import {
  Search,
  X,
  MessageSquare,
  Layers,
  FolderSync,
  Plus,
  Settings,
  Sparkles,
  Camera,
  Mic,
  Repeat,
  ShieldAlert,
  Palette,
  BookOpen,
  CornerDownLeft,
  Zap,
  Cpu,
} from 'lucide-react';

export interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  bots: Bot[];
  activeBot: Bot;
  pendingTask?: BackgroundTask;
  language: Language;
  theme: Theme;
  islandTransparent: boolean;
  onSelectBotAndChat: (bot: Bot) => void;
  onNavigateTab: (tab: 'chat' | 'fleet' | 'tasks' | 'models') => void;
  onOpenCreateBot: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  onToggleIsland: () => void;
  onToggleIslandTransparency: () => void;
  onTriggerScreenSnap: () => void;
  onToggleVoice: () => void;
  onSpawnLoop: () => void;
  onOpenDiff?: (task: BackgroundTask) => void;
  onCycleTheme: () => void;
}

interface PaletteActionItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  shortcut?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  bots,
  activeBot,
  pendingTask,
  language,
  theme,
  islandTransparent,
  onSelectBotAndChat,
  onNavigateTab,
  onOpenCreateBot,
  onOpenSettings,
  onOpenGuide,
  onToggleIsland,
  onToggleIslandTransparency,
  onTriggerScreenSnap,
  onToggleVoice,
  onSpawnLoop,
  onOpenDiff,
  onCycleTheme,
}) => {
  const isAr = language === 'ar';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const closePalette = () => {
    setQuery('');
    setSelectedIndex(0);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [isOpen]);

  const actions: PaletteActionItem[] = [
    ...(pendingTask && onOpenDiff
      ? [
          {
            id: 'review-pending-diff',
            group: isAr ? 'يتطلب انتباهك' : 'NEEDS ATTENTION',
            title: isAr ? `مراجعة التغييرات: ${pendingTask.title}` : `Review Pending Diff: ${pendingTask.title}`,
            subtitle: pendingTask.description,
            shortcut: 'Diff',
            icon: <ShieldAlert className="w-4 h-4 text-amber-400" />,
            onSelect: () => {
              onOpenDiff(pendingTask);
              closePalette();
            },
          },
        ]
      : []),
    {
      id: 'snap-screen',
      group: isAr ? 'إجراءات فورية' : 'QUICK COMMANDS',
      title: isAr ? 'التقاط وتحليل الشاشة الحالية' : 'Snap & Analyze Current Screen',
      subtitle: isAr ? 'يرسل سياق النافذة النشطة للبوت الحالي' : `Send active window snapshot to ${activeBot.name}`,
      shortcut: 'Alt + S',
      icon: <Camera className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        onTriggerScreenSnap();
        onNavigateTab('chat');
        closePalette();
      },
    },
    {
      id: 'voice-ptt',
      group: isAr ? 'إجراءات فورية' : 'QUICK COMMANDS',
      title: isAr ? 'بدء التحدث الصوتي الفوري' : 'Start Ambient Voice Push-to-Talk',
      subtitle: isAr ? 'تحدث مباشرة مع المساعد النشط' : 'Speak a command directly to your active bot',
      shortcut: 'Alt + V',
      icon: <Mic className="w-4 h-4 text-rose-400" />,
      onSelect: () => {
        onToggleVoice();
        closePalette();
      },
    },
    {
      id: 'spawn-loop',
      group: isAr ? 'إجراءات فورية' : 'QUICK COMMANDS',
      title: isAr ? 'تشغيل حلقة مراقبة مستمرة جديدة' : 'Spawn Autonomous Continuous Loop',
      subtitle: isAr ? `جدولة دورة مستمرة بواسطة ${activeBot.name}` : `Launch background sweep with ${activeBot.name}`,
      icon: <Repeat className="w-4 h-4 text-cyan-400" />,
      onSelect: () => {
        onSpawnLoop();
        onNavigateTab('tasks');
        closePalette();
      },
    },
    {
      id: 'toggle-island',
      group: isAr ? 'إجراءات فورية' : 'QUICK COMMANDS',
      title: isAr ? 'تبديل الشارة العائمة (Floating Island)' : 'Launch / Toggle Floating Island',
      subtitle: isAr ? 'عرض الشارة المصغرة فوق النوافذ' : 'Switch to ambient always-on-top desktop pill',
      shortcut: 'Alt + I',
      icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        onToggleIsland();
        closePalette();
      },
    },
    {
      id: 'toggle-island-transparency',
      group: isAr ? 'إجراءات فورية' : 'QUICK COMMANDS',
      title: isAr
        ? `شفافية الشارة العائمة: ${islandTransparent ? 'إيقاف (مصمت)' : 'تفعيل (زجاج شفاف)'}`
        : `Floating Island Transparency: Switch ${islandTransparent ? 'OFF (Solid)' : 'ON (See-Through)'}`,
      subtitle: isAr ? 'تغيير مظهر الشارة العائمة فوراً' : 'Toggle translucent frosted glass mode on the Floating Island',
      icon: <Zap className="w-4 h-4 text-cyan-400" />,
      onSelect: () => {
        onToggleIslandTransparency();
        closePalette();
      },
    },
    {
      id: 'create-bot',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'إنشاء بوت متخصص جديد (50 قالب جاهز)' : 'Create New Specialist Bot (50 Presets)',
      subtitle: isAr ? 'فتح معالج التصميم المتقدم من 5 خطوات' : 'Open 5-step bot architect & preset library',
      shortcut: 'Alt + N',
      icon: <Plus className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        onOpenCreateBot();
        closePalette();
      },
    },
    {
      id: 'nav-chat',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'الانتقال إلى: محادثة البوت النشط' : 'Go to Active Bot Chat Studio',
      subtitle: isAr ? 'مساحة المحادثة التفاعلية والأدوات' : 'Interactive multimodal chat & companion inspector',
      icon: <MessageSquare className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        onNavigateTab('chat');
        closePalette();
      },
    },
    {
      id: 'nav-fleet',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'الانتقال إلى: أسطول البوتات' : 'Go to Specialist Bot Fleet Manager',
      subtitle: `${bots.length} configured bots`,
      icon: <Layers className="w-4 h-4 text-cyan-400" />,
      onSelect: () => {
        onNavigateTab('fleet');
        closePalette();
      },
    },
    {
      id: 'nav-tasks',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'الانتقال إلى: مركز المهام الخلفية' : 'Go to Background Tasks & Loops Center',
      subtitle: isAr ? 'متابعة الحلقات والموافقات المعلقة' : 'Monitor live autonomous loops and diff approvals',
      icon: <FolderSync className="w-4 h-4 text-amber-400" />,
      onSelect: () => {
        onNavigateTab('tasks');
        closePalette();
      },
    },
    {
      id: 'nav-models',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'الانتقال إلى: مكتبة نماذج HuggingFace' : 'Open AI Models Library (HuggingFace + Rig Fit)',
      subtitle: isAr ? 'تنزيل Qwen و Gemma و Spark و Inkling وفحص جهازك' : 'Download Qwen, Gemma, Spark & Inkling or pull any HuggingFace repo URL',
      icon: <Cpu className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        onNavigateTab('models');
        closePalette();
      },
    },
    {
      id: 'cycle-theme',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? `تبديل الثيم اللوني (الحالي: ${theme})` : `Cycle Color Theme (Current: ${theme})`,
      subtitle: isAr ? 'التنقل السريع بين الثيمات الستة' : 'Switch across Obsidian, Daylight, Matrix, Ocean, Amethyst & Amber',
      icon: <Palette className="w-4 h-4 text-purple-400" />,
      onSelect: () => {
        onCycleTheme();
        closePalette();
      },
    },
    {
      id: 'open-settings',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'فتح مركز الإعدادات والخيارات' : 'Open Settings & Control Center',
      subtitle: isAr ? 'المظهر، الشفافية، الاختصارات، مفاتيح API، والخصوصية' : 'Themes, Island transparency, key-shortcuts, BYOK vault & privacy',
      shortcut: 'Ctrl + ,',
      icon: <Settings className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        onOpenSettings();
        closePalette();
      },
    },
    {
      id: 'open-guide',
      group: isAr ? 'التنقل والإدارة' : 'NAVIGATION & WORKSPACE',
      title: isAr ? 'بدء الجولة التفاعلية ودليل الاستخدام' : 'Open Interactive User Guide & Tour',
      subtitle: isAr ? 'شرح سريع لجميع المزايا والاختصارات' : '5-step visual walkthrough & quick reference',
      icon: <BookOpen className="w-4 h-4 text-cyan-400" />,
      onSelect: () => {
        onOpenGuide();
        closePalette();
      },
    },
    ...bots.map((b) => ({
      id: `bot-${b.id}`,
      group: isAr ? 'التبديل السريع للبوتات' : 'SWITCH ACTIVE COMPANION',
      title: `${b.name} ${b.id === activeBot.id ? (isAr ? '(نشط)' : '(Active)') : ''}`,
      subtitle: `${b.tagline} • ${b.model}`,
      shortcut: b.type,
      icon: (
        <BotFace
          size="sm"
          modelDesign={b.modelDesign || 'model-1'}
          accentColor={b.accentColor}
          interactive={false}
          smoothMode={false}
        />
      ),
      onSelect: () => {
        onSelectBotAndChat(b);
        closePalette();
      },
    })),
  ];

  const q = query.trim().toLowerCase();
  const filtered = q
    ? actions.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q)
      )
    : actions;

  const clampedIndex = filtered.length > 0 ? Math.min(selectedIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setQuery('');
        setSelectedIndex(0);
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[clampedIndex]) {
        e.preventDefault();
        filtered[clampedIndex].onSelect();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (!isOpen) return null;

  return (
    <div
      onClick={closePalette}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] p-3 bg-black/70 backdrop-blur-lg animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl liquid-glass-surface rounded-3xl overflow-hidden flex flex-col max-h-[74vh]"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-theme bg-theme-elevated/50 backdrop-blur-xl">
          <Search className="w-4 h-4 text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              isAr
                ? 'ابحث عن أمر، بوت، ميزة، أو إجراء سريع...'
                : 'Type a command, switch bot, snap screen, or jump anywhere...'
            }
            className="flex-1 bg-transparent text-xs sm:text-sm text-theme-primary placeholder:text-theme-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
              }}
              className="text-theme-muted hover:text-theme-primary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-theme-input border border-theme font-mono text-theme-muted">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-2 space-y-1 flex-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-theme-muted">
              {isAr ? 'لا توجد أوامر مطابقة لبحثك.' : 'No matching commands or bots found.'}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const showGroupHeader = idx === 0 || filtered[idx - 1].group !== item.group;
              const isSelected = idx === clampedIndex;

              return (
                <React.Fragment key={item.id}>
                  {showGroupHeader && (
                    <div className="px-3 pt-2 pb-1 text-[9px] font-mono font-bold uppercase tracking-wider text-theme-muted">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={item.onSelect}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-2xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'liquid-glass-active-pill text-theme-primary'
                        : 'border border-transparent text-theme-secondary hover:bg-theme-elevated'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-theme-input border border-theme flex items-center justify-center shrink-0 overflow-hidden">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-theme-primary truncate">{item.title}</div>
                        <div className="text-[10px] text-theme-muted truncate">{item.subtitle}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.shortcut && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-theme-input border border-theme font-mono text-theme-muted">
                          {item.shortcut}
                        </span>
                      )}
                      {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 border-t border-theme bg-theme-elevated/60 flex items-center justify-between text-[10px] text-theme-muted font-mono">
          <span>↑↓ Navigate • Enter Execute</span>
          <span className="text-emerald-400">{filtered.length} commands ready</span>
        </div>
      </div>
    </div>
  );
};
