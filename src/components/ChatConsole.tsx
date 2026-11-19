import React, { useState, useRef, useEffect } from 'react';
import type { Bot, ChatMessage, BotFaceState, BackgroundTask } from '../types';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { GrokBotFace } from './GrokBotFace';
import { 
  Send, 
  Mic, 
  Camera, 
  Cpu, 
  ShieldAlert
} from 'lucide-react';

interface ChatConsoleProps {
  bot: Bot;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  faceState: BotFaceState;
  onTriggerScreenSnap: () => void;
  onToggleVoice: () => void;
  isVoiceActive: boolean;
  onOpenDiffModal: (task: BackgroundTask) => void;
  pendingTask?: BackgroundTask;
  language?: Language;
  smoothMode?: boolean;
}

export const ChatConsole: React.FC<ChatConsoleProps> = ({
  bot,
  messages,
  onSendMessage,
  faceState,
  onTriggerScreenSnap,
  onToggleVoice,
  isVoiceActive,
  onOpenDiffModal,
  pendingTask,
  language = 'en',
  smoothMode = true,
}) => {
  const t = TRANSLATIONS[language];
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="flex flex-col h-full bg-theme-surface transition-colors duration-200">
      {/* Bot Chat Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-theme bg-theme-elevated/60 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <GrokBotFace
            state={isVoiceActive ? 'speaking' : faceState}
            style={bot.faceStyle}
            accentColor={bot.accentColor}
            size="sm"
            smoothMode={smoothMode}
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-semibold text-theme-primary">{bot.name}</h3>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-theme-input text-theme-muted border border-theme font-mono">
                {bot.type}
              </span>
            </div>
            <p className="text-[10px] text-theme-muted truncate max-w-sm">
              {bot.tagline}
            </p>
          </div>
        </div>

        {/* Model Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-theme-elevated border border-theme text-[11px] font-mono text-theme-secondary">
          <Cpu className="w-3 h-3 text-emerald-400" />
          <span>{bot.model}</span>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[82%] rounded-2xl p-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-emerald-600/20 text-theme-primary rounded-tr-sm border border-emerald-500/40 shadow-sm'
                  : 'bg-theme-elevated text-theme-primary rounded-tl-sm border border-theme shadow-theme'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* Tool action alert if any */}
              {msg.toolAction && (
                <div className="mt-2.5 p-2 rounded-xl bg-theme-input border border-theme font-mono text-[10px] text-theme-secondary flex items-center justify-between">
                  <span>⚡ {msg.toolAction.name}: {msg.toolAction.details}</span>
                  <span className="text-emerald-400 font-semibold">{msg.toolAction.status}</span>
                </div>
              )}

              {/* Suggested Action Chips */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2.5 border-t border-theme">
                  {msg.suggestedActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSendMessage(action)}
                      className="px-2 py-0.5 rounded-lg bg-theme-input hover:bg-theme-surface border border-theme text-[10px] text-theme-secondary hover:text-theme-primary transition-colors"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[9px] text-theme-muted font-mono mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {/* Pending Approval Diff Notification Banner inside Chat */}
        {pendingTask && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <h4 className="text-xs font-semibold text-amber-300">
                  {pendingTask.title}
                </h4>
                <p className="text-[10px] text-theme-muted">
                  {pendingTask.description}
                </p>
              </div>
            </div>
            <button
              onClick={() => onOpenDiffModal(pendingTask)}
              className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shrink-0 shadow-sm"
            >
              {t.reviewDiff}
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="p-3.5 border-t border-theme bg-theme-elevated/40">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t.typeMessagePlaceholder}
            className="w-full pl-10 pr-24 rtl:pr-10 rtl:pl-24 py-2.5 rounded-2xl bg-theme-input border border-theme text-xs text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-emerald-500 transition-colors shadow-inner"
          />

          {/* Left tools icons inside input */}
          <div className="absolute left-2.5 rtl:left-auto rtl:right-2.5 flex items-center gap-1">
            <button
              type="button"
              onClick={onTriggerScreenSnap}
              title={t.snapScreen}
              className="p-1 text-theme-muted hover:text-emerald-400 rounded-lg transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right action buttons */}
          <div className="absolute right-2.5 rtl:right-auto rtl:left-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleVoice}
              title={isVoiceActive ? t.voiceListening : t.pushToTalk}
              className={`p-1.5 rounded-xl transition-all ${
                isVoiceActive
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                  : 'text-theme-muted hover:text-theme-primary'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
            </button>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-neutral-950 font-semibold transition-all shadow-md shadow-emerald-500/20"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
