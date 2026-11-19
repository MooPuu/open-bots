import React, { useState, useRef, useEffect } from 'react';
import type { Bot, ChatMessage, BotFaceState, BackgroundTask } from '../types';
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
}) => {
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
    <div className="flex flex-col h-full bg-neutral-950">
      {/* Bot Chat Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800/80 bg-neutral-900/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <GrokBotFace
            state={isVoiceActive ? 'speaking' : faceState}
            style={bot.faceStyle}
            accentColor={bot.accentColor}
            size="sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-100">{bot.name}</h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 font-mono">
                {bot.type}
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 truncate max-w-sm">
              {bot.tagline}
            </p>
          </div>
        </div>

        {/* Model Badge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-300">
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>{bot.model}</span>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-neutral-800 text-neutral-100 rounded-tr-sm border border-neutral-700/60'
                  : 'bg-neutral-900/80 text-neutral-200 rounded-tl-sm border border-neutral-800/80 shadow-md'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* Tool action alert if any */}
              {msg.toolAction && (
                <div className="mt-3 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-[11px] text-neutral-300 flex items-center justify-between">
                  <span>⚡ {msg.toolAction.name}: {msg.toolAction.details}</span>
                  <span className="text-emerald-400">{msg.toolAction.status}</span>
                </div>
              )}

              {/* Suggested Action Chips */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-neutral-800/80">
                  {msg.suggestedActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSendMessage(action)}
                      className="px-2.5 py-1 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-[11px] text-neutral-300 transition-colors"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[10px] text-neutral-500 font-mono mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {/* Pending Approval Diff Notification Banner inside Chat */}
        {pendingTask && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="text-xs font-semibold text-amber-300">
                  {pendingTask.title}
                </h4>
                <p className="text-[11px] text-neutral-400">
                  {pendingTask.description}
                </p>
              </div>
            </div>
            <button
              onClick={() => onOpenDiffModal(pendingTask)}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shrink-0"
            >
              Review Diff
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="p-4 border-t border-neutral-800/80 bg-neutral-900/30">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask ${bot.name} or type instruction...`}
            className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/80 transition-colors shadow-inner"
          />

          {/* Left tools icons inside input */}
          <div className="absolute left-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTriggerScreenSnap}
              title="Snap Screen Context"
              className="p-1.5 text-neutral-400 hover:text-emerald-400 rounded-lg transition-colors"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Right action buttons */}
          <div className="absolute right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              title={isVoiceActive ? 'Voice listening' : 'Push to talk'}
              className={`p-1.5 rounded-xl transition-all ${
                isVoiceActive
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-neutral-950 font-semibold transition-all shadow-md shadow-emerald-500/20"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
