import { useState, useEffect } from 'react';
import type { Bot, BackgroundTask, ChatMessage, BotFaceState } from './types';
import type { Language, Theme } from './i18n/translations';
import { TRANSLATIONS } from './i18n/translations';
import { INITIAL_BOTS, INITIAL_TASKS, INITIAL_MESSAGES } from './data/initialBots';
import { GrokBotFace } from './components/GrokBotFace';
import { FloatingIsland } from './components/FloatingIsland';
import { ChatConsole } from './components/ChatConsole';
import { BotFleetManager } from './components/BotFleetManager';
import { BackgroundTaskManager } from './components/BackgroundTaskManager';
import { CreateBotModal } from './components/CreateBotModal';
import { DiffModal } from './components/DiffModal';
import { SettingsModal } from './components/SettingsModal';
import { 
  MessageSquare, 
  Layers, 
  FolderSync, 
  Settings, 
  Maximize2, 
  Minimize2, 
  Plus
} from 'lucide-react';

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

  const t = TRANSLATIONS[language];

  // Core Data States
  const [bots, setBots] = useState<Bot[]>(INITIAL_BOTS);
  const [activeBot, setActiveBot] = useState<Bot>(INITIAL_BOTS[0]);
  const [tasks, setTasks] = useState<BackgroundTask[]>(INITIAL_TASKS);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  
  // UI States
  const [faceState, setFaceState] = useState<BotFaceState>('idle');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isCenterExpanded, setIsCenterExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<'chat' | 'fleet' | 'tasks'>('chat');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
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

  // Sync Smooth mode
  useEffect(() => {
    localStorage.setItem('openbots_smooth', String(smoothMode));
  }, [smoothMode]);

  // Background task progress simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.status === 'running') {
            const nextProgress = Math.min(100, t.progress + 6);
            if (nextProgress === 100) {
              return {
                ...t,
                progress: 100,
                status: 'done',
                outputSummary: language === 'ar' ? 'اكتملت دورة العمل الخلفية بنجاح.' : 'Automated background cycle completed successfully.',
              };
            }
            return { ...t, progress: nextProgress };
          }
          return t;
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, [language]);

  // Global Hotkey simulation: Alt + Space toggles command center
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setIsCenterExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle sending a message in chat
  const handleSendMessage = (text: string) => {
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

    // Face reaction: Thinking
    setFaceState('thinking');

    // Simulate AI response stream
    setTimeout(() => {
      setFaceState('speaking');

      let replyText = language === 'ar' 
        ? `استلمت طلبك: "${text}". جارٍ معالجة السياق في الخلفية.`
        : `I've received your request: "${text}". Processing background context now.`;
      
      let suggestedActions: string[] = [];

      if (text.toLowerCase().includes('screen') || text.toLowerCase().includes('شاشة')) {
        replyText = language === 'ar'
          ? `📸 تم التقاط الشاشة وتحليل النافذة النشطة! لم يتم رصد أي أخطاء. هل تريد استخراج النصوص أو الأكواد البرمجية؟`
          : `📸 Screen snapshot captured! I analyzed your active window. No security anomalies detected. Would you like me to extract code or text from it?`;
        suggestedActions = language === 'ar' 
          ? ['استخراج النص عبر OCR محلي', 'تلخيص الأكواد الظاهرة'] 
          : ['Extract text via local OCR', 'Summarize code on screen'];
      } else if (text.toLowerCase().includes('diff') || text.toLowerCase().includes('تعديل') || text.toLowerCase().includes('موافقة')) {
        replyText = language === 'ar'
          ? `لديك مهمة واحدة في قائمة الانتظار للموافقة على تنظيم 4 ملفات في مجلد التنزيلات. انقر على "مراجعة التغييرات" للمتابعة بأمان.`
          : `Janitor has 1 task waiting for approval to sort 4 files in your Downloads folder. Click "Review Diff" to proceed safely.`;
        suggestedActions = [t.reviewDiff];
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

      // Settle face back to idle
      setTimeout(() => {
        setFaceState('idle');
      }, 2000);
    }, 1100);
  };

  // Screen snap trigger
  const handleScreenSnap = () => {
    setFaceState('thinking');
    setTimeout(() => {
      setFaceState('success');
      handleSendMessage(language === 'ar' ? 'افحص محتوى الشاشة الحالي.' : 'Analyze my current screen context.');
      setTimeout(() => setFaceState('idle'), 1800);
    }, 800);
  };

  // Voice toggle
  const handleToggleVoice = () => {
    if (!isVoiceActive) {
      setIsVoiceActive(true);
      setFaceState('listening');
      setTimeout(() => {
        setIsVoiceActive(false);
        handleSendMessage(language === 'ar' ? 'لخص جدول مهام اليوم وافحص الملفات الجديدة.' : 'Summarize my morning schedule and check new files.');
      }, 3200);
    } else {
      setIsVoiceActive(false);
      setFaceState('idle');
    }
  };

  // Diff approval
  const handleApproveDiff = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'done',
              outputSummary: language === 'ar' 
                ? 'تمت الموافقة! نُقلت 4 ملفات إلى مجلد Documents/Receipts و Dev/Tools.'
                : 'Approved! 4 files organized into Documents/Receipts and Dev/Tools.',
            }
          : t
      )
    );
    setFaceState('success');
    setTimeout(() => setFaceState('idle'), 2400);
  };

  const handleRejectDiff = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'failed',
              outputSummary: language === 'ar'
                ? 'تم رفض الإجراء. لم يتم تعديل أي ملف في جهازك.'
                : 'Action rejected by user. No files were modified.',
            }
          : t
      )
    );
  };

  // Trigger manual run for a bot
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

    setTasks((prev) => [newTask, ...prev]);
    setActiveTab('tasks');
  };

  const pendingDiffTask = tasks.find((t) => t.status === 'needs-approval');

  return (
    <div className="relative w-screen h-screen flex flex-col overflow-hidden font-sans select-none bg-theme-app text-theme-primary transition-colors duration-200">
      
      {/* 1. Ambient Floating Dynamic Island (Draggable anywhere) */}
      <FloatingIsland
        activeBot={activeBot}
        allBots={bots}
        tasks={tasks}
        faceState={faceState}
        onSelectBot={(bot) => {
          setActiveBot(bot);
          setActiveTab('chat');
        }}
        onOpenCenter={() => setIsCenterExpanded(!isCenterExpanded)}
        onOpenDiffModal={(task) => setSelectedDiffTask(task)}
        onTriggerScreenSnap={handleScreenSnap}
        onToggleVoice={handleToggleVoice}
        isVoiceActive={isVoiceActive}
        language={language}
        smoothMode={smoothMode}
      />

      {/* 2. Minimized Desktop State */}
      {!isCenterExpanded && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="flex flex-col items-center max-w-sm space-y-3">
            <GrokBotFace
              state={faceState}
              style={activeBot.faceStyle}
              accentColor={activeBot.accentColor}
              size="lg"
              smoothMode={smoothMode}
            />
            <h1 className="text-xl font-bold tracking-tight text-theme-primary">
              {t.runningSilently}
            </h1>
            <p className="text-xs text-theme-muted leading-relaxed">
              {t.monitoringBackground}
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsCenterExpanded(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-theme-surface hover:bg-theme-elevated text-xs font-semibold text-theme-primary border border-theme transition-all shadow-theme hover:scale-105"
              >
                <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.openCommandCenter}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Compact Command Center Modal */}
      {isCenterExpanded && (
        <div className="flex-1 flex pt-14 p-3 md:p-5 overflow-hidden">
          <div className="w-full max-w-4xl mx-auto flex bg-theme-surface border border-theme rounded-3xl shadow-theme overflow-hidden transition-colors duration-200">
            
            {/* Left Sidebar Navigation */}
            <div className="w-56 border-r rtl:border-r-0 rtl:border-l border-theme bg-theme-elevated/70 p-3.5 flex flex-col justify-between shrink-0">
              <div className="space-y-3.5">
                {/* Brand / Logo */}
                <div className="flex items-center gap-2.5 px-1 py-0.5">
                  <GrokBotFace
                    state="idle"
                    style={activeBot.faceStyle}
                    accentColor={activeBot.accentColor}
                    size="sm"
                    smoothMode={smoothMode}
                  />
                  <div>
                    <h1 className="text-xs font-bold tracking-tight text-theme-primary">
                      {t.appName}
                    </h1>
                    <span className="text-[9px] text-emerald-400 font-mono">
                      {t.appSubtitle}
                    </span>
                  </div>
                </div>

                {/* Primary Nav Tabs */}
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveTab('chat')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      activeTab === 'chat'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-sm font-semibold'
                        : 'text-theme-secondary hover:bg-theme-surface hover:text-theme-primary'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate">{t.activeChat}</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('fleet')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      activeTab === 'fleet'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-sm font-semibold'
                        : 'text-theme-secondary hover:bg-theme-surface hover:text-theme-primary'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{t.botFleet}</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-theme-input text-theme-muted font-mono border border-theme">
                      {bots.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('tasks')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      activeTab === 'tasks'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-sm font-semibold'
                        : 'text-theme-secondary hover:bg-theme-surface hover:text-theme-primary'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FolderSync className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t.backgroundTasks}</span>
                    </div>
                    {pendingDiffTask && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    )}
                  </button>
                </div>

                {/* Quick Add Bot Button */}
                <div className="pt-1">
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme text-xs font-semibold text-theme-primary transition-all hover:scale-102"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate">{t.createSpecialist}</span>
                  </button>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="space-y-1.5 pt-3 border-t border-theme">
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-theme-secondary hover:text-theme-primary hover:bg-theme-surface transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate">{t.settingsAndKeys}</span>
                </button>

                <button
                  onClick={() => setIsCenterExpanded(false)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[11px] text-theme-muted hover:text-theme-primary transition-colors"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="truncate">{t.minimizeToPill}</span>
                </button>
              </div>
            </div>

            {/* Right Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden bg-theme-surface">
              {activeTab === 'chat' && (
                <ChatConsole
                  bot={activeBot}
                  messages={messages[activeBot.id] || []}
                  onSendMessage={handleSendMessage}
                  faceState={faceState}
                  onTriggerScreenSnap={handleScreenSnap}
                  onToggleVoice={handleToggleVoice}
                  isVoiceActive={isVoiceActive}
                  onOpenDiffModal={(task) => setSelectedDiffTask(task)}
                  pendingTask={pendingDiffTask}
                  language={language}
                  smoothMode={smoothMode}
                />
              )}

              {activeTab === 'fleet' && (
                <BotFleetManager
                  bots={bots}
                  activeBot={activeBot}
                  tasks={tasks}
                  onSelectBot={(bot) => {
                    setActiveBot(bot);
                    setActiveTab('chat');
                  }}
                  onOpenCreateModal={() => setIsCreateModalOpen(true)}
                  onToggleBotStatus={(botId) => {
                    setBots((prev) =>
                      prev.map((b) =>
                        b.id === botId
                          ? { ...b, status: b.status === 'active' ? 'paused' : 'active' }
                          : b
                      )
                    );
                  }}
                  onTriggerBotRun={handleTriggerBotRun}
                  language={language}
                  smoothMode={smoothMode}
                />
              )}

              {activeTab === 'tasks' && (
                <BackgroundTaskManager
                  tasks={tasks}
                  onOpenDiffModal={(task) => setSelectedDiffTask(task)}
                  onClearDoneTasks={() => {
                    setTasks((prev) => prev.filter((t) => t.status !== 'done'));
                  }}
                  language={language}
                />
              )}
            </div>

          </div>
        </div>
      )}

      {/* 4. Modals */}
      <CreateBotModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveBot={(newBot) => {
          setBots((prev) => [newBot, ...prev]);
          setActiveBot(newBot);
          setActiveTab('chat');
        }}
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
        onClearHistory={() => setTasks([])}
      />

    </div>
  );
}

export default App;
