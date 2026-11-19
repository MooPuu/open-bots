import React, { useState, useRef, useEffect } from 'react';
import type { Bot, BackgroundTask, BotFaceState } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { GrokBotFace } from './GrokBotFace';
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

  // Pointer Drag Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Don't drag if clicking buttons or dropdown
    if ((e.target as HTMLElement).closest('button, input, select, [role="button"]')) {
      return;
    }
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

  return (
    <div
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`fixed z-50 select-none touch-none transition-shadow ${
        isDragging ? 'cursor-grabbing scale-102 opacity-95 shadow-2xl' : 'cursor-grab'
      }`}
    >
      {/* Dynamic Draggable Island Container with Full Theme Support */}
      <div className="flex items-center gap-2 px-2.5 py-1.5 bg-theme-pill backdrop-blur-xl border border-theme rounded-full shadow-theme hover:border-theme-hover transition-all">
        
        {/* Drag Handle Grip */}
        <div
          title="Drag anywhere on your screen"
          className="text-theme-muted hover:text-theme-primary px-0.5 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </div>

        {/* Bot Selector Pill with Click-to-Open Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 pr-1.5 text-left rounded-full hover:bg-theme-elevated/80 p-0.5 transition-colors focus:outline-none"
            title="Click to switch bot"
          >
            <GrokBotFace
              state={pendingApprovalTask ? 'alert' : isVoiceActive ? 'speaking' : faceState}
              style={activeBot.faceStyle}
              accentColor={activeBot.accentColor}
              size="sm"
              smoothMode={smoothMode}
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
        {!pendingApprovalTask && runningTasks.length > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs">
            <Cpu className="w-3.5 h-3.5 animate-spin" />
            <span className="text-[11px]">{runningTasks.length} {t.tasksRunning}</span>
          </div>
        )}

        {/* Quick Ambient Action Buttons */}
        <div className="flex items-center gap-1">
          {/* Push to talk voice */}
          <button
            onClick={onToggleVoice}
            title={isVoiceActive ? t.voiceListening : t.pushToTalk}
            className={`p-1.5 rounded-full transition-all ${
              isVoiceActive
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                : 'text-theme-muted hover:text-theme-primary hover:bg-theme-elevated'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          {/* Screen Snap */}
          <button
            onClick={onTriggerScreenSnap}
            title={t.snapScreen}
            className="p-1.5 text-theme-muted hover:text-theme-primary hover:bg-theme-elevated rounded-full transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Expand to Full Command Center */}
          <button
            onClick={onOpenCenter}
            title={t.expandCommand}
            className="flex items-center gap-1 pl-2 pr-2.5 py-1 bg-theme-elevated hover:bg-theme-input text-theme-primary text-xs rounded-full border border-theme transition-colors font-medium ml-1 shadow-sm"
          >
            <Maximize2 className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] font-mono text-theme-muted">{t.altSpace}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
