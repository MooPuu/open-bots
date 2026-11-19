import React from 'react';
import type { Bot, BackgroundTask } from '../types';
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
}

export const BotFleetManager: React.FC<BotFleetManagerProps> = ({
  bots,
  activeBot,
  tasks,
  onSelectBot,
  onOpenCreateModal,
  onToggleBotStatus,
  onTriggerBotRun,
}) => {
  return (
    <div className="flex flex-col h-full bg-neutral-950 p-6 space-y-6 overflow-y-auto">
      {/* Top Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            Your Bot Fleet
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Manage your general ambient companion, single-task micro-bots, and multi-stage workflow conductors.
          </p>
        </div>
        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Create New Bot
        </button>
      </div>

      {/* Grid of Bots */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bots.map((bot) => {
          const isSelected = bot.id === activeBot.id;
          const botTasks = tasks.filter((t) => t.botId === bot.id);
          const hasRunningTask = botTasks.some((t) => t.status === 'running');

          return (
            <div
              key={bot.id}
              className={`p-5 rounded-3xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'border-neutral-700 bg-neutral-900 shadow-2xl'
                  : 'border-neutral-800/80 bg-neutral-900/40 hover:border-neutral-700/80 hover:bg-neutral-900/60'
              }`}
            >
              {/* Active Badge */}
              {isSelected && (
                <div className="absolute top-3 right-4 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-mono font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active in Pill
                </div>
              )}

              <div>
                {/* Header: Face + Title */}
                <div className="flex items-start gap-4">
                  <div
                    onClick={() => onSelectBot(bot)}
                    className="cursor-pointer transition-transform hover:scale-105"
                  >
                    <GrokBotFace
                      state={hasRunningTask ? 'thinking' : 'idle'}
                      style={bot.faceStyle}
                      accentColor={bot.accentColor}
                      size="md"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3
                        onClick={() => onSelectBot(bot)}
                        className="text-base font-semibold text-neutral-100 hover:text-emerald-400 cursor-pointer truncate"
                      >
                        {bot.name}
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 font-mono">
                        {bot.type}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {bot.tagline}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-1 italic line-clamp-1">
                      "{bot.personality}"
                    </p>
                  </div>
                </div>

                {/* Badges / Triggers & Tools */}
                <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-neutral-800/60">
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-950 text-[11px] text-neutral-300 font-mono border border-neutral-800/60">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>{bot.triggerDetail || bot.trigger}</span>
                  </div>

                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-950 text-[11px] text-neutral-400 border border-neutral-800/60">
                    <Cpu className="w-3 h-3 text-amber-400" />
                    <span>{bot.model.replace('-claude', '').replace('-gpt', '')}</span>
                  </div>

                  <div className="ml-auto text-[11px] text-neutral-500 font-mono">
                    {bot.taskCount || 0} runs
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-neutral-800/60">
                <button
                  onClick={() => onSelectBot(bot)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-neutral-800 text-neutral-200'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
                  }`}
                >
                  {isSelected ? 'Chatting' : 'Make Active'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleBotStatus(bot.id)}
                    title={bot.status === 'active' ? 'Pause Bot' : 'Activate Bot'}
                    className="p-2 text-neutral-400 hover:text-white rounded-xl hover:bg-neutral-800 transition-colors"
                  >
                    {bot.status === 'active' || bot.status === 'running' ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </button>

                  <button
                    onClick={() => onTriggerBotRun(bot.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Run Now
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
