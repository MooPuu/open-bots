import React from 'react';
import type { BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { 
  CheckCircle2, 
  ShieldAlert, 
  Clock, 
  RefreshCw,
  FolderSync
} from 'lucide-react';

interface BackgroundTaskManagerProps {
  tasks: BackgroundTask[];
  onOpenDiffModal: (task: BackgroundTask) => void;
  onClearDoneTasks: () => void;
  language?: Language;
}

export const BackgroundTaskManager: React.FC<BackgroundTaskManagerProps> = ({
  tasks,
  onOpenDiffModal,
  onClearDoneTasks,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="flex flex-col h-full p-4 md:p-5 space-y-4 overflow-y-auto bg-theme-surface transition-colors duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base md:text-lg font-bold text-theme-primary flex items-center gap-2">
            <FolderSync className="w-4 h-4 text-cyan-400" />
            {t.backgroundAgentTasks}
          </h2>
          <p className="text-[11px] text-theme-muted mt-0.5">
            {t.backgroundTasksSubtitle}
          </p>
        </div>
        <button
          onClick={onClearDoneTasks}
          className="text-xs text-theme-secondary hover:text-theme-primary px-3 py-1 rounded-xl hover:bg-theme-elevated border border-theme transition-colors"
        >
          {t.clearCompleted}
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {tasks.map((task) => {
          const isPending = task.status === 'needs-approval';
          const isRunning = task.status === 'running';

          return (
            <div
              key={task.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                isPending
                  ? 'border-amber-500/40 bg-amber-500/10 shadow-md shadow-amber-500/10'
                  : isRunning
                  ? 'border-cyan-500/30 bg-theme-elevated/80'
                  : 'border-theme bg-theme-elevated/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      isPending
                        ? 'bg-amber-500/20 text-amber-400'
                        : isRunning
                        ? 'bg-cyan-500/20 text-cyan-400 animate-spin'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {isPending ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : isRunning ? (
                      <RefreshCw className="w-4 h-4" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-theme-primary">
                        {task.title}
                      </h4>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-theme-input text-theme-muted border border-theme font-mono">
                        {task.botName}
                      </span>
                    </div>
                    <p className="text-[11px] text-theme-muted mt-0.5">
                      {task.description}
                    </p>

                    {task.outputSummary && (
                      <div className="mt-2 p-2 rounded-xl bg-theme-input border border-theme text-[11px] text-theme-secondary font-mono">
                        {task.outputSummary}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Action / Status */}
                <div className="flex flex-col items-end shrink-0 gap-1.5">
                  <span className="text-[10px] text-theme-muted font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.startedAt}
                  </span>

                  {isPending && (
                    <button
                      onClick={() => onOpenDiffModal(task)}
                      className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs shadow-md shadow-amber-500/20 transition-all hover:scale-105"
                    >
                      {t.reviewDiff}
                    </button>
                  )}

                  {isRunning && (
                    <span className="text-xs text-cyan-400 font-mono font-semibold">
                      {task.progress}%
                    </span>
                  )}
                </div>
              </div>

              {/* Progress bar for running tasks */}
              {isRunning && (
                <div className="w-full h-1 bg-theme-input rounded-full overflow-hidden mt-2.5">
                  <div
                    className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
