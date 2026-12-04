import { useState, useEffect } from 'react';
import type { Bot, BackgroundTask, ChatMessage, BotFaceState, ModelProvider } from './types';
import type { Language, Theme } from './i18n/translations';
import { TRANSLATIONS } from './i18n/translations';
import { INITIAL_BOTS, INITIAL_TASKS, INITIAL_MESSAGES } from './data/initialBots';
import { AppLogo } from './components/AppLogo';
import { BotFace } from './components/BotFace';
import { FloatingIsland } from './components/FloatingIsland';
import { ChatConsole } from './components/ChatConsole';
import { BotFleetManager } from './components/BotFleetManager';
import { BackgroundTaskManager } from './components/BackgroundTaskManager';
import { ModelsLibraryManager } from './components/ModelsLibraryManager';
import { CreateBotModal } from './components/CreateBotModal';
import { DiffModal } from './components/DiffModal';
import { SettingsModal } from './components/SettingsModal';
import { UserGuideModal } from './components/UserGuideModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { isTauri, switchToIsland } from './services/tauriBridge';
import {
  loadAppSettings,
  saveAppSettings,
  DEFAULT_APP_SETTINGS,
  matchesHotkey,
  redactTextWithShield,
  type AppSettings,
} from './services/settingsStore';
import {
  loadRigProfile,
  saveRigProfile,
  loadDownloadedModels,
  saveDownloadedModels,
  loadActiveLocalModelId,
  saveActiveLocalModelId,
  type RigHardwareProfile,
  type DownloadedLocalModel,
} from './services/modelLibraryStore';
import {
  MessageSquare,
  Layers,
  FolderSync,
  Cpu,
  Settings,
  Plus,
  BookOpen,
  Sparkles,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  ChevronRight,
} from 'lucide-react';

const THEME_ROTATION: Theme[] = [
  'dark',
  'midnight-ocean',
  'cyber-amethyst',
  'solar-amber',
  'neon-green',
  'light',
];

export function App() {
  // Persistence / Preferences
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('openbots_lang') as Language) || 'en';
  });
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('openbots_theme') as Theme) || 'dark';
  });
  const [smoothMode, setSmoothMode] = useState<boolean>(() => {
    return localStorage.getItem('openbots_smooth') !== 'false';
  });
  const [appSettings, setAppSettings] = useState<AppSettings>(() => loadAppSettings());
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('openbots_sidebar_collapsed') === 'true';
  });

  const t = TRANSLATIONS[language];
  const isAr = language === 'ar';

  // Core Data States
  const [bots, setBots] = useState<Bot[]>(() => {
    try {
      const saved = localStorage.getItem('openbots_bots');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_BOTS;
  });
  const [activeBotId, setActiveBotId] = useState<string>(() => {
    return localStorage.getItem('openbots_active_bot_id') || INITIAL_BOTS[0].id;
  });
  const [tasks, setTasks] = useState<BackgroundTask[]>(() => {
    try {
      const saved = localStorage.getItem('openbots_tasks');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_TASKS;
  });
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const saved = localStorage.getItem('openbots_messages');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_MESSAGES;
  });

  const activeBot = bots.find((b) => b.id === activeBotId) || bots[0] || INITIAL_BOTS[0];

  // UI States
  const [faceState, setFaceState] = useState<BotFaceState>('idle');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [showFallbackIsland, setShowFallbackIsland] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'fleet' | 'tasks' | 'models'>('chat');
  const [rigProfile, setRigProfile] = useState<RigHardwareProfile>(() => loadRigProfile());
  const [downloadedModels, setDownloadedModels] = useState<DownloadedLocalModel[]>(() => loadDownloadedModels());
  const [activeLocalModelId, setActiveLocalModelId] = useState<string | null>(() => loadActiveLocalModelId());
  const [preselectedLocalModel, setPreselectedLocalModel] = useState<DownloadedLocalModel | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [selectedDiffTask, setSelectedDiffTask] = useState<BackgroundTask | null>(null);

  // Sync Language & RTL to document
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('openbots_lang', language);
  }, [language]);

  // Sync Theme to document root class
  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('openbots_theme', theme);
  }, [theme]);

  // Sync Smooth mode & Sidebar Collapsed
  useEffect(() => {
    localStorage.setItem('openbots_smooth', String(smoothMode));
  }, [smoothMode]);

  useEffect(() => {
    localStorage.setItem('openbots_sidebar_collapsed', String(isSidebarCollapsed));
  }, [isSidebarCollapsed]);

  // Sync Centralized AppSettings & DOM Visual Attributes
  useEffect(() => {
    saveAppSettings(appSettings);
    document.documentElement.dataset.uiScale = appSettings.uiScale;
    document.documentElement.dataset.glass = appSettings.glassBlur ? 'on' : 'off';
  }, [appSettings]);

  // Sync Bots, Tasks, Messages, and Active Bot ID
  useEffect(() => {
    localStorage.setItem('openbots_bots', JSON.stringify(bots));
  }, [bots]);

  useEffect(() => {
    localStorage.setItem('openbots_active_bot_id', activeBot.id);
  }, [activeBot.id]);

  useEffect(() => {
    localStorage.setItem('openbots_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('openbots_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    saveRigProfile(rigProfile);
  }, [rigProfile]);

  useEffect(() => {
    saveDownloadedModels(downloadedModels);
  }, [downloadedModels]);

  useEffect(() => {
    saveActiveLocalModelId(activeLocalModelId);
  }, [activeLocalModelId]);

  // Listen for cross-window storage events (e.g. Desktop Island)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === 'openbots_active_bot_id' && e.newValue) {
        setActiveBotId(e.newValue);
      }
      if (e.key === 'openbots_messages' && e.newValue) {
        try {
          setMessages(JSON.parse(e.newValue));
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Background task progress simulation & autonomous loop runner
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks((prev) =>
        prev.map((tk) => {
          if (tk.isPaused) return tk;

          if (tk.isLoop) {
            const nextProgress = tk.progress >= 100 ? 10 : Math.min(100, tk.progress + 14);
            const isCompletedCycle = nextProgress === 100;
            const nextIteration = isCompletedCycle ? (tk.loopIterationCount || 1) + 1 : tk.loopIterationCount || 1;

            return {
              ...tk,
              progress: nextProgress,
              status: 'running',
              loopIterationCount: nextIteration,
              outputSummary: isCompletedCycle
                ? language === 'ar'
                  ? `اكتملت الدورة #${nextIteration} بنجاح. جارٍ استمرار المراقبة الدورية.`
                  : `Loop #${nextIteration} cycle completed. Continuous monitoring healthy.`
                : tk.outputSummary,
            };
          }

          if (tk.status === 'running') {
            const nextProgress = Math.min(100, tk.progress + 6);
            if (nextProgress === 100) {
              return {
                ...tk,
                progress: 100,
                status: 'done',
                outputSummary:
                  language === 'ar'
                    ? 'اكتملت دورة العمل الخلفية بنجاح.'
                    : 'Automated background cycle completed successfully.',
              };
            }
            return { ...tk, progress: nextProgress };
          }
          return tk;
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, [language]);

  const handleCycleTheme = () => {
    const idx = THEME_ROTATION.indexOf(theme);
    const next = THEME_ROTATION[(idx + 1) % THEME_ROTATION.length];
    setTheme(next);
  };

  const handleCycleActiveBot = () => {
    if (bots.length <= 1) return;
    const idx = bots.findIndex((b) => b.id === activeBot.id);
    const next = bots[(idx + 1) % bots.length];
    setActiveBotId(next.id);
  };

  const handleTogglePauseTask = (taskId: string) => {
    setTasks((prev) => prev.map((tk) => (tk.id === taskId ? { ...tk, isPaused: !tk.isPaused } : tk)));
  };

  const handleSpawnLoopTask = () => {
    const intervalSec = activeBot.loopIntervalSeconds || appSettings.defaultLoopIntervalSec || 30;
    const newLoopTask: BackgroundTask = {
      id: `task-loop-${Date.now()}`,
      botId: activeBot.id,
      botName: activeBot.name,
      title: `${activeBot.name}: Autonomous Continuous Loop`,
      description: `Running continuous background sweep every ${intervalSec}s.`,
      progress: 15,
      status: 'running',
      isLoop: true,
      loopIntervalSeconds: intervalSec,
      loopIterationCount: 1,
      maxLoopIterations: 0,
      loopCondition: activeBot.loopCondition || 'Continuous loop until manual stop',
      startedAt: language === 'ar' ? 'الآن' : 'Just now',
    };
    setTasks((prev) => [newLoopTask, ...prev]);
  };

  const handleUpdateBotModel = (model: ModelProvider, localModel?: DownloadedLocalModel) => {
    if (localModel) {
      setActiveLocalModelId(localModel.id);
    }
    setBots((prev) =>
      prev.map((b) =>
        b.id === activeBot.id
          ? {
              ...b,
              model,
              localModelId: localModel?.id,
              localModelName: localModel?.name,
              localModelPath: localModel?.filePath,
            }
          : b
      )
    );
  };

  const handleActivateLocalModel = (localModel: DownloadedLocalModel) => {
    setActiveLocalModelId(localModel.id);
    setBots((prev) =>
      prev.map((b) =>
        b.id === activeBot.id
          ? {
              ...b,
              model: 'local-hf',
              localModelId: localModel.id,
              localModelName: localModel.name,
              localModelPath: localModel.filePath,
            }
          : b
      )
    );
    setActiveTab('chat');
  };

  // Handle sending a message in chat (with optional Local Privacy Redaction Shield)
  const handleSendMessage = (rawText: string) => {
    const text = redactTextWithShield(rawText, appSettings);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      botId: activeBot.id,
      sender: 'user',
      text,
      timestamp: language === 'ar' ? 'الآن' : 'Just now',
    };

    const currentThread = messages[activeBot.id] || [];
    setMessages({
      ...messages,
      [activeBot.id]: [...currentThread, userMsg],
    });

    setFaceState('thinking');

    setTimeout(() => {
      setFaceState('speaking');

      let replyText =
        activeBot.model === 'local-hf' && activeBot.localModelName
          ? language === 'ar'
            ? `🧠 [${activeBot.localModelName} محلياً]: تم تحليل طلبك "${text}" مباشرة عبر النموذج المثبت على جهازك.`
            : `🧠 [${activeBot.localModelName} Local Weights]: Processed "${text}" on your local rig (${rigProfile.hasRigAccess ? rigProfile.gpuName : 'Local Inference'}).`
          : language === 'ar'
          ? `استلمت طلبك: "${text}". جارٍ معالجة السياق في الخلفية.`
          : `I've received your request: "${text}". Processing background context now.`;

      let suggestedActions: string[] = [];

      if (text.toLowerCase().includes('screen') || text.toLowerCase().includes('شاشة')) {
        replyText =
          language === 'ar'
            ? `📸 تم التقاط الشاشة وتحليل النافذة النشطة! لم يتم رصد أي أخطاء. هل تريد استخراج النصوص أو الأكواد البرمجية؟`
            : `📸 Screen snapshot captured! I analyzed your active window. No security anomalies detected. Would you like me to extract code or text from it?`;
        suggestedActions =
          language === 'ar'
            ? ['استخراج النص عبر OCR محلي', 'تلخيص الأكواد الظاهرة']
            : ['Extract text via local OCR', 'Summarize code on screen'];
      } else if (
        text.toLowerCase().includes('diff') ||
        text.toLowerCase().includes('تعديل') ||
        text.toLowerCase().includes('موافقة')
      ) {
        replyText =
          language === 'ar'
            ? `لديك مهمة واحدة في قائمة الانتظار للموافقة على تنظيم 4 ملفات في مجلد التنزيلات. انقر على "مراجعة التغييرات" للمتابعة بأمان.`
            : `Janitor has 1 task waiting for approval to sort 4 files in your Downloads folder. Click "Review Diff" to proceed safely.`;
        suggestedActions = [t.reviewDiff];
      } else if (text.toLowerCase().includes('create') && text.toLowerCase().includes('bot')) {
        setIsCreateModalOpen(true);
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        botId: activeBot.id,
        sender: 'bot',
        text: replyText,
        timestamp: language === 'ar' ? 'الآن' : 'Just now',
        suggestedActions,
      };

      setMessages((prev) => ({
        ...prev,
        [activeBot.id]: [...(prev[activeBot.id] || []), botMsg],
      }));

      setTimeout(() => {
        setFaceState('idle');
      }, 2000);
    }, 950);
  };

  const handleScreenSnap = () => {
    setFaceState('thinking');
    setTimeout(() => {
      setFaceState('success');
      handleSendMessage(language === 'ar' ? 'افحص محتوى الشاشة الحالي.' : 'Analyze my current screen context.');
      setTimeout(() => setFaceState('idle'), 1800);
    }, 700);
  };

  const handleToggleVoice = () => {
    if (!isVoiceActive) {
      setIsVoiceActive(true);
      setFaceState('listening');
      setTimeout(() => {
        setIsVoiceActive(false);
        handleSendMessage(
          language === 'ar'
            ? 'لخص جدول مهام اليوم وافحص الملفات الجديدة.'
            : 'Summarize my morning schedule and check new files.'
        );
      }, 3000);
    } else {
      setIsVoiceActive(false);
      setFaceState('idle');
    }
  };

  const handleApproveDiff = (taskId: string) => {
    setTasks((prev) =>
      prev.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              status: 'done',
              outputSummary:
                language === 'ar'
                  ? 'تمت الموافقة! نُقلت 4 ملفات إلى مجلد Documents/Receipts و Dev/Tools.'
                  : 'Approved! 4 files organized into Documents/Receipts and Dev/Tools.',
            }
          : tk
      )
    );
    setFaceState('success');
    setTimeout(() => setFaceState('idle'), 2400);
  };

  const handleRejectDiff = (taskId: string) => {
    setTasks((prev) =>
      prev.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              status: 'failed',
              outputSummary:
                language === 'ar'
                  ? 'تم رفض الإجراء. لم يتم تعديل أي ملف في جهازك.'
                  : 'Action rejected by user. No files were modified.',
            }
          : tk
      )
    );
  };

  const handleTriggerBotRun = (botId: string) => {
    const targetBot = bots.find((b) => b.id === botId);
    if (!targetBot) return;

    const newTask: BackgroundTask = {
      id: `task-${Date.now()}`,
      botId: targetBot.id,
      botName: targetBot.name,
      title: `${language === 'ar' ? 'تشغيل يدوي:' : 'Manual execution:'} ${targetBot.name}`,
      description: `${language === 'ar' ? 'تنفيذ دورة خلفية مخصصة لـ' : 'Triggered background cycle for'} ${targetBot.tagline}`,
      progress: 10,
      status: 'running',
      startedAt: language === 'ar' ? 'الآن' : 'Just now',
    };

    setBots((prev) =>
      prev.map((b) => (b.id === botId ? { ...b, taskCount: (b.taskCount || 0) + 1 } : b))
    );
    setTasks((prev) => [newTask, ...prev]);
    setActiveTab('tasks');
  };

  const handleCloneBot = (sourceBot: Bot) => {
    const cloned: Bot = {
      ...sourceBot,
      id: `bot-${Date.now()}`,
      name: `${sourceBot.name} Copy`,
      taskCount: 0,
      status: 'active',
    };
    setBots((prev) => [cloned, ...prev]);
  };

  const handleDeleteBot = (botId: string) => {
    setBots((prev) => {
      const remaining = prev.filter((b) => b.id !== botId);
      if (activeBotId === botId && remaining.length > 0) {
        setActiveBotId(remaining[0].id);
      }
      return remaining;
    });
  };

  const pendingDiffTask = tasks.find((tk) => tk.status === 'needs-approval');
  const runningTasksCount = tasks.filter((tk) => tk.status === 'running' && !tk.isPaused).length;

  const handleToggleFloatingIsland = async () => {
    if (isTauri()) {
      await switchToIsland();
    } else {
      setShowFallbackIsland((prev) => !prev);
    }
  };

  // Global Customizable Key-Shortcuts + Command Palette (Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      if (isSettingsOpen || isPaletteOpen) return;

      const hk = appSettings.hotkeys;
      if (matchesHotkey(e, hk.openSettings)) {
        e.preventDefault();
        setIsSettingsOpen(true);
      } else if (matchesHotkey(e, hk.toggleCommandCenter)) {
        e.preventDefault();
        setShowFallbackIsland(false);
        setActiveTab('chat');
      } else if (matchesHotkey(e, hk.toggleIsland)) {
        e.preventDefault();
        handleToggleFloatingIsland();
      } else if (matchesHotkey(e, hk.snapScreen)) {
        e.preventDefault();
        handleScreenSnap();
      } else if (matchesHotkey(e, hk.pushToTalk)) {
        e.preventDefault();
        handleToggleVoice();
      } else if (matchesHotkey(e, hk.quickCreateBot)) {
        e.preventDefault();
        setIsCreateModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div className="relative w-screen h-screen p-2 sm:p-2.5 gap-2.5 flex flex-row overflow-hidden font-sans select-none bg-theme-app text-theme-primary transition-colors duration-200">
      {/* Ambient Chromatic Wallpaper Orbs for ExodeUI Liquid Glass Refraction */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute -top-24 -left-20 w-[440px] h-[440px] rounded-full blur-3xl animate-aurora"
          style={{ background: 'radial-gradient(circle, var(--aurora-1) 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/4 right-10 w-[500px] h-[500px] rounded-full blur-3xl animate-aurora [animation-delay:4s]"
          style={{ background: 'radial-gradient(circle, var(--aurora-2) 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-28 left-1/3 w-[460px] h-[460px] rounded-full blur-3xl animate-aurora [animation-delay:8s]"
          style={{ background: 'radial-gradient(circle, var(--aurora-3) 0%, transparent 70%)' }}
        />
      </div>
      {/* Web Fallback Island: Visible in browser preview when explicitly enabled */}
      {!isTauri() && showFallbackIsland && (
        <FloatingIsland
          activeBot={activeBot}
          allBots={bots}
          tasks={tasks}
          faceState={faceState}
          onSelectBot={(bot) => {
            setActiveBotId(bot.id);
            setActiveTab('chat');
          }}
          onOpenCenter={() => {
            setActiveTab('chat');
            setShowFallbackIsland(false);
          }}
          onOpenDiffModal={(task) => setSelectedDiffTask(task)}
          onTriggerScreenSnap={handleScreenSnap}
          onToggleVoice={handleToggleVoice}
          isVoiceActive={isVoiceActive}
          language={language}
          smoothMode={smoothMode}
          theme={theme}
          transparent={appSettings.islandTransparent}
          glassOpacity={appSettings.islandOpacity}
          showRunningCount={appSettings.islandShowRunningCount}
          eyeTrackingEnabled={appSettings.islandGlobalEyeTracking}
          expandShortcutLabel={appSettings.hotkeys.toggleCommandCenter}
        />
      )}

      {/* Upgraded Floating Liquid Glass Studio Sidebar */}
      <aside
        className={`relative z-10 ${
          isSidebarCollapsed ? 'w-16 px-2.5' : 'w-64 px-3.5'
        } py-3.5 rounded-3xl liquid-glass-surface flex flex-col justify-between shrink-0 h-full transition-all duration-200`}
      >
        <div className="space-y-3 min-h-0 flex flex-col">
          {/* Brand Header + Collapse/Expand Toggle (Stacked cleanly below icon when collapsed) */}
          <div
            className={`flex ${
              isSidebarCollapsed ? 'flex-col items-center gap-2' : 'items-center justify-between gap-2'
            } px-0.5`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AppLogo size="sm" accentColor={activeBot.accentColor} />
              {!isSidebarCollapsed && (
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm font-bold tracking-tight text-theme-primary truncate">
                      {t.appName}
                    </h1>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-mono border border-emerald-500/30">
                      v1.3
                    </span>
                  </div>
                  <p className="text-[10px] text-theme-muted truncate">
                    {isAr ? 'مرافق ذكي وأسطول مستقل' : 'Ambient Fleet Studio'}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="w-8 h-8 flex items-center justify-center liquid-glass-circle text-theme-secondary hover:text-theme-primary transition-all cursor-pointer shrink-0"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-3.5 h-3.5" />
              ) : (
                <PanelLeftClose className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Quick Command Palette Trigger Capsule (Ctrl + K) */}
          <button
            type="button"
            onClick={() => setIsPaletteOpen(true)}
            title="Open Quick Command Palette (Ctrl + K)"
            className={`w-full flex items-center ${
              isSidebarCollapsed ? 'justify-center w-9 h-9 mx-auto liquid-glass-circle' : 'justify-between px-3.5 py-2 liquid-glass-pill'
            } text-xs text-theme-secondary hover:text-theme-primary transition-all cursor-pointer`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {!isSidebarCollapsed && (
                <span className="truncate">{isAr ? 'بحث أو أمر سريع...' : 'Command Palette...'}</span>
              )}
            </div>
            {!isSidebarCollapsed && (
              <kbd className="text-[9px] px-1.5 py-0.5 rounded bg-theme-elevated border border-theme font-mono text-theme-muted shrink-0">
                Ctrl+K
              </kbd>
            )}
          </button>

          {/* Active Companion Mini-Card */}
          {!isSidebarCollapsed && (
            <div className="p-2.5 rounded-2xl bg-theme-surface/90 border border-theme flex items-center justify-between gap-2 shadow-sm">
              <div
                onClick={() => setActiveTab('chat')}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer"
              >
                <BotFace
                  size="sm"
                  modelDesign={activeBot.modelDesign || 'model-1'}
                  accentColor={activeBot.accentColor}
                  smoothMode={smoothMode}
                  interactive={false}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-theme-primary flex items-center gap-1.5 truncate">
                    <span className="truncate">{activeBot.name}</span>
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeBot.accentColor }}
                    />
                  </div>
                  <div className="text-[10px] font-mono text-theme-muted truncate">
                    {activeBot.model === 'local-hf' && activeBot.localModelName
                      ? activeBot.localModelName
                      : activeBot.model}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCycleActiveBot}
                title={isAr ? 'التبديل للبوت التالي' : 'Cycle to next bot'}
                className="p-1.5 rounded-lg bg-theme-elevated hover:bg-theme-input border border-theme text-theme-muted hover:text-emerald-400 transition-colors cursor-pointer shrink-0"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Primary Workspace Navigation */}
          <div className="space-y-1">
            {!isSidebarCollapsed && (
              <div className="px-2 pt-1 text-[9px] font-mono font-bold uppercase tracking-wider text-theme-muted">
                {isAr ? 'مساحة العمل' : 'WORKSPACE'}
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              title={t.activeChat}
              className={`w-full flex items-center ${
                isSidebarCollapsed ? 'justify-center p-2.5 rounded-full' : 'justify-between px-3.5 py-2 rounded-full'
              } text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'chat'
                  ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                  : 'text-theme-secondary hover:bg-theme-surface/60 hover:text-theme-primary border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{t.activeChat}</span>}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('fleet')}
              title={t.botFleet}
              className={`w-full flex items-center ${
                isSidebarCollapsed ? 'justify-center p-2.5 rounded-full' : 'justify-between px-3.5 py-2 rounded-full'
              } text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'fleet'
                  ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                  : 'text-theme-secondary hover:bg-theme-surface/60 hover:text-theme-primary border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{t.botFleet}</span>}
              </div>
              {!isSidebarCollapsed && (
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-theme-input text-theme-muted font-mono border border-theme">
                  {bots.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              title={t.backgroundTasks}
              className={`w-full flex items-center ${
                isSidebarCollapsed ? 'justify-center p-2.5 rounded-full relative' : 'justify-between px-3.5 py-2 rounded-full'
              } text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'tasks'
                  ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                  : 'text-theme-secondary hover:bg-theme-surface/60 hover:text-theme-primary border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FolderSync className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{t.backgroundTasks}</span>}
              </div>

              {!isSidebarCollapsed && (
                <div className="flex items-center gap-1">
                  {runningTasksCount > 0 && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono border border-cyan-500/30">
                      {runningTasksCount}
                    </span>
                  )}
                  {pendingDiffTask && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('models')}
              title={isAr ? 'مكتبة نماذج الذكاء الاصطناعي' : 'AI Models Library'}
              className={`w-full flex items-center ${
                isSidebarCollapsed ? 'justify-center p-2.5 rounded-full' : 'justify-between px-3.5 py-2 rounded-full'
              } text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'models'
                  ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                  : 'text-theme-secondary hover:bg-theme-surface/60 hover:text-theme-primary border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Cpu className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="truncate">{isAr ? 'مكتبة النماذج (HF)' : 'AI Models Library'}</span>
                )}
              </div>
              {!isSidebarCollapsed && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-theme-input text-emerald-400 font-mono border border-theme">
                  {downloadedModels.length > 0 ? `${downloadedModels.length} Local` : 'HF'}
                </span>
              )}
            </button>
          </div>

          {/* Create Specialist Bot Capsule CTA */}
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            title={t.createSpecialist}
            className={`w-full flex items-center justify-center gap-1.5 ${
              isSidebarCollapsed ? 'w-9 h-9 mx-auto liquid-glass-circle' : 'px-3.5 py-2 rounded-full liquid-glass-active-pill'
            } text-xs font-bold text-emerald-400 hover:scale-101 transition-all cursor-pointer`}
          >
            <Plus className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
            {!isSidebarCollapsed && <span className="truncate">{t.createSpecialist}</span>}
          </button>

          {/* Quick-Switch Pinned Fleet List */}
          {!isSidebarCollapsed && (
            <div className="flex-1 min-h-0 flex flex-col pt-1">
              <div className="px-2 pb-1 text-[9px] font-mono font-bold uppercase tracking-wider text-theme-muted">
                {isAr ? 'تبديل سريع للبوت' : 'QUICK FLEET SWITCH'}
              </div>
              <div className="overflow-y-auto space-y-0.5 pr-0.5">
                {bots.map((b) => {
                  const selected = b.id === activeBot.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setActiveBotId(b.id);
                        setActiveTab('chat');
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'bg-theme-surface text-theme-primary font-semibold border border-theme shadow-sm'
                          : 'text-theme-muted hover:text-theme-primary hover:bg-theme-surface/60 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: b.accentColor }}
                        />
                        <span className="truncate">{b.name}</span>
                      </div>
                      <span className="text-[9px] font-mono opacity-70 shrink-0">
                        {b.type === 'general' ? 'Gen' : b.isLoop ? 'Loop' : 'Task'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Dock: Floating Island, Theme & Tour, Settings Control Center */}
        <div className="space-y-1.5 pt-3 border-t border-theme shrink-0">
          <button
            type="button"
            onClick={handleToggleFloatingIsland}
            title="Minimize app window to hidden icons in taskbar & display Floating Island on top of all windows"
            className={`w-full flex items-center ${
              isSidebarCollapsed ? 'justify-center p-2' : 'justify-between px-2.5 py-2'
            } rounded-xl text-xs transition-all text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 font-semibold border border-emerald-500/25 shadow-sm cursor-pointer`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {!isSidebarCollapsed && <span className="truncate">Floating Island</span>}
            </div>
            {!isSidebarCollapsed && (
              <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                {appSettings.islandTransparent ? 'Glass' : 'Desktop'}
              </span>
            )}
          </button>

          {!isSidebarCollapsed ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsGuideOpen(true)}
                className="flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs text-cyan-400 hover:text-cyan-300 bg-theme-surface/60 hover:bg-cyan-500/10 border border-theme transition-colors cursor-pointer min-w-0"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.userGuideTour}</span>
              </button>

              <button
                type="button"
                onClick={handleCycleTheme}
                title={`Cycle Theme (Current: ${theme})`}
                className="p-1.5 rounded-xl bg-theme-surface/60 hover:bg-theme-surface border border-theme text-theme-muted hover:text-emerald-400 transition-colors cursor-pointer shrink-0"
              >
                <Palette className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              title={t.userGuideTour}
              className="w-full flex items-center justify-center p-2 rounded-xl text-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title={`Open Settings & Control Center (${appSettings.hotkeys.openSettings})`}
            className={`group w-full flex items-center ${
              isSidebarCollapsed ? 'justify-center p-2' : 'justify-between px-2.5 py-2'
            } rounded-xl text-xs bg-theme-surface/90 hover:bg-theme-surface text-theme-primary border border-theme hover:border-emerald-500/40 transition-all shadow-sm cursor-pointer`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Settings className="w-3.5 h-3.5 text-emerald-400 group-hover:rotate-90 transition-transform duration-300 shrink-0" />
              {!isSidebarCollapsed && <span className="truncate font-semibold">{t.settingsAndKeys}</span>}
            </div>
            {!isSidebarCollapsed && (
              <kbd className="text-[9px] px-1.5 py-0.5 rounded bg-theme-input text-theme-muted font-mono border border-theme shrink-0">
                {appSettings.hotkeys.openSettings}
              </kbd>
            )}
          </button>
        </div>
      </aside>

      {/* Right Main Liquid Glass Studio Stage */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden rounded-3xl liquid-glass-surface h-full min-w-0">
        {activeTab === 'chat' && (
          <ChatConsole
            bot={activeBot}
            messages={messages[activeBot.id] || []}
            onSendMessage={handleSendMessage}
            onUpdateBotModel={handleUpdateBotModel}
            downloadedModels={downloadedModels}
            onOpenModelsLibrary={() => setActiveTab('models')}
            onClearThread={() =>
              setMessages((prev) => ({
                ...prev,
                [activeBot.id]: INITIAL_MESSAGES[activeBot.id] || [],
              }))
            }
            onTriggerBotRun={() => handleTriggerBotRun(activeBot.id)}
            onSpawnLoop={handleSpawnLoopTask}
            faceState={faceState}
            onTriggerScreenSnap={handleScreenSnap}
            onToggleVoice={handleToggleVoice}
            isVoiceActive={isVoiceActive}
            onOpenDiffModal={(task) => setSelectedDiffTask(task)}
            pendingTask={pendingDiffTask}
            language={language}
            smoothMode={smoothMode}
            privacyShieldEnabled={appSettings.privacyShieldEnabled}
            showTimestamps={appSettings.showTimestamps}
          />
        )}

        {activeTab === 'fleet' && (
          <BotFleetManager
            bots={bots}
            activeBot={activeBot}
            tasks={tasks}
            onSelectBot={(bot) => {
              setActiveBotId(bot.id);
              setActiveTab('chat');
            }}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onToggleBotStatus={(botId) => {
              setBots((prev) =>
                prev.map((b) =>
                  b.id === botId
                    ? { ...b, status: b.status === 'active' || b.status === 'running' ? 'paused' : 'active' }
                    : b
                )
              );
            }}
            onTriggerBotRun={handleTriggerBotRun}
            onCloneBot={handleCloneBot}
            onDeleteBot={handleDeleteBot}
            onBatchSetStatus={(status) => {
              setBots((prev) => prev.map((b) => ({ ...b, status })));
            }}
            language={language}
            smoothMode={smoothMode}
          />
        )}

        {activeTab === 'tasks' && (
          <BackgroundTaskManager
            tasks={tasks}
            onOpenDiffModal={(task) => setSelectedDiffTask(task)}
            onClearDoneTasks={() => {
              setTasks((prev) => prev.filter((tk) => tk.status !== 'done'));
            }}
            onTogglePauseTask={handleTogglePauseTask}
            onSpawnLoopTask={handleSpawnLoopTask}
            onDismissTask={(taskId) => {
              setTasks((prev) => prev.filter((tk) => tk.id !== taskId));
            }}
            onRerunTask={(task) => {
              const rerun: BackgroundTask = {
                ...task,
                id: `task-${Date.now()}`,
                progress: 12,
                status: 'running',
                isPaused: false,
                startedAt: language === 'ar' ? 'الآن' : 'Just now',
              };
              setTasks((prev) => [rerun, ...prev]);
            }}
            onBatchPauseLoops={(paused) => {
              setTasks((prev) => prev.map((tk) => (tk.isLoop ? { ...tk, isPaused: paused } : tk)));
            }}
            language={language}
          />
        )}

        {activeTab === 'models' && (
          <ModelsLibraryManager
            language={language}
            rigProfile={rigProfile}
            onUpdateRigProfile={setRigProfile}
            downloadedModels={downloadedModels}
            onUpdateDownloadedModels={setDownloadedModels}
            activeLocalModelId={activeLocalModelId}
            onActivateLocalModel={handleActivateLocalModel}
            onCreateBotWithModel={(dm) => {
              setPreselectedLocalModel(dm);
              setIsCreateModalOpen(true);
            }}
          />
        )}
      </main>

      {/* Modals & Overlays */}
      <CommandPaletteModal
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        bots={bots}
        activeBot={activeBot}
        pendingTask={pendingDiffTask}
        language={language}
        theme={theme}
        islandTransparent={appSettings.islandTransparent}
        onSelectBotAndChat={(bot) => {
          setActiveBotId(bot.id);
          setActiveTab('chat');
        }}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenCreateBot={() => setIsCreateModalOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onToggleIsland={handleToggleFloatingIsland}
        onToggleIslandTransparency={() =>
          setAppSettings((prev) => ({ ...prev, islandTransparent: !prev.islandTransparent }))
        }
        onTriggerScreenSnap={handleScreenSnap}
        onToggleVoice={handleToggleVoice}
        onSpawnLoop={handleSpawnLoopTask}
        onOpenDiff={(task) => setSelectedDiffTask(task)}
        onCycleTheme={handleCycleTheme}
      />

      <CreateBotModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setPreselectedLocalModel(null);
          setIsCreateModalOpen(false);
        }}
        onSaveBot={(newBot) => {
          setBots((prev) => [newBot, ...prev]);
          setActiveBotId(newBot.id);
          if (newBot.localModelId) {
            setActiveLocalModelId(newBot.localModelId);
          }
          setActiveTab('chat');
        }}
        downloadedModels={downloadedModels}
        preselectedLocalModel={preselectedLocalModel}
        onOpenModelsLibrary={() => setActiveTab('models')}
        language={language}
        smoothMode={smoothMode}
      />

      <DiffModal
        isOpen={!!selectedDiffTask}
        task={selectedDiffTask}
        onClose={() => setSelectedDiffTask(null)}
        onApprove={handleApproveDiff}
        onReject={handleRejectDiff}
        language={language}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        language={language}
        onSelectLanguage={setLanguage}
        theme={theme}
        onSelectTheme={setTheme}
        smoothMode={smoothMode}
        onToggleSmoothMode={() => setSmoothMode(!smoothMode)}
        settings={appSettings}
        onUpdateSettings={setAppSettings}
        onResetSettings={() => {
          setAppSettings({ ...DEFAULT_APP_SETTINGS, hotkeys: { ...DEFAULT_APP_SETTINGS.hotkeys } });
          setTheme('dark');
          setSmoothMode(true);
        }}
        onClearHistory={() => setTasks([])}
        onClearMessages={() => setMessages(INITIAL_MESSAGES)}
        onImportBackup={(data) => {
          if (Array.isArray(data.bots)) setBots(data.bots as Bot[]);
          if (Array.isArray(data.tasks)) setTasks(data.tasks as BackgroundTask[]);
        }}
        onOpenGuide={() => setIsGuideOpen(true)}
        botsCount={bots.length}
        tasksCount={tasks.length}
      />

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        language={language}
        smoothMode={smoothMode}
      />
    </div>
  );
}

export default App;
