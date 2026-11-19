import React from 'react';
import type { BackgroundTask } from '../types';
import { ShieldAlert, Check, X, FileCode, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DiffModalProps {
  task: BackgroundTask | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (taskId: string) => void;
  onReject: (taskId: string) => void;
}

export const DiffModal: React.FC<DiffModalProps> = ({
  task,
  isOpen,
  onClose,
  onApprove,
  onReject,
}) => {
  if (!isOpen || !task || !task.diffData) return null;

  const handleApprove = () => {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00FFA3', '#00D8F6', '#FFB800'],
    });
    onApprove(task.id);
    onClose();
  };

  const handleReject = () => {
    onReject(task.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-neutral-100 flex items-center gap-2">
                Human-in-the-Loop Approval Required
              </h3>
              <p className="text-xs text-neutral-400">
                Triggered by <span className="text-amber-400 font-medium">{task.botName}</span> • Zero data loss protection
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-100 rounded-xl hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div>
            <h4 className="text-sm font-medium text-neutral-200">{task.title}</h4>
            <p className="text-xs text-neutral-400 mt-1">{task.description}</p>
          </div>

          {/* Target File / Path Info */}
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-neutral-950 border border-neutral-800/80 text-xs font-mono text-neutral-300">
            <FileCode className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="truncate">{task.diffData.file}</span>
            <div className="ml-auto flex items-center gap-2 text-[10px]">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold">
                +{task.diffData.additions} items
              </span>
            </div>
          </div>

          {/* Diff Preview Box */}
          <div className="rounded-2xl bg-neutral-950 border border-neutral-800/80 p-4 font-mono text-xs overflow-x-auto max-h-52">
            <pre className="text-neutral-300 leading-relaxed whitespace-pre-wrap">
              {task.diffData.preview.split('\n').map((line, idx) => {
                const isAdd = line.startsWith('+');
                const isSub = line.startsWith('-');
                return (
                  <div
                    key={idx}
                    className={`py-0.5 px-1.5 rounded ${
                      isAdd
                        ? 'bg-emerald-500/10 text-emerald-300'
                        : isSub
                        ? 'bg-rose-500/10 text-rose-300'
                        : 'text-neutral-400'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </pre>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-neutral-500 bg-neutral-950/60 p-3 rounded-xl border border-neutral-800/50">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>A temporary snapshot will be stored in <code className="text-neutral-300 font-mono">.openbot/history</code>. You can undo this action with one click at any time.</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-neutral-950/60 border-t border-neutral-800">
          <button
            onClick={handleReject}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
            Reject & Abort
          </button>
          <button
            onClick={handleApprove}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Approve & Execute Action
          </button>
        </div>
      </div>
    </div>
  );
};
