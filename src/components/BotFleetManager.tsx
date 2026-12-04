import React, { useState } from 'react';
import type { Bot, BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { BotFace } from './BotFace';
import {
  Plus,
  Play,
  Pause,
  Cpu,
  Clock,
  Layers,
  RefreshCw,
  Search,
  X,
  LayoutGrid,
  List,
  Copy,
  Trash2,
  MessageSquare,
  Wrench,
  Activity,
  Zap,
  Sparkles,
} from 'lucide-react';

interface BotFleetManagerProps {
  bots: Bot[];
  activeBot: Bot;
  tasks: BackgroundTask[];
  onSelectBot: (bot: Bot) => void;
  onOpenCreateModal: () => void;
  onToggleBotStatus: (botId: string) => void;
  onTriggerBotRun: (botId: string) => void;
  onCloneBot?: (bot: Bot) => void;
  onDeleteBot?: (botId: string) => void;
  onBatchSetStatus?: (status: 'active' | 'paused') => void;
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
  onCloneBot,
  onDeleteBot,
  onBatchSetStatus,
  language = 'en',
  smoothMode = true,
}) => {
  const t = TRANSLATIONS[language];
  const isAr = language === 'ar';

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'active' | 'general' | 'single-task' | 'multi-task' | 'loops'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  const activeCount = bots.filter((b) => b.status === 'active' || b.status === 'running').length;
  const loopBotsCount = bots.filter((b) => b.isLoop || b.trigger === 'loop').length;
  const totalRunsCount = bots.reduce((sum, b) => sum + (b.taskCount || 0), 0);

  const q = searchQuery.trim().toLowerCase();
  const filteredBots = bots.filter((bot) => {
    if (typeFilter === 'active' && bot.status === 'paused') return false;
    if (typeFilter === 'general' && bot.type !== 'general') return false;
    if (typeFilter === 'single-task' && bot.type !== 'single-task') return false;
    if (typeFilter === 'multi-task' && bot.type !== 'multi-task') return false;
    if (typeFilter === 'loops' && !bot.isLoop && bot.trigger !== 'loop') return false;

    if (!q) return true;
    return (
      bot.name.toLowerCase().includes(q) ||
      bot.tagline.toLowerCase().includes(q) ||
      bot.personality.toLowerCase().includes(q) ||
      bot.model.toLowerCase().includes(q) ||
      bot.tools.some((tool) => tool.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex flex-col h-full bg-transparent transition-colors duration-200 overflow-hidden">
      {/* Top Studio Header */}
      <div className="px-5 py-4 border-b border-theme bg-theme-elevated/45 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Layers className="w-4 h-4" />
            </div>
            <h2 className="text-base md:text-lg font-bold text-theme-primary tracking-tight">
              {t.yourBotFleet}
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input text-emerald-400 font-mono border border-theme">
              {bots.length} Agents
            </span>
          </div>
          <p className="text-[11px] text-theme-muted mt-0.5">{t.botFleetSubtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onBatchSetStatus && (
            <div className="hidden sm:flex items-center gap-1 liquid-glass-segment">
              <button
                type="button"
                onClick={() => onBatchSetStatus('active')}
                className="px-3 py-1 rounded-full text-[11px] font-medium text-theme-secondary hover:text-emerald-400 hover:bg-theme-surface transition-colors cursor-pointer"
                title="Activate all fleet agents"
              >
                {isAr ? 'تفعيل الكل' : 'Resume All'}
              </button>
              <button
                type="button"
                onClick={() => onBatchSetStatus('paused')}
                className="px-3 py-1 rounded-full text-[11px] font-medium text-theme-secondary hover:text-amber-400 hover:bg-theme-surface transition-colors cursor-pointer"
                title="Pause all fleet agents"
              >
                {isAr ? 'إيقاف الكل' : 'Pause All'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold rounded-full shadow-lg shadow-emerald-500/20 transition-all hover:scale-102 active:scale-98 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>{t.createNewBot}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Content Workspace */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        {/* Telemetry KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'إجمالي الأسطول' : 'Total Fleet'}
              </div>
              <div className="text-lg font-bold text-theme-primary mt-0.5">{bots.length}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'وكلاء نشطون' : 'Active Online'}
              </div>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">
                {activeCount} <span className="text-xs font-normal text-theme-muted">/ {bots.length}</span>
              </div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-cyan-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'وكلاء التكرار المستمر' : 'Loop Specialists'}
              </div>
              <div className="text-lg font-bold text-cyan-400 mt-0.5">{loopBotsCount}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-purple-400">
              <RefreshCw className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'إجمالي العمليات المنجزة' : 'Total Executions'}
              </div>
              <div className="text-lg font-bold text-amber-400 mt-0.5">{totalRunsCount}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Search, Filter Chips & Layout Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-3xl liquid-glass-surface">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث باسم البوت، المهمة، أو الأداة...' : 'Filter bots by name, role, tool, or brain...'}
              className="w-full pl-9 pr-7 py-1.5 rounded-full bg-theme-input border border-theme text-xs text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Archetype Filters */}
          <div className="flex items-center gap-1 overflow-x-auto liquid-glass-segment">
            {(
              [
                { id: 'all', label: isAr ? 'الكل' : 'All' },
                { id: 'active', label: isAr ? 'نشط' : 'Active' },
                { id: 'general', label: isAr ? 'شامل' : 'Companion' },
                { id: 'single-task', label: isAr ? 'أحادي المهمة' : 'Single-Task' },
                { id: 'multi-task', label: isAr ? 'متعدد المهام' : 'Workflow' },
                { id: 'loops', label: isAr ? 'حلقات' : 'Loops' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setTypeFilter(chip.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  typeFilter === chip.id
                    ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                    : 'text-theme-secondary hover:text-theme-primary'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Layout Toggle */}
          <div className="flex items-center gap-1 liquid-glass-segment">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Card Grid View"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'liquid-glass-active-pill text-emerald-400' : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              title="Compact List View"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                viewMode === 'compact' ? 'liquid-glass-active-pill text-emerald-400' : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Fleet Cards Grid / List */}
        {filteredBots.length === 0 ? (
          <div className="p-10 rounded-3xl border border-dashed border-theme text-center space-y-2">
            <Layers className="w-8 h-8 text-theme-muted mx-auto opacity-40" />
            <p className="text-xs text-theme-muted">
              {isAr ? 'لا توجد بوتات مطابقة لمعايير البحث.' : 'No specialist bots match your current filter.'}
            </p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 xl:grid-cols-2 gap-4' : 'space-y-2.5'}>
            {filteredBots.map((bot) => {
              const isSelected = bot.id === activeBot.id;
              const botTasks = tasks.filter((tk) => tk.botId === bot.id);
              const hasRunningTask = botTasks.some((tk) => tk.status === 'running' && !tk.isPaused);
              const isActiveStatus = bot.status === 'active' || bot.status === 'running';
              const isCustomBot = bot.id.startsWith('bot-');

              return (
                <div
                  key={bot.id}
                  className={`group rounded-3xl liquid-glass-surface transition-all relative overflow-hidden flex flex-col justify-between ${
                    viewMode === 'compact' ? 'p-3.5 sm:flex-row sm:items-center gap-4' : 'p-4.5'
                  } ${
                    isSelected
                      ? '!border-emerald-500/70 ring-1 ring-emerald-500/25'
                      : 'hover:border-theme-hover'
                  }`}
                >
                  {/* Top Subtle Accent Glow Bar */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-80"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${bot.accentColor}, transparent)`,
                    }}
                  />

                  <div className="flex-1 min-w-0">
                    {/* Header: Interactive BotFace + Identity + Status Pill */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          onClick={() => onSelectBot(bot)}
                          className="cursor-pointer transition-transform hover:scale-105 shrink-0 p-1.5 rounded-2xl bg-theme-surface/80 border border-theme"
                        >
                          <BotFace
                            state={hasRunningTask ? 'thinking' : 'idle'}
                            modelDesign={bot.modelDesign || 'model-1'}
                            style={bot.faceStyle}
                            accentColor={bot.accentColor}
                            size={viewMode === 'compact' ? 'sm' : 'md'}
                            smoothMode={smoothMode}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3
                              onClick={() => onSelectBot(bot)}
                              className="text-sm font-bold text-theme-primary hover:text-emerald-400 cursor-pointer truncate transition-colors"
                            >
                              {bot.name}
                            </h3>
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-theme-input text-theme-muted font-mono border border-theme">
                              {bot.type}
                            </span>
                            {isSelected && (
                              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-mono font-semibold border border-emerald-500/30">
                                {isAr ? 'نشط للمحادثة' : 'Selected'}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-theme-secondary truncate mt-0.5">{bot.tagline}</p>
                          {viewMode === 'grid' && (
                            <p className="text-[11px] text-theme-muted mt-1 line-clamp-1 italic">
                              "{bot.personality}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Status Indicator Pill */}
                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${
                          isActiveStatus
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActiveStatus ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                          }`}
                        />
                        {isActiveStatus ? t.pillRunning : isAr ? 'متوقف' : 'Paused'}
                      </span>
                    </div>

                    {/* Metadata & Tool Chips (Grid Mode) */}
                    {viewMode === 'grid' && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-3.5 pt-3 border-t border-theme/70">
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-theme-input text-[10px] text-theme-primary font-mono border border-theme">
                          <Clock className="w-3 h-3 text-cyan-400" />
                          <span className="truncate max-w-[150px]">{bot.triggerDetail || bot.trigger}</span>
                        </div>

                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-theme-input text-[10px] text-theme-secondary font-mono border border-theme">
                          <Cpu className="w-3 h-3 text-amber-400" />
                          <span>{bot.model}</span>
                        </div>

                        {bot.isLoop && (
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-cyan-500/15 text-[10px] text-cyan-300 font-mono border border-cyan-500/30">
                            <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                            <span>Loop {bot.loopIntervalSeconds || 30}s</span>
                          </div>
                        )}

                        {bot.tools.length > 0 && (
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-theme-surface text-[10px] text-theme-muted font-mono border border-theme">
                            <Wrench className="w-2.5 h-2.5 text-emerald-400" />
                            <span>{bot.tools.length} tools</span>
                          </div>
                        )}

                        <div className="ml-auto text-[10px] text-theme-muted font-mono">
                          {bot.taskCount || 0} {t.runs}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Action Bar */}
                  <div
                    className={`flex items-center justify-between gap-2 ${
                      viewMode === 'grid' ? 'mt-3.5 pt-3 border-t border-theme/70' : 'shrink-0'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectBot(bot)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-theme-surface hover:bg-theme-input text-theme-secondary hover:text-theme-primary border border-theme'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{isSelected ? t.chatting : t.makeActive}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {onCloneBot && (
                        <button
                          type="button"
                          onClick={() => onCloneBot(bot)}
                          title={isAr ? 'نسخ هذا البوت' : 'Clone specialist bot'}
                          className="p-1.5 text-theme-muted hover:text-cyan-400 rounded-xl hover:bg-theme-surface border border-transparent hover:border-theme transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {isCustomBot && onDeleteBot && bots.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteBot(bot.id)}
                          title={isAr ? 'حذف البوت' : 'Remove custom bot'}
                          className="p-1.5 text-theme-muted hover:text-rose-400 rounded-xl hover:bg-theme-surface border border-transparent hover:border-theme transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleBotStatus(bot.id)}
                        title={isActiveStatus ? t.pause : t.activate}
                        className="px-2.5 py-1.5 text-xs font-medium text-theme-secondary hover:text-theme-primary rounded-xl bg-theme-surface hover:bg-theme-input border border-theme transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        {isActiveStatus ? (
                          <>
                            <Pause className="w-3 h-3 text-amber-400" />
                            <span>{t.pause}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 text-emerald-400" />
                            <span>{t.activate}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onTriggerBotRun(bot.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold transition-all shadow-sm cursor-pointer"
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
        )}
      </div>
    </div>
  );
};
