import React from 'react';
import type { BackgroundTask } from '../types';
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
}

export const BackgroundTaskManager: React.FC<BackgroundTaskManagerProps> = ({
  tasks,
  onOpenDiffModal,
  onClearDoneTasks,
}) => {
  return (
    <div className="flex flex-col h-full bg-neutral-950 p-6 space-y-6 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <FolderSync className="w-5 h-5 text-cyan-400" />
            Background Agent Tasks
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Asynchronous automations running silently on your system without interrupting your flow.
          </p>
        </div>
        <button
          onClick={onClearDoneTasks}
          className="text-xs text-neutral-400 hover:text-neutral-200 px-3 py-1.5 rounded-xl hover:bg-neutral-900 border border-neutral-800 transition-colors"
        >
          Clear Completed
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {tasks.map((task) => {
          const isPending = task.status === 'needs-approval';
          const isRunning = task.status === 'running';

          return (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition-all ${
                isPending
                  ? 'border-amber-500/40 bg-amber-500/5 shadow-lg shadow-amber-500/5'
                  : isRunning
                  ? 'border-cyan-500/30 bg-neutral-900/60'
                  : 'border-neutral-800/80 bg-neutral-900/30'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2.5 rounded-2xl shrink-0 mt-0.5 ${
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
                      <h4 className="text-sm font-semibold text-neutral-100">
                        {task.title}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 font-mono">
                        {task.botName}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {task.description}
                    </p>

                    {task.outputSummary && (
                      <div className="mt-2 p-2 rounded-xl bg-neutral-950/80 border border-neutral-800 text-xs text-neutral-300 font-mono">
                        {task.outputSummary}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Action / Status */}
                <div className="flex flex-col items-end shrink-0 gap-2">
                  <span className="text-[10px] text-neutral-500 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.startedAt}
                  </span>

                  {isPending && (
                    <button
                      onClick={() => onOpenDiffModal(task)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs shadow-md shadow-amber-500/20 transition-all hover:scale-105"
                    >
                      Review Diff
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
                <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden mt-3">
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
