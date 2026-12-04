import React, { useEffect } from 'react';
import type { BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { ShieldAlert, Check, X, FileCode, ShieldCheck, History, GitCompare } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DiffModalProps {
  task: BackgroundTask | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (taskId: string) => void;
  onReject: (taskId: string) => void;
  language?: Language;
}

export const DiffModal: React.FC<DiffModalProps> = ({
  task,
  isOpen,
  onClose,
  onApprove,
  onReject,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!isOpen || !task) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, task, onClose]);

  if (!isOpen || !task || !task.diffData) return null;

  const lines = task.diffData.preview.split('\n');
  const addedCount = lines.filter((l) => l.startsWith('+')).length || task.diffData.additions;
  const removedCount = lines.filter((l) => l.startsWith('-')).length || task.diffData.deletions || 0;

  const handleApprove = () => {
    confetti({
      particleCount: 65,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/70 backdrop-blur-lg animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl liquid-glass-surface rounded-3xl overflow-hidden transition-colors duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-theme bg-theme-elevated/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-theme-primary">{t.humanInTheLoop}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono border border-amber-500/30">
                  SANDBOX STAGED
                </span>
              </div>
              <p className="text-[11px] text-theme-muted mt-0.5">
                {t.triggeredBy} <span className="text-amber-400 font-semibold">{task.botName}</span> • {t.zeroDataLoss}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 liquid-glass-circle text-theme-muted hover:text-theme-primary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs text-theme-primary">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-theme-primary">{task.title}</h4>
              <p className="text-xs text-theme-muted mt-0.5">{task.description}</p>
            </div>
            <span className="text-[10px] px-2 py-1 rounded-lg bg-theme-elevated border border-theme font-mono text-theme-muted flex items-center gap-1 shrink-0">
              <History className="w-3 h-3 text-cyan-400" />
              snap-{task.id.slice(-4)}
            </span>
          </div>

          {/* Target File / Path Header */}
          <div className="rounded-2xl border border-theme overflow-hidden bg-theme-input">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-theme-elevated border-b border-theme font-mono">
              <div className="flex items-center gap-2 min-w-0">
                <FileCode className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate text-theme-primary font-semibold">{task.diffData.file}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] shrink-0">
                <GitCompare className="w-3 h-3 text-theme-muted" />
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/25">
                  +{addedCount}
                </span>
                {removedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-400 font-semibold border border-rose-500/25">
                    -{removedCount}
                  </span>
                )}
              </div>
            </div>

            {/* Line-Numbered Diff Viewer */}
            <div className="p-3 font-mono text-[11px] overflow-x-auto max-h-56 space-y-0.5">
              {lines.map((line, idx) => {
                const isAdd = line.startsWith('+');
                const isSub = line.startsWith('-');
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 py-1 px-2 rounded-lg ${
                      isAdd
                        ? 'bg-emerald-500/10 text-emerald-300'
                        : isSub
                        ? 'bg-rose-500/10 text-rose-300'
                        : 'text-theme-secondary'
                    }`}
                  >
                    <span className="w-5 text-right select-none text-theme-muted opacity-60 shrink-0">
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre-wrap break-all font-medium">{line}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[11px] text-theme-secondary bg-emerald-500/5 p-3 rounded-2xl border border-emerald-500/20">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.temporarySnapshot}</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-theme-elevated/80 border-t border-theme">
          <span className="text-[10px] font-mono text-theme-muted hidden sm:inline">
            Zero-destructive sandbox • Instant 1-click undo
          </span>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={handleReject}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {t.rejectAndAbort}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/20 transition-all hover:scale-102 active:scale-98 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              {t.approveAndExecute}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
