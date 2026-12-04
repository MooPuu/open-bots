import React, { useState, useEffect, useRef } from 'react';
import type { Bot, BackgroundTask, BotFaceState } from '../types';
import type { Language, Theme } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { INITIAL_BOTS, INITIAL_TASKS } from '../data/initialBots';
import { BotFace } from './BotFace';
import { 
  switchToMain, 
  resizeIsland, 
  startNativeDrag,
  resetIslandPosition,
  getCursorPosition,
  isTauri
} from '../services/tauriBridge';
import {
  loadAppSettings,
  matchesHotkey,
  SETTINGS_STORAGE_KEY,
  type AppSettings,
} from '../services/settingsStore';
import { 
  Mic, 
  Camera, 
  Maximize2, 
  ShieldAlert, 
  Cpu, 
  Layers, 
  GripVertical, 
  ChevronDown 
} from 'lucide-react';

export const DesktopIslandApp: React.FC = () => {
  // Load state from localStorage or defaults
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

  const [faceState, setFaceState] = useState<BotFaceState>('idle');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const faceContainerRef = useRef<HTMLDivElement>(null);
  const [desktopCursor, setDesktopCursor] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const voiceTimeoutRef = useRef<any>(null);
  const voiceFinishTimeoutRef = useRef<any>(null);

  // Continuous Desktop-Wide Global Cursor Tracking
  useEffect(() => {
    let isMounted = true;
    let timer: any = null;

    if (isTauri()) {
      timer = setInterval(async () => {
        if (!isMounted) return;
        try {
          const pos = await getCursorPosition();
          if (pos && faceContainerRef.current) {
            const rect = faceContainerRef.current.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const dx = pos.x - centerX;
            const dy = pos.y - centerY;

            // Across the entire screen:
            // Scaled so full gaze range is achieved smoothly across the desktop
            const normX = Math.max(-1, Math.min(1, dx / 400));
            const normY = Math.max(-1, Math.min(1, dy / 280));
            setDesktopCursor({ x: normX, y: normY });
          }
        } catch {
          // ignore
        }
      }, 33);
    } else {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        if (!faceContainerRef.current) return;
        const rect = faceContainerRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const normX = Math.max(-1, Math.min(1, dx / 120));
        const normY = Math.max(-1, Math.min(1, dy / 80));
        setDesktopCursor({ x: normX, y: normY });
      };
      window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
      return () => {
        isMounted = false;
        window.removeEventListener('mousemove', handleGlobalMouseMove);
      };
    }

    return () => {
      isMounted = false;
      if (timer) clearInterval(timer);
    };
  }, []);

  const activeBot = bots.find((b) => b.id === activeBotId) || bots[0] || INITIAL_BOTS[0];
  const t = TRANSLATIONS[language];
  const pendingApprovalTask = tasks.find((t) => t.status === 'needs-approval');
  const runningTasks = tasks.filter((t) => t.status === 'running');

  // Sync document styling for transparent desktop overlay
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.className = `${theme} island-window`;
    document.body.className = 'bg-transparent text-theme-primary overflow-visible select-none font-sans';
    document.body.style.backgroundColor = 'transparent';
    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.style.backgroundColor = 'transparent';
      rootEl.className = 'w-full min-h-screen bg-transparent overflow-visible';
    }
  }, [language, theme]);

  // Listen for storage changes from the main window
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === 'openbots_lang' && e.newValue) setLanguage(e.newValue as Language);
      if (e.key === 'openbots_theme' && e.newValue) setTheme(e.newValue as Theme);
      if (e.key === 'openbots_smooth' && e.newValue) setSmoothMode(e.newValue !== 'false');
      if (e.key === 'openbots_active_bot_id' && e.newValue) setActiveBotId(e.newValue);
      if (e.key === 'openbots_bots' && e.newValue) {
        try { setBots(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'openbots_tasks' && e.newValue) {
        try { setTasks(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === SETTINGS_STORAGE_KEY) {
        setAppSettings(loadAppSettings());
      }
    };
    const handleCustomSettings = () => setAppSettings(loadAppSettings());
    window.addEventListener('storage', handleStorage);
    window.addEventListener('openbots-settings-updated', handleCustomSettings);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('openbots-settings-updated', handleCustomSettings);
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
        resizeIsland(520, 76);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('pointerdown', handleClickOutside);
    }
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, [isDropdownOpen]);

  // Toggle Dropdown with native window height expansion
  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => {
      const next = !prev;
      if (next) {
        resizeIsland(520, 340);
      } else {
        resizeIsland(520, 76);
      }
      return next;
    });
  };

  const handleSelectBot = (bot: Bot) => {
    setActiveBotId(bot.id);
    localStorage.setItem('openbots_active_bot_id', bot.id);
    setIsDropdownOpen(false);
    resizeIsland(520, 76);
  };

  // Sync messages from island into main Command Center chat thread (Record<botId, ChatMessage[]>)
  const appendIslandMessage = (prompt: string, reply: string) => {
    try {
      const raw = localStorage.getItem('openbots_messages');
      const parsed = raw ? JSON.parse(raw) : {};
      const record: Record<string, unknown[]> =
        parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      const thread = Array.isArray(record[activeBot.id]) ? record[activeBot.id] : [];

      const newMsg = {
        id: 'msg-' + Date.now(),
        botId: activeBot.id,
        sender: 'user',
        text: prompt,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      const replyMsg = {
        id: 'msg-' + (Date.now() + 1),
        botId: activeBot.id,
        sender: 'bot',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const updated = {
        ...record,
        [activeBot.id]: [...thread, newMsg, replyMsg],
      };
      localStorage.setItem('openbots_messages', JSON.stringify(updated));
      window.dispatchEvent(new Event('storage'));
    } catch {}
  };

  // Push-to-talk voice in island mode
  const handleToggleVoice = () => {
    if (!isVoiceActive) {
      setIsVoiceActive(true);
      setFaceState('listening');
      voiceTimeoutRef.current = setTimeout(() => {
        setFaceState('speaking');
        voiceFinishTimeoutRef.current = setTimeout(() => {
          setIsVoiceActive(false);
          setFaceState('idle');
          appendIslandMessage(
            '🎙️ Ambient Voice: "Status check on active fleet and background jobs"',
            `All systems nominal. ${activeBot.name} is active in ambient mode. 0 critical errors reported across background tasks.`
          );
        }, 2200);
      }, 2500);
    } else {
      if (voiceTimeoutRef.current) clearTimeout(voiceTimeoutRef.current);
      if (voiceFinishTimeoutRef.current) clearTimeout(voiceFinishTimeoutRef.current);
      setIsVoiceActive(false);
      setFaceState('idle');
    }
  };

  // Screen snap in island mode
  const handleScreenSnap = () => {
    setFaceState('thinking');
    setTimeout(() => {
      setFaceState('success');
      appendIslandMessage(
        '📸 Screen Snap: Analyzed active desktop context',
        `Screen captured and processed. Active window context parsed for ${activeBot.name}. No security issues or blocker anomalies detected.`
      );
      setTimeout(() => setFaceState('idle'), 1800);
    }, 700);
  };

  const handleOpenMain = () => {
    if (!isTauri()) {
      window.location.hash = '';
      return;
    }
    switchToMain();
  };

  // Handle customizable shortcuts in Floating Island
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (matchesHotkey(e, appSettings.hotkeys.toggleCommandCenter)) {
        e.preventDefault();
        switchToMain();
      } else if (matchesHotkey(e, appSettings.hotkeys.snapScreen)) {
        e.preventDefault();
        handleScreenSnap();
      } else if (matchesHotkey(e, appSettings.hotkeys.pushToTalk)) {
        e.preventDefault();
        handleToggleVoice();
      } else if (e.altKey && (e.code === 'KeyR' || e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        resetIslandPosition();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Dedicated Drag Handle (ONLY the dots in the blue square drag the island)
  const handleGripMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    startNativeDrag();
  };

  const pillSurfaceStyle: React.CSSProperties = appSettings.islandTransparent
    ? {
        backgroundColor:
          theme === 'light'
            ? `rgba(255, 255, 255, ${appSettings.islandOpacity / 100})`
            : `rgba(10, 14, 22, ${appSettings.islandOpacity / 100})`,
        backdropFilter: 'blur(24px) saturate(185%)',
        WebkitBackdropFilter: 'blur(24px) saturate(185%)',
        boxShadow:
          'inset 0 1.5px 0 rgba(255,255,255,0.38), inset 0 -1px 0 rgba(0,0,0,0.32), 0 18px 40px -10px rgba(0,0,0,0.55)',
      }
    : {
        backgroundColor: 'var(--theme-pill-bg)',
      };

  return (
    <div 
      className="w-full min-h-screen flex items-start justify-center pt-2 px-2 bg-transparent select-none overflow-visible"
    >
      {/* Floating Dynamic Liquid Glass Island Capsule */}
      <div 
        style={pillSurfaceStyle}
        onMouseMove={(e) => {
          if (!appSettings.islandGlobalEyeTracking || !faceContainerRef.current) return;
          const rect = faceContainerRef.current.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const dx = e.clientX - centerX;
          const dy = e.clientY - centerY;
          const normX = Math.max(-1, Math.min(1, dx / 80));
          const normY = Math.max(-1, Math.min(1, dy / 60));
          setDesktopCursor({ x: normX, y: normY });
        }}
        className={`flex items-center gap-2 px-3 py-1.5 liquid-glass-pill transition-all ${
          appSettings.islandTransparent
            ? 'border-white/30 hover:border-emerald-400/60'
            : 'border-theme hover:border-theme-hover'
        }`}
      >
        {/* Drag Handle Grip (ONLY these dots drag the island as requested in blue square) */}
        <div
          data-tauri-drag-region
          onMouseDown={handleGripMouseDown}
          onDoubleClick={() => resetIslandPosition()}
          title="Drag island across desktop (Double click to center)"
          className="flex items-center justify-center p-1.5 -ml-1 text-theme-muted hover:text-emerald-400 hover:bg-emerald-500/20 active:bg-emerald-500/30 rounded-lg cursor-grab active:cursor-grabbing transition-all select-none group"
        >
          <GripVertical className="w-4 h-4 pointer-events-none group-hover:scale-110 group-active:scale-95 transition-transform" />
        </div>

        {/* Bot Selector Pill with Click-to-Open Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={toggleDropdown}
            className="flex items-center gap-2 pr-1.5 text-left rounded-full hover:bg-theme-elevated/80 p-0.5 transition-colors focus:outline-none"
            title="Click to switch active bot"
          >
            <div ref={faceContainerRef} className="shrink-0 flex items-center justify-center">
              <BotFace
                state={pendingApprovalTask ? 'alert' : isVoiceActive ? 'speaking' : faceState}
                modelDesign={activeBot.modelDesign || 'model-1'}
                style={activeBot.faceStyle}
                accentColor={activeBot.accentColor}
                size="sm"
                smoothMode={smoothMode}
                interactive={appSettings.islandGlobalEyeTracking}
                externalCoord={appSettings.islandGlobalEyeTracking ? desktopCursor : { x: 0, y: 0 }}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-theme-primary leading-tight flex items-center gap-1.5">
                {activeBot.name}
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: activeBot.accentColor }} />
              </span>
              <span className="text-[9px] text-theme-muted font-mono flex items-center gap-1">
                <span>{activeBot.type === 'general' ? t.pillCompanion : activeBot.type}</span>
                <ChevronDown className={`w-2.5 h-2.5 transition-transform ${isDropdownOpen ? 'rotate-180 text-emerald-400' : 'text-theme-muted'}`} />
              </span>
            </div>
          </button>

          {/* Expanded Dropdown Menu */}
          {isDropdownOpen && (
            <div 
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute top-full left-0 mt-2 flex flex-col w-56 p-2 bg-theme-surface/98 backdrop-blur-2xl border border-theme rounded-2xl shadow-theme z-50 animate-in fade-in zoom-in-95 duration-150"
            >
              <span className="text-[10px] font-mono uppercase tracking-wider text-theme-muted px-2 py-1 flex items-center justify-between border-b border-theme/60 mb-1">
                <span>{t.botFleet}</span>
                <Layers className="w-3 h-3 text-emerald-400" />
              </span>
              <div className="space-y-1 max-h-56 overflow-y-auto">
                {bots.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectBot(b)}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors ${
                      b.id === activeBot.id
                        ? 'bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30'
                        : 'text-theme-secondary hover:bg-theme-elevated hover:text-theme-primary'
                    }`}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: b.accentColor }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium">{b.name}</div>
                      <div className="text-[9px] text-theme-muted truncate">{b.tagline}</div>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-theme-input text-theme-muted font-mono border border-theme shrink-0">
                      {b.type === 'general' ? 'Gen' : 'Task'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Vertical divider */}
        <div className="w-[1px] h-5 bg-theme-border" />

        {/* Pending Approval Badge (Switches to main window diff view) */}
        {pendingApprovalTask && (
          <button
            onClick={handleOpenMain}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium hover:bg-amber-500/25 transition-all animate-pulse"
            title="Click to review diff in Command Center"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="text-[11px] truncate max-w-[120px]">{t.diffApprovalRequired}</span>
          </button>
        )}

        {/* Running Tasks Badge */}
        {!pendingApprovalTask && appSettings.islandShowRunningCount && runningTasks.length > 0 && (
          <div 
            onClick={handleOpenMain}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs cursor-pointer hover:bg-cyan-500/20 transition-colors"
            title="Click to open background tasks"
          >
            <Cpu className="w-3.5 h-3.5 animate-spin" />
            <span className="text-[11px]">{runningTasks.length} {t.tasksRunning}</span>
          </div>
        )}

        {/* Quick Ambient Action Buttons (ExodeUI Round + Capsule Glass) */}
        <div className="flex items-center gap-1.5">
          {/* Push to talk voice */}
          <button
            onClick={handleToggleVoice}
            title={isVoiceActive ? t.voiceListening : t.pushToTalk}
            className={`w-7 h-7 flex items-center justify-center rounded-full transition-all cursor-pointer ${
              isVoiceActive
                ? 'bg-red-500/25 text-red-400 border border-red-400/50 animate-pulse'
                : 'liquid-glass-circle text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          {/* Screen Snap */}
          <button
            onClick={handleScreenSnap}
            title={t.snapScreen}
            className="w-7 h-7 flex items-center justify-center liquid-glass-circle text-theme-secondary hover:text-theme-primary transition-all cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Expand to Full Command Center */}
          <button
            onClick={handleOpenMain}
            title={t.expandCommand}
            className="flex items-center gap-1 pl-2.5 pr-3 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-theme-primary text-xs rounded-full transition-all font-semibold ml-0.5 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] font-mono text-theme-primary">{appSettings.hotkeys.toggleCommandCenter}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
