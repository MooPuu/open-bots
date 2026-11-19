import React from 'react';
import type { Bot, BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { GrokBotFace } from './GrokBotFace';
import { Plus, Play, Pause, Cpu, Clock, Layers } from 'lucide-react';

interface BotFleetManagerProps {
  bots: Bot[];
  activeBot: Bot;
  tasks: BackgroundTask[];
  onSelectBot: (bot: Bot) => void;
  onOpenCreateModal: () => void;
  onToggleBotStatus: (botId: string) => void;
  onTriggerBotRun: (botId: string) => void;
  language?: Language;
  smoothMode?: boolean;
}

export const BotFleetManager: React.FC<BotFleetManagerProps> = ({
  bots,
  activeBot,
  tasks,
  onSelectBot,
  onOpenCreateModal,
  onToggleBotStatus,
  onTriggerBotRun,
  language = 'en',
  smoothMode = true,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="flex flex-col h-full p-4 md:p-5 space-y-4 overflow-y-auto bg-theme-surface transition-colors duration-200">
      {/* Top Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base md:text-lg font-bold text-theme-primary flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            {t.yourBotFleet}
          </h2>
          <p className="text-[11px] text-theme-muted mt-0.5">
            {t.botFleetSubtitle}
          </p>
        </div>
        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[3]" />
          <span>{t.createNewBot}</span>
        </button>
      </div>

      {/* Grid of Bots */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {bots.map((bot) => {
          const isSelected = bot.id === activeBot.id;
          const botTasks = tasks.filter((t) => t.botId === bot.id);
          const hasRunningTask = botTasks.some((t) => t.status === 'running');

          return (
            <div
              key={bot.id}
              className={`p-4 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'border-emerald-500 bg-theme-elevated shadow-theme ring-1 ring-emerald-500/30'
                  : 'border-theme bg-theme-surface hover:border-theme-hover hover:bg-theme-elevated/60'
              }`}
            >
              {/* Active Badge */}
              {isSelected && (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-mono font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {t.pillRunning}
                </div>
              )}

              <div>
                {/* Header: Face + Title */}
                <div className="flex items-start gap-3">
                  <div
                    onClick={() => onSelectBot(bot)}
                    className="cursor-pointer transition-transform hover:scale-105 shrink-0"
                  >
                    <GrokBotFace
                      state={hasRunningTask ? 'thinking' : 'idle'}
                      style={bot.faceStyle}
                      accentColor={bot.accentColor}
                      size="md"
                      smoothMode={smoothMode}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3
                        onClick={() => onSelectBot(bot)}
                        className="text-sm font-semibold text-theme-primary hover:text-emerald-400 cursor-pointer truncate"
                      >
                        {bot.name}
                      </h3>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-theme-input text-theme-muted font-mono border border-theme">
                        {bot.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-theme-secondary truncate mt-0.5">
                      {bot.tagline}
                    </p>
                    <p className="text-[10px] text-theme-muted mt-1 italic line-clamp-1">
                      "{bot.personality}"
                    </p>
                  </div>
                </div>

                {/* Badges / Triggers & Tools */}
                <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5 border-t border-theme">
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-theme-input text-[10px] text-theme-primary font-mono border border-theme">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>{bot.triggerDetail || bot.trigger}</span>
                  </div>

                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-theme-input text-[10px] text-theme-secondary border border-theme">
                    <Cpu className="w-3 h-3 text-amber-400" />
                    <span>{bot.model.replace('-claude', '').replace('-gpt', '')}</span>
                  </div>

                  <div className="ml-auto text-[10px] text-theme-muted font-mono">
                    {bot.taskCount || 0} {t.runs}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-theme">
                <button
                  onClick={() => onSelectBot(bot)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-theme-input text-theme-primary border border-theme'
                      : 'text-theme-secondary hover:text-theme-primary hover:bg-theme-elevated'
                  }`}
                >
                  {isSelected ? t.chatting : t.makeActive}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onToggleBotStatus(bot.id)}
                    title={bot.status === 'active' ? t.pause : t.activate}
                    className="p-1.5 text-theme-secondary hover:text-theme-primary rounded-lg hover:bg-theme-input border border-theme transition-colors"
                  >
                    {bot.status === 'active' || bot.status === 'running' ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </button>

                  <button
                    onClick={() => onTriggerBotRun(bot.id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold transition-colors shadow-sm"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{t.runNow}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
