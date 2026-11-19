import React from 'react';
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
  Layers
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

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 transition-all duration-300">
      {/* Compact Dynamic Island Container */}
      <div className="flex items-center gap-2.5 px-3 py-1.5 bg-neutral-900/90 backdrop-blur-xl border border-neutral-800/80 rounded-full shadow-2xl shadow-black/80 hover:border-neutral-700/80 transition-all">
        
        {/* Animated Bot Avatar with dropdown selector */}
        <div className="relative group cursor-pointer">
          <div className="flex items-center gap-2 pr-1">
            <GrokBotFace
              state={pendingApprovalTask ? 'alert' : isVoiceActive ? 'speaking' : faceState}
              style={activeBot.faceStyle}
              accentColor={activeBot.accentColor}
              size="sm"
              smoothMode={smoothMode}
            />
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-semibold text-neutral-100 leading-tight flex items-center gap-1.5">
                {activeBot.name}
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: activeBot.accentColor }} />
              </span>
              <span className="text-[9px] text-neutral-400 font-mono">
                {activeBot.type === 'general' ? t.pillCompanion : activeBot.type}
              </span>
            </div>
          </div>

          {/* Quick Bot Switcher Dropdown on Hover */}
          <div className="absolute top-full left-0 mt-2 hidden group-hover:flex flex-col w-52 p-2 bg-neutral-900/95 backdrop-blur-2xl border border-neutral-800 rounded-2xl shadow-2xl z-50">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 px-2 py-1 flex items-center justify-between">
              <span>{t.botFleet}</span>
              <Layers className="w-3 h-3" />
            </span>
            {allBots.map((b) => (
              <button
                key={b.id}
                onClick={() => onSelectBot(b)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors ${
                  b.id === activeBot.id
                    ? 'bg-neutral-800 text-white font-medium'
                    : 'text-neutral-400 hover:bg-neutral-800/60 hover:text-neutral-200'
                }`}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: b.accentColor }}
                />
                <span className="truncate">{b.name}</span>
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 font-mono">
                  {b.type === 'general' ? 'Gen' : 'Task'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Vertical divider */}
        <div className="w-[1px] h-5 bg-neutral-800" />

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
                : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          {/* Screen Snap */}
          <button
            onClick={onTriggerScreenSnap}
            title={t.snapScreen}
            className="p-1.5 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 rounded-full transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Expand to Full Command Center */}
          <button
            onClick={onOpenCenter}
            title={t.expandCommand}
            className="flex items-center gap-1 pl-2 pr-2.5 py-1 bg-neutral-800/80 hover:bg-neutral-700/80 text-neutral-200 text-xs rounded-full border border-neutral-700/50 transition-colors font-medium ml-1"
          >
            <Maximize2 className="w-3 h-3 text-neutral-400" />
            <span className="text-[10px] font-mono text-neutral-400">{t.altSpace}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
