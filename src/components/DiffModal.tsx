import React from 'react';
import type { BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { ShieldAlert, Check, X, FileCode, ShieldCheck } from 'lucide-react';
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
  if (!isOpen || !task || !task.diffData) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-theme-surface border border-theme rounded-3xl shadow-theme overflow-hidden transition-colors duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-theme bg-theme-elevated/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-theme-primary flex items-center gap-2">
                {t.humanInTheLoop}
              </h3>
              <p className="text-[11px] text-theme-muted">
                {t.triggeredBy} <span className="text-amber-400 font-medium">{task.botName}</span> • {t.zeroDataLoss}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-theme-muted hover:text-theme-primary rounded-xl hover:bg-theme-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-3.5 text-xs text-theme-primary">
          <div>
            <h4 className="text-xs font-medium text-theme-primary">{task.title}</h4>
            <p className="text-[11px] text-theme-muted mt-0.5">{task.description}</p>
          </div>

          {/* Target File / Path Info */}
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-theme-input border border-theme font-mono text-theme-primary">
            <FileCode className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">{task.diffData.file}</span>
            <div className="ml-auto flex items-center gap-2 text-[10px]">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                +{task.diffData.additions} items
              </span>
            </div>
          </div>

          {/* Diff Preview Box */}
          <div className="rounded-xl bg-theme-input border border-theme p-3.5 font-mono text-xs overflow-x-auto max-h-48">
            <pre className="text-theme-primary leading-relaxed whitespace-pre-wrap">
              {task.diffData.preview.split('\n').map((line, idx) => {
                const isAdd = line.startsWith('+');
                const isSub = line.startsWith('-');
                return (
                  <div
                    key={idx}
                    className={`py-0.5 px-1.5 rounded ${
                      isAdd
                        ? 'bg-emerald-500/10 text-emerald-400 font-semibold'
                        : isSub
                        ? 'bg-rose-500/10 text-rose-400 font-semibold'
                        : 'text-theme-muted'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </pre>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-theme-muted bg-theme-elevated p-2.5 rounded-xl border border-theme">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.temporarySnapshot}</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-theme-elevated/70 border-t border-theme">
          <button
            onClick={handleReject}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-theme-secondary hover:text-theme-primary hover:bg-theme-surface transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            {t.rejectAndAbort}
          </button>
          <button
            onClick={handleApprove}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            {t.approveAndExecute}
          </button>
        </div>
      </div>
    </div>
  );
};
