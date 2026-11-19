import React, { useState } from 'react';
import { X, ShieldCheck, Zap, DollarSign, ToggleLeft, ToggleRight, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'models' | 'privacy' | 'monetization'>('general');
  const [isEasyMode, setIsEasyMode] = useState(true);
  const [isPrivacyShieldOn, setIsPrivacyShieldOn] = useState(true);

  // API Keys state
  const [apiKeys, setApiKeys] = useState({
    claude: '',
    openai: '',
    grok: '',
    gemini: '',
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-neutral-800 text-neutral-200">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-neutral-100">
                Open Bots Configuration
              </h2>
              <p className="text-xs text-neutral-400">
                Manage AI providers, background permissions, and privacy shields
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

        {/* Tab Selector */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-neutral-800 bg-neutral-950/40">
          {[
            { id: 'general', label: 'General & Mode' },
            { id: 'models', label: 'AI Brains & Keys' },
            { id: 'privacy', label: 'Privacy Shield' },
            { id: 'monetization', label: 'FOSS & Revenue Plan' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* TAB 1: General */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
                <div>
                  <h4 className="font-semibold text-neutral-200 text-sm">
                    Newbie-Friendly "Easy Mode"
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
                    Hides raw tokens, temperature sliders, and complex DAGs. Keeps UI ultra-clean.
                  </p>
                </div>
                <button
                  onClick={() => setIsEasyMode(!isEasyMode)}
                  className="text-emerald-400 hover:scale-105 transition-transform"
                >
                  {isEasyMode ? (
                    <ToggleRight className="w-8 h-8 fill-emerald-500/20" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-neutral-600" />
                  )}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                <h4 className="font-semibold text-neutral-200 text-sm">
                  System Tray & Ambient Hotkey
                </h4>
                <p className="text-neutral-400">
                  Global trigger: <code className="text-emerald-400 font-mono">Alt + Space</code> (Windows/Linux) or <code className="text-emerald-400 font-mono">Cmd + Space</code> (Mac).
                </p>
                <div className="flex items-center gap-2 pt-2 text-[11px] text-neutral-500">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Start silently in background on OS boot enabled</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Models & Providers */}
          {activeTab === 'models' && (
            <div className="space-y-4">
              {/* Ollama Local Status */}
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-emerald-400 font-mono text-[10px] font-semibold">
                    100% FREE & OFFLINE
                  </span>
                  <h4 className="font-semibold text-neutral-100 text-sm">
                    Local Ollama / Llama.cpp Engine
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
                    Detected at <code className="text-neutral-300">http://localhost:11434</code>
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono">
                  Connected
                </span>
              </div>

              {/* Cloud API Keys */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-neutral-300">
                  BYOK (Bring Your Own Key) for Frontier Models:
                </h4>
                {[
                  { id: 'claude', name: 'Anthropic Claude 3.5 Sonnet Key', placeholder: 'sk-ant-...' },
                  { id: 'grok', name: 'xAI Grok API Key', placeholder: 'xai-...' },
                  { id: 'openai', name: 'OpenAI GPT-4o Key', placeholder: 'sk-...' },
                  { id: 'gemini', name: 'Google Gemini 2.0 Key', placeholder: 'AIza...' },
                ].map((item) => (
                  <div key={item.id} className="space-y-1">
                    <label className="text-[11px] text-neutral-400">{item.name}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        placeholder={item.placeholder}
                        value={(apiKeys as any)[item.id]}
                        onChange={(e) =>
                          setApiKeys({ ...apiKeys, [item.id]: e.target.value })
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-200 text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <button className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium">
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Privacy */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
                <div>
                  <h4 className="font-semibold text-neutral-200 text-sm flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Local Privacy Redaction Shield
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
                    Automatically scrubs API keys, emails, phone numbers, and credentials before prompts leave your machine.
                  </p>
                </div>
                <button
                  onClick={() => setIsPrivacyShieldOn(!isPrivacyShieldOn)}
                  className="text-emerald-400 hover:scale-105 transition-transform"
                >
                  {isPrivacyShieldOn ? (
                    <ToggleRight className="w-8 h-8 fill-emerald-500/20" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-neutral-600" />
                  )}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                <h4 className="font-semibold text-neutral-200 text-sm">
                  Screen Awareness Permission
                </h4>
                <p className="text-neutral-400">
                  Unlike Windows Recall or proprietary companions, Open Bots <strong className="text-neutral-200">never streams your screen continuously</strong>. Screen capture only fires when you explicitly click the camera or press the snapshot hotkey.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: FOSS Monetization Blueprint */}
          {activeTab === 'monetization' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 to-neutral-900 border border-emerald-500/30">
                <h4 className="font-bold text-emerald-400 text-sm flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" />
                  How Open Bots Monetizes While Staying 100% Free & FOSS
                </h4>
                <p className="text-neutral-300 mt-1">
                  The core application, local models, and BYOK capabilities remain completely open-source (MIT/Apache 2.0). Revenue is generated through three high-margin convenience streams:
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <h5 className="font-semibold text-neutral-200">
                    1. "Open Bots Cloud" Pre-Funded Balance (Zero-Config)
                  </h5>
                  <p className="text-neutral-400 mt-0.5">
                    Beginners don't want to sign up for OpenAI/Anthropic/Grok developer consoles. They can load $5 or $10 via Stripe directly in Open Bots to access all models with zero setup. You take a 10%–15% convenience margin.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <h5 className="font-semibold text-neutral-200">
                    2. "Open Bots Sync" ($4–$7 / month)
                  </h5>
                  <p className="text-neutral-400 mt-0.5">
                    Just like Obsidian Sync: end-to-end encrypted cloud sync of all custom bots, animated face themes, memory graphs, and task logs across PC, Mac, Linux, and Mobile.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <h5 className="font-semibold text-neutral-200">
                    3. Creator Bot & Theme Marketplace
                  </h5>
                  <p className="text-neutral-400 mt-0.5">
                    A community store where developers sell specialized automated bots (e.g. Real-Estate Scraper Bot, Legal Contract Reviewer) and custom Grok-style animated cyber faces. You retain a 15% marketplace cut.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 bg-neutral-950/80 border-t border-neutral-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
