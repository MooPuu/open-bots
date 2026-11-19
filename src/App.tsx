import { useState, useEffect } from 'react';
import type { Bot, BackgroundTask, ChatMessage, BotFaceState } from './types';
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
                outputSummary: 'Automated background cycle completed successfully.',
              };
            }
            return { ...t, progress: nextProgress };
          }
          return t;
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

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
      timestamp: 'Just now',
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

      let replyText = `I've received your request: "${text}". Processing background context now.`;
      let suggestedActions: string[] = [];

      if (text.toLowerCase().includes('screen') || text.toLowerCase().includes('analyze')) {
        replyText = `📸 Screen snapshot captured! I analyzed your active window. No security anomalies detected. Would you like me to extract code or text from it?`;
        suggestedActions = ['Extract text via local OCR', 'Summarize code on screen'];
      } else if (text.toLowerCase().includes('diff') || text.toLowerCase().includes('task')) {
        replyText = `Janitor has 1 task waiting for approval to sort 4 files in your Downloads folder. Click "Review Diff" to proceed safely.`;
        suggestedActions = ['Review file diff'];
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        botId: activeBot.id,
        sender: 'bot',
        text: replyText,
        timestamp: 'Just now',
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
    }, 1200);
  };

  // Screen snap trigger
  const handleScreenSnap = () => {
    setFaceState('thinking');
    setTimeout(() => {
      setFaceState('success');
      handleSendMessage('Analyze my current screen context.');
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
        handleSendMessage('Summarize my morning schedule and check new files.');
      }, 3500);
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
              outputSummary: 'Approved! 4 files organized into Documents/Receipts and Dev/Tools.',
            }
          : t
      )
    );
    setFaceState('success');
    setTimeout(() => setFaceState('idle'), 2500);
  };

  const handleRejectDiff = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'failed',
              outputSummary: 'Action rejected by user. No files were modified.',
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
      title: `Manual execution: ${targetBot.name}`,
      description: `Triggered background cycle for ${targetBot.tagline}`,
      progress: 10,
      status: 'running',
      startedAt: 'Just now',
    };

    setTasks((prev) => [newTask, ...prev]);
    setActiveTab('tasks');
  };

  const pendingDiffTask = tasks.find((t) => t.status === 'needs-approval');

  return (
    <div className="relative w-screen h-screen bg-neutral-950 text-neutral-100 flex flex-col overflow-hidden font-sans select-none">
      
      {/* 1. Ambient Floating Dynamic Island (Always present at the top) */}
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
      />

      {/* 2. Main Background Desktop Workspace Preview (when minimized) */}
      {!isCenterExpanded && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-neutral-950">
          <div className="flex flex-col items-center max-w-md space-y-4">
            <GrokBotFace
              state={faceState}
              style={activeBot.faceStyle}
              accentColor={activeBot.accentColor}
              size="lg"
            />
            <h1 className="text-2xl font-bold tracking-tight text-neutral-100">
              Open Bots is Running Silently
            </h1>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Your ambient copilot <span className="text-emerald-400 font-semibold">{activeBot.name}</span> and {bots.length - 1} specialist bots are monitoring background triggers.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setIsCenterExpanded(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-100 border border-neutral-700/80 transition-all shadow-xl hover:scale-105"
              >
                <Maximize2 className="w-4 h-4 text-emerald-400" />
                Open Command Center (Alt + Space)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Expanded Command Center Modal / Window */}
      {isCenterExpanded && (
        <div className="flex-1 flex pt-18 p-4 md:p-6 overflow-hidden">
          <div className="w-full max-w-5xl mx-auto flex bg-neutral-900/90 backdrop-blur-2xl border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden shadow-black/90">
            
            {/* Left Sidebar Navigation */}
            <div className="w-64 border-r border-neutral-800/80 bg-neutral-950/60 p-4 flex flex-col justify-between shrink-0">
              <div className="space-y-4">
                {/* Brand / Logo */}
                <div className="flex items-center gap-3 px-2 py-1">
                  <GrokBotFace
                    state="idle"
                    style={activeBot.faceStyle}
                    accentColor={activeBot.accentColor}
                    size="sm"
                  />
                  <div>
                    <h1 className="text-sm font-bold tracking-tight text-neutral-100">
                      Open Bots
                    </h1>
                    <span className="text-[10px] text-emerald-400 font-mono">
                      FOSS Ambient Suite
                    </span>
                  </div>
                </div>

                {/* Primary Nav Tabs */}
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveTab('chat')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${
                      activeTab === 'chat'
                        ? 'bg-neutral-800 text-white shadow-md'
                        : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 text-emerald-400" />
                    <span>Active Bot Chat</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('fleet')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${
                      activeTab === 'fleet'
                        ? 'bg-neutral-800 text-white shadow-md'
                        : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      <span>Bot Fleet</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-900 text-neutral-400 font-mono">
                      {bots.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('tasks')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${
                      activeTab === 'tasks'
                        ? 'bg-neutral-800 text-white shadow-md'
                        : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FolderSync className="w-4 h-4 text-amber-400" />
                      <span>Background Tasks</span>
                    </div>
                    {pendingDiffTask && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    )}
                  </button>
                </div>

                {/* Quick Add Bot Button */}
                <div className="pt-2">
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-neutral-800/80 hover:bg-neutral-700/80 border border-neutral-700/60 text-xs font-semibold text-neutral-200 transition-all hover:scale-102"
                  >
                    <Plus className="w-4 h-4 text-emerald-400" />
                    Create Specialist Bot
                  </button>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="space-y-2 pt-4 border-t border-neutral-800/80">
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings & API Keys</span>
                </button>

                <button
                  onClick={() => setIsCenterExpanded(false)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Minimize to Pill</span>
                </button>
              </div>
            </div>

            {/* Right Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden bg-neutral-950">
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
                />
              )}

              {activeTab === 'tasks' && (
                <BackgroundTaskManager
                  tasks={tasks}
                  onOpenDiffModal={(task) => setSelectedDiffTask(task)}
                  onClearDoneTasks={() => {
                    setTasks((prev) => prev.filter((t) => t.status !== 'done'));
                  }}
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
      />

      <DiffModal
        isOpen={!!selectedDiffTask}
        task={selectedDiffTask}
        onClose={() => setSelectedDiffTask(null)}
        onApprove={handleApproveDiff}
        onReject={handleRejectDiff}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

    </div>
  );
}

export default App;
