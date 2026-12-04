import React, { useState, useRef, useEffect } from 'react';
import type { Bot, BackgroundTask, BotFaceState } from '../types';
import type { Language, Theme } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { BotFace } from './BotFace';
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

interface FloatingIslandProps {
  activeBot: Bot;
  allBots: Bot[];
  tasks: BackgroundTask[];
  faceState: BotFaceState;
  onSelectBot: (bot: Bot) => void;
  onOpenCenter: () => void;
  onOpenDiffModal: (task: BackgroundTask) => void;
  onTriggerScreenSnap: () => void;
  onToggleVoice: () => void;
  isVoiceActive: boolean;
  language?: Language;
  smoothMode?: boolean;
  theme?: Theme;
  transparent?: boolean;
  glassOpacity?: number;
  showRunningCount?: boolean;
  eyeTrackingEnabled?: boolean;
  expandShortcutLabel?: string;
}

export const FloatingIsland: React.FC<FloatingIslandProps> = ({
  activeBot,
  allBots,
  tasks,
  faceState,
  onSelectBot,
  onOpenCenter,
  onOpenDiffModal,
  onTriggerScreenSnap,
  onToggleVoice,
  isVoiceActive,
  language = 'en',
  smoothMode = true,
  theme = 'dark',
  transparent = false,
  glassOpacity = 35,
  showRunningCount = true,
  eyeTrackingEnabled = true,
  expandShortcutLabel,
}) => {
  const t = TRANSLATIONS[language];
  const pendingApprovalTask = tasks.find((t) => t.status === 'needs-approval');
  const runningTasks = tasks.filter((t) => t.status === 'running');

  // Click-to-toggle dropdown state (does NOT disappear on hover gap!)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('pointerdown', handleClickOutside);
    }
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, [isDropdownOpen]);

  // Draggable Anywhere Position State
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem('openbots_island_pos');
      if (saved) return JSON.parse(saved);
    } catch {}
    const initialX = typeof window !== 'undefined' ? Math.max(16, (window.innerWidth - 390) / 2) : 200;
    return { x: initialX, y: 12 };
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Update position boundary on window resize
  useEffect(() => {
    const handleResize = () => {
      setPos((prev) => {
        const maxX = Math.max(10, window.innerWidth - 200);
        const maxY = Math.max(10, window.innerHeight - 60);
        return {
          x: Math.min(prev.x, maxX),
          y: Math.min(prev.y, maxY),
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pointer Drag Handlers (ONLY on the dots handle)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragOffsetRef.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const newX = Math.max(8, Math.min(window.innerWidth - 160, e.clientX - dragOffsetRef.current.x));
    const newY = Math.max(8, Math.min(window.innerHeight - 56, e.clientY - dragOffsetRef.current.y));
    setPos({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        localStorage.setItem('openbots_island_pos', JSON.stringify(pos));
      } catch {}
    }
  };

  const pillSurfaceStyle: React.CSSProperties = transparent
    ? {
        backgroundColor:
          theme === 'light'
            ? `rgba(255, 255, 255, ${glassOpacity / 100})`
            : `rgba(12, 16, 24, ${glassOpacity / 100})`,
        backdropFilter: 'blur(24px) saturate(185%)',
        WebkitBackdropFilter: 'blur(24px) saturate(185%)',
        boxShadow:
          'inset 0 1.5px 0 rgba(255,255,255,0.38), inset 0 -1px 0 rgba(0,0,0,0.28), 0 18px 40px -10px rgba(0,0,0,0.55)',
      }
    : {
        backgroundColor: 'var(--theme-pill-bg)',
      };

  return (
    <div
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className={`fixed z-50 select-none transition-shadow ${
        isDragging ? 'scale-102 opacity-95 shadow-2xl' : ''
      }`}
    >
      {/* Dynamic Draggable Liquid Glass Island Capsule */}
      <div
        style={pillSurfaceStyle}
        className={`flex items-center gap-2 px-3 py-1.5 liquid-glass-pill transition-all ${
          transparent
            ? 'border-white/30 hover:border-emerald-400/60'
            : 'border-theme hover:border-theme-hover'
        }`}
      >
        
        {/* Drag Handle Grip (ONLY these dots drag the island as requested in blue square) */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          title="Drag anywhere on your screen"
          className="flex items-center justify-center p-1.5 -ml-1 text-theme-muted hover:text-emerald-400 hover:bg-emerald-500/20 active:bg-emerald-500/30 rounded-lg cursor-grab active:cursor-grabbing transition-all select-none touch-none group"
        >
          <GripVertical className="w-3.5 h-3.5 pointer-events-none group-hover:scale-110 group-active:scale-95 transition-transform" />
        </div>

        {/* Bot Selector Pill with Click-to-Open Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 pr-1.5 text-left rounded-full hover:bg-theme-elevated/80 p-0.5 transition-colors focus:outline-none"
            title="Click to switch bot"
          >
            <BotFace
              state={pendingApprovalTask ? 'alert' : isVoiceActive ? 'speaking' : faceState}
              modelDesign={activeBot.modelDesign || 'model-1'}
              style={activeBot.faceStyle}
              accentColor={activeBot.accentColor}
              size="sm"
              smoothMode={smoothMode}
              interactive={eyeTrackingEnabled}
            />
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

          {/* Persistent Click-Opened Dropdown Menu (Will NOT close when moving mouse!) */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-1.5 flex flex-col w-56 p-2 bg-theme-surface/98 backdrop-blur-2xl border border-theme rounded-2xl shadow-theme z-50 animate-in fade-in zoom-in-95 duration-150">
              <span className="text-[10px] font-mono uppercase tracking-wider text-theme-muted px-2 py-1 flex items-center justify-between border-b border-theme/60 mb-1">
                <span>{t.botFleet}</span>
                <Layers className="w-3 h-3 text-emerald-400" />
              </span>
              <div className="space-y-1 max-h-56 overflow-y-auto">
                {allBots.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onSelectBot(b);
                      setIsDropdownOpen(false);
                    }}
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

        {/* Pending Approval Badge (Diff Card Prompt) */}
        {pendingApprovalTask && (
          <button
            onClick={() => onOpenDiffModal(pendingApprovalTask)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium hover:bg-amber-500/25 transition-all animate-pulse"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="text-[11px] truncate max-w-[120px]">{t.diffApprovalRequired}</span>
          </button>
        )}

        {/* Running Tasks Badge */}
        {!pendingApprovalTask && showRunningCount && runningTasks.length > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs">
            <Cpu className="w-3.5 h-3.5 animate-spin" />
            <span className="text-[11px]">{runningTasks.length} {t.tasksRunning}</span>
          </div>
        )}

        {/* Quick Ambient Action Buttons (ExodeUI Round + Capsule Glass) */}
        <div className="flex items-center gap-1.5">
          {/* Push to talk voice */}
          <button
            onClick={onToggleVoice}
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
            onClick={onTriggerScreenSnap}
            title={t.snapScreen}
            className="w-7 h-7 flex items-center justify-center liquid-glass-circle text-theme-secondary hover:text-theme-primary transition-all cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Expand to Full Command Center */}
          <button
            onClick={onOpenCenter}
            title={t.expandCommand}
            className="flex items-center gap-1 pl-2.5 pr-3 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-theme-primary text-xs rounded-full transition-all font-semibold ml-0.5 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] font-mono text-theme-primary">{expandShortcutLabel || t.altSpace}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
