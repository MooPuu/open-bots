import React, { useState } from 'react';
import type { BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import {
  CheckCircle2,
  ShieldAlert,
  Clock,
  RefreshCw,
  FolderSync,
  Play,
  Pause,
  Repeat,
  Search,
  X,
  Trash2,
  RotateCcw,
  Activity,
  XCircle,
} from 'lucide-react';

interface BackgroundTaskManagerProps {
  tasks: BackgroundTask[];
  onOpenDiffModal: (task: BackgroundTask) => void;
  onClearDoneTasks: () => void;
  onTogglePauseTask?: (taskId: string) => void;
  onSpawnLoopTask?: () => void;
  onDismissTask?: (taskId: string) => void;
  onRerunTask?: (task: BackgroundTask) => void;
  onBatchPauseLoops?: (paused: boolean) => void;
  language?: Language;
}

export const BackgroundTaskManager: React.FC<BackgroundTaskManagerProps> = ({
  tasks,
  onOpenDiffModal,
  onClearDoneTasks,
  onTogglePauseTask,
  onSpawnLoopTask,
  onDismissTask,
  onRerunTask,
  onBatchPauseLoops,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];
  const isAr = language === 'ar';

  const [filter, setFilter] = useState<'all' | 'running' | 'loops' | 'approvals' | 'done'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const runningCount = tasks.filter((tk) => tk.status === 'running' && !tk.isPaused).length;
  const loopTasksCount = tasks.filter((tk) => tk.isLoop).length;
  const pendingApprovalsCount = tasks.filter((tk) => tk.status === 'needs-approval').length;
  const completedCount = tasks.filter((tk) => tk.status === 'done').length;
  const anyLoopRunning = tasks.some((tk) => tk.isLoop && !tk.isPaused);

  const q = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'running' && (task.status !== 'running' || task.isPaused)) return false;
    if (filter === 'loops' && !task.isLoop) return false;
    if (filter === 'approvals' && task.status !== 'needs-approval') return false;
    if (filter === 'done' && task.status !== 'done') return false;

    if (!q) return true;
    return (
      task.title.toLowerCase().includes(q) ||
      task.botName.toLowerCase().includes(q) ||
      task.description.toLowerCase().includes(q) ||
      (task.outputSummary || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col h-full bg-transparent transition-colors duration-200 overflow-hidden">
      {/* Studio Top Header */}
      <div className="px-5 py-4 border-b border-theme bg-theme-elevated/45 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <FolderSync className="w-4 h-4" />
            </div>
            <h2 className="text-base md:text-lg font-bold text-theme-primary tracking-tight">
              {t.backgroundAgentTasks}
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input text-cyan-400 font-mono border border-theme">
              {runningCount} Running
            </span>
          </div>
          <p className="text-[11px] text-theme-muted mt-0.5">{t.backgroundTasksSubtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {loopTasksCount > 0 && onBatchPauseLoops && (
            <button
              type="button"
              onClick={() => onBatchPauseLoops(anyLoopRunning)}
              className="flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 liquid-glass-pill text-theme-secondary hover:text-theme-primary cursor-pointer"
            >
              {anyLoopRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isAr ? 'إيقاف الحلقات' : 'Pause Loops'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? 'استئناف الحلقات' : 'Resume Loops'}</span>
                </>
              )}
            </button>
          )}

          {onSpawnLoopTask && (
            <button
              type="button"
              onClick={onSpawnLoopTask}
              className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 transition-all hover:scale-102 cursor-pointer"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>+ New Loop Task</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClearDoneTasks}
            className="text-xs font-medium text-theme-secondary hover:text-theme-primary px-3.5 py-2 liquid-glass-pill cursor-pointer"
          >
            {t.clearCompleted}
          </button>
        </div>
      </div>

      {/* Scrollable Operations Workspace */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        {/* Live Operations Telemetry Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'قيد التشغيل الآن' : 'Active Jobs'}
              </div>
              <div className="text-lg font-bold text-cyan-400 mt-0.5">{runningCount}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-cyan-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'حلقات ذاتية مستمرة' : 'Continuous Loops'}
              </div>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">{loopTasksCount}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-emerald-400">
              <Repeat className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'بانتظار الموافقة' : 'Needs Approval'}
              </div>
              <div className="text-lg font-bold text-amber-400 mt-0.5">{pendingApprovalsCount}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-amber-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 rounded-3xl liquid-glass-surface flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                {isAr ? 'مكتملة بنجاح' : 'Completed'}
              </div>
              <div className="text-lg font-bold text-theme-primary mt-0.5">{completedCount}</div>
            </div>
            <div className="w-9 h-9 liquid-glass-circle text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Search & Filter Chips Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-3xl liquid-glass-surface">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في سجل المهام والنتائج...' : 'Filter tasks by title, bot, or output...'}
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

          <div className="flex items-center gap-1 overflow-x-auto liquid-glass-segment">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === 'all'
                  ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                  : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              All Tasks ({tasks.length})
            </button>

            <button
              type="button"
              onClick={() => setFilter('loops')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === 'loops'
                  ? 'liquid-glass-active-pill text-cyan-300 font-semibold'
                  : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              <RefreshCw className="w-3 h-3 text-cyan-400" />
              <span>Continuous Loops ({loopTasksCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('approvals')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === 'approvals'
                  ? 'liquid-glass-active-pill text-amber-300 font-semibold'
                  : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              <ShieldAlert className="w-3 h-3 text-amber-400" />
              <span>Pending Approvals ({pendingApprovalsCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('done')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === 'done'
                  ? 'liquid-glass-active-pill text-emerald-300 font-semibold'
                  : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>

        {/* Task Queue Cards */}
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="p-10 text-center text-theme-muted border border-dashed border-theme rounded-3xl space-y-2">
              <FolderSync className="w-8 h-8 mx-auto opacity-40 text-theme-muted" />
              <p className="text-xs">
                {isAr ? 'لا توجد مهام مطابقة في هذا العرض.' : 'No background tasks match this filter.'}
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const isPending = task.status === 'needs-approval';
              const isFailed = task.status === 'failed';
              const isRunning = task.status === 'running' && !task.isPaused;
              const isLoop = !!task.isLoop;

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-3xl liquid-glass-surface transition-all ${
                    isPending
                      ? '!border-amber-500/50 !bg-amber-500/10'
                      : isFailed
                      ? '!border-rose-500/40 !bg-rose-500/5'
                      : isLoop || isRunning
                      ? '!border-cyan-500/35 hover:!border-cyan-500/55'
                      : 'hover:border-theme-hover'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div
                        className={`p-2.5 rounded-2xl shrink-0 mt-0.5 border ${
                          isPending
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            : isFailed
                            ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                            : isLoop
                            ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                            : isRunning
                            ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                            : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {isPending ? (
                          <ShieldAlert className="w-4 h-4" />
                        ) : isFailed ? (
                          <XCircle className="w-4 h-4" />
                        ) : isLoop || isRunning ? (
                          <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs sm:text-sm font-bold text-theme-primary">{task.title}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input text-emerald-400 border border-theme font-mono">
                            {task.botName}
                          </span>

                          {isLoop && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono flex items-center gap-1">
                              <Repeat className="w-2.5 h-2.5" />
                              <span>
                                Cycle #{task.loopIterationCount || 1} • {task.loopIntervalSeconds || 30}s
                              </span>
                            </span>
                          )}

                          {task.isPaused && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                              Paused
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-theme-secondary mt-1">{task.description}</p>

                        {task.loopCondition && (
                          <div className="text-[10px] text-cyan-400/90 font-mono mt-1">
                            Exit rule: {task.loopCondition}
                          </div>
                        )}

                        {task.outputSummary && (
                          <div className="mt-2.5 p-2.5 rounded-xl bg-theme-input border border-theme text-[11px] text-theme-secondary font-mono">
                            <span className="text-emerald-400 select-none">▸ </span>
                            {task.outputSummary}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Action Controls */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto shrink-0 gap-2">
                      <span className="text-[10px] text-theme-muted font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.startedAt}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isRunning && !isPending && (
                          <span className="text-xs text-cyan-400 font-mono font-bold px-2 py-0.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                            {task.progress}%
                          </span>
                        )}

                        {isLoop && onTogglePauseTask && (
                          <button
                            type="button"
                            onClick={() => onTogglePauseTask(task.id)}
                            className="px-2.5 py-1.5 rounded-xl border border-theme bg-theme-surface hover:bg-theme-input text-xs font-medium text-theme-secondary hover:text-theme-primary transition-colors flex items-center gap-1 cursor-pointer"
                            title={task.isPaused ? t.resumeLoop : t.pauseLoop}
                          >
                            {task.isPaused ? (
                              <>
                                <Play className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Resume</span>
                              </>
                            ) : (
                              <>
                                <Pause className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Pause</span>
                              </>
                            )}
                          </button>
                        )}

                        {!isLoop && (task.status === 'done' || task.status === 'failed') && onRerunTask && (
                          <button
                            type="button"
                            onClick={() => onRerunTask(task)}
                            title={isAr ? 'إعادة تشغيل المهمة' : 'Re-run task'}
                            className="p-1.5 rounded-xl border border-theme bg-theme-surface hover:bg-theme-input text-theme-muted hover:text-emerald-400 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {isPending && (
                          <button
                            type="button"
                            onClick={() => onOpenDiffModal(task)}
                            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all hover:scale-102 cursor-pointer"
                          >
                            {t.reviewDiff}
                          </button>
                        )}

                        {onDismissTask && (
                          <button
                            type="button"
                            onClick={() => onDismissTask(task.id)}
                            title={isAr ? 'إزالة من القائمة' : 'Remove task'}
                            className="p-1.5 rounded-xl border border-transparent hover:border-theme text-theme-muted hover:text-rose-400 hover:bg-theme-surface transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Animated Progress Bar */}
                  {isRunning && (
                    <div className="w-full h-1.5 bg-theme-input rounded-full overflow-hidden mt-3 border border-theme/40">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isLoop ? 'bg-gradient-to-r from-cyan-500 to-emerald-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
