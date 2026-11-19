import React, { useState } from 'react';
import type { Language, Theme } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { 
  X, 
  ShieldCheck, 
  Zap, 
  ToggleLeft, 
  ToggleRight, 
  Check, 
  Palette, 
  Languages, 
  Sliders, 
  Trash2, 
  Download, 
  Activity,
  Server,
  KeyRound,
  Cpu
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  theme: Theme;
  onSelectTheme: (th: Theme) => void;
  smoothMode: boolean;
  onToggleSmoothMode: () => void;
  onClearHistory: () => void;
}

interface ByokProviderConfig {
  id: string;
  name: string;
  badge: string;
  placeholder: string;
  urlPlaceholder?: string;
  isCustom?: boolean;
}

const BYOK_PROVIDERS: ByokProviderConfig[] = [
  { id: 'deepseek', name: 'DeepSeek (R1 & V3)', badge: 'Reasoning Champ', placeholder: 'sk-...' },
  { id: 'groq', name: 'Groq Cloud LPU', badge: 'Ultra-Fast 300+ t/s', placeholder: 'gsk_...' },
  { id: 'claude', name: 'Anthropic Claude (3.5 Sonnet)', badge: 'Best Coding', placeholder: 'sk-ant-...' },
  { id: 'openai', name: 'OpenAI (GPT-4o & o1)', badge: 'Multimodal', placeholder: 'sk-...' },
  { id: 'grok', name: 'xAI Grok (Grok 2 / 3)', badge: 'Realtime X & Web', placeholder: 'xai-...' },
  { id: 'gemini', name: 'Google Gemini (2.0 Flash/Pro)', badge: '2M Context', placeholder: 'AIza...' },
  { id: 'openrouter', name: 'OpenRouter Aggregator', badge: '200+ Models', placeholder: 'sk-or-...' },
  { id: 'mistral', name: 'Mistral AI (Large & Codestral)', badge: 'Open Weights', placeholder: '...' },
  { id: 'perplexity', name: 'Perplexity AI (Sonar Search)', badge: 'Live Research', placeholder: 'pplx-...' },
  { id: 'custom', name: 'Custom OpenAI-Compatible Endpoint', badge: 'vLLM / LM Studio / Local', placeholder: 'API Key (optional)', urlPlaceholder: 'http://localhost:1234/v1', isCustom: true },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
  theme,
  onSelectTheme,
  smoothMode,
  onToggleSmoothMode,
  onClearHistory,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'themelang' | 'general' | 'models' | 'privacy'>('themelang');
  const [isEasyMode, setIsEasyMode] = useState(true);
  const [isPrivacyShieldOn, setIsPrivacyShieldOn] = useState(true);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Cloud API Keys & Endpoint State
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('openbots_byok_keys');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      deepseek: '',
      groq: '',
      claude: '',
      openai: '',
      grok: '',
      gemini: '',
      openrouter: '',
      mistral: '',
      perplexity: '',
      custom: '',
      customUrl: 'http://localhost:1234/v1',
    };
  });

  const [defaultBrain, setDefaultBrain] = useState<string>('local-ollama');

  if (!isOpen) return null;

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 2500);
  };

  const handleSaveKey = (providerId: string) => {
    localStorage.setItem('openbots_byok_keys', JSON.stringify(apiKeys));
    showNotice(language === 'ar' ? `تم حفظ إعدادات ${providerId} بنجاح!` : `Saved ${providerId} settings successfully!`);
  };

  const handleExportData = () => {
    const backupData = {
      app: 'Open Bots',
      version: '0.1.0',
      exportedAt: new Date().toISOString(),
      language,
      theme,
      memoryGraph: [
        { id: 'pref-1', node: 'Preferred Language', value: language },
        { id: 'pref-2', node: 'UI Theme', value: theme },
        { id: 'rule-1', node: 'Auto-Organize Downloads', target: 'Documents/Receipts' },
        { id: 'rule-2', node: 'Diff Approvals Required', enabled: true },
      ],
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openbots-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice(language === 'ar' ? 'تم تصدير ملف الذاكرة بنجاح!' : 'Memory graph exported successfully!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-theme-surface border border-theme rounded-3xl shadow-theme overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-theme bg-theme-elevated/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-semibold text-theme-primary">
                {t.configuration}
              </h2>
              <p className="text-[11px] text-theme-muted">
                {t.configSubtitle}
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

        {/* Tab Selector */}
        <div className="flex items-center gap-1 px-5 pt-2 border-b border-theme bg-theme-elevated/40 overflow-x-auto">
          {[
            { id: 'themelang', label: t.tabThemeLang, icon: Palette },
            { id: 'models', label: t.tabModels, icon: Server },
            { id: 'general', label: t.tabGeneral, icon: Sliders },
            { id: 'privacy', label: t.tabPrivacy, icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-400'
                    : 'border-transparent text-theme-muted hover:text-theme-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Notice Banner */}
        {statusNotice && (
          <div className="px-5 py-2 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <Check className="w-3.5 h-3.5" />
            <span>{statusNotice}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-theme-primary">
          
          {/* TAB 1: Theme & Language */}
          {activeTab === 'themelang' && (
            <div className="space-y-4">
              {/* Language Switcher */}
              <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-cyan-400" />
                  <h4 className="font-semibold text-theme-primary text-sm">
                    {t.languageSelect}
                  </h4>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onSelectLanguage('en')}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                      language === 'en'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold shadow-sm'
                        : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">🇺🇸</span>
                      <span>English</span>
                    </div>
                    {language === 'en' && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>

                  <button
                    onClick={() => onSelectLanguage('ar')}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                      language === 'ar'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold shadow-sm'
                        : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">🇸🇦</span>
                      <span className="font-bold">العربية (Arabic)</span>
                    </div>
                    {language === 'ar' && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>
                </div>
              </div>

              {/* Theme Switcher */}
              <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-emerald-400" />
                  <h4 className="font-semibold text-theme-primary text-sm">
                    {t.themeSelect}
                  </h4>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'dark', name: t.themeDark, badge: 'Obsidian', bg: '#09090b', border: '#27272a' },
                    { id: 'light', name: t.themeLight, badge: 'Daylight', bg: '#ffffff', border: '#cbd5e1' },
                    { id: 'neon-green', name: t.themeNeon, badge: 'Cyber Matrix', bg: '#000000', border: '#00ffa3' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onSelectTheme(item.id as Theme)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        theme === item.id
                          ? 'border-emerald-500 bg-emerald-500/15 shadow-md scale-102 ring-1 ring-emerald-500/30'
                          : 'border-theme bg-theme-surface hover:border-theme-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className="w-4 h-4 rounded-full border shadow-sm"
                          style={{ backgroundColor: item.bg, borderColor: item.border }}
                        />
                        {theme === item.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <span className="text-xs font-semibold text-theme-primary">{item.name}</span>
                      <span className="text-[10px] text-theme-muted font-mono mt-0.5">{item.badge}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Animation Smoothness */}
              <div className="p-4 rounded-2xl bg-theme-elevated border border-theme flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-theme-primary text-sm flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    {t.animationSpeed}
                  </h4>
                  <p className="text-theme-muted text-xs mt-0.5">
                    {smoothMode ? t.animationSmooth : t.animationFast}
                  </p>
                </div>
                <button
                  onClick={onToggleSmoothMode}
                  className="text-emerald-400 hover:scale-105 transition-transform"
                >
                  {smoothMode ? (
                    <ToggleRight className="w-8 h-8 fill-emerald-500/20" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-neutral-600" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Expanded BYOK (Bring Your Own Key) & AI Models */}
          {activeTab === 'models' && (
            <div className="space-y-4">
              {/* Ollama Local Engine Status */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme flex items-center justify-between">
                <div>
                  <span className="text-emerald-400 font-mono text-[10px] font-semibold">
                    100% FREE & OFFLINE
                  </span>
                  <h4 className="font-semibold text-theme-primary text-sm">
                    {t.localOllamaTitle}
                  </h4>
                  <p className="text-theme-muted text-xs mt-0.5">
                    {t.localOllamaDesc}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-medium">
                  {t.connected}
                </span>
              </div>

              {/* Default Brain Selector */}
              <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Default Primary AI Brain</span>
                  </label>
                  <span className="text-[10px] text-theme-muted font-mono">Auto-routes tasks</span>
                </div>
                <select
                  value={defaultBrain}
                  onChange={(e) => setDefaultBrain(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs focus:outline-none focus:border-emerald-500"
                >
                  <option value="local-ollama">Local Ollama / Llama.cpp (Free & Private)</option>
                  <option value="deepseek">DeepSeek (R1 Reasoning / V3)</option>
                  <option value="groq">Groq Cloud (Llama 3.3 70B Fast LPU)</option>
                  <option value="claude">Anthropic Claude 3.5 Sonnet</option>
                  <option value="openai">OpenAI GPT-4o</option>
                  <option value="grok">xAI Grok 2 / 3</option>
                  <option value="gemini">Google Gemini 2.0</option>
                  <option value="openrouter">OpenRouter (Multi-model Gateway)</option>
                  <option value="custom">Custom Endpoint (LM Studio / vLLM)</option>
                </select>
              </div>

              {/* Extensive BYOK Provider Inputs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t.byokTitle}</span>
                  </h4>
                  <span className="text-[10px] text-theme-muted font-mono">Keys stored locally on your device</span>
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {BYOK_PROVIDERS.map((provider) => (
                    <div
                      key={provider.id}
                      className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-2 hover:border-theme-hover transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-theme-primary">
                          {provider.name}
                        </span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20">
                          {provider.badge}
                        </span>
                      </div>

                      {/* Custom Endpoint URL input if applicable */}
                      {provider.isCustom && (
                        <input
                          type="text"
                          placeholder={provider.urlPlaceholder}
                          value={apiKeys.customUrl || ''}
                          onChange={(e) => setApiKeys({ ...apiKeys, customUrl: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs font-mono focus:outline-none focus:border-emerald-500"
                        />
                      )}

                      <div className="flex items-center gap-2">
                        <input
                          type="password"
                          placeholder={provider.placeholder}
                          value={apiKeys[provider.id] || ''}
                          onChange={(e) => setApiKeys({ ...apiKeys, [provider.id]: e.target.value })}
                          className="flex-1 px-3 py-1.5 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs font-mono focus:outline-none focus:border-emerald-500"
                        />
                        <button
                          onClick={() => handleSaveKey(provider.name)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-xs transition-colors shrink-0"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: General */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-theme-elevated border border-theme">
                <div>
                  <h4 className="font-semibold text-theme-primary text-sm">
                    {t.easyModeTitle}
                  </h4>
                  <p className="text-theme-muted text-xs mt-0.5">
                    {t.easyModeDesc}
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

              <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <h4 className="font-semibold text-theme-primary text-sm">
                  {t.systemTrayHotkey}
                </h4>
                <p className="text-theme-muted">
                  {t.systemTrayHotkeyDesc}
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-emerald-400 font-mono">
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.startOnBoot}</span>
                </div>
              </div>

              {/* Data & History Management */}
              <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                <h4 className="font-semibold text-theme-primary text-sm">
                  {t.dataManagement}
                </h4>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      onClearHistory();
                      showNotice(language === 'ar' ? 'تم مسح سجل المهام المؤقتة' : 'Task history cleared');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-theme-surface hover:bg-theme-input text-theme-secondary text-xs font-medium border border-theme transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>{t.clearHistory}</span>
                  </button>

                  <button
                    onClick={handleExportData}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-theme-surface hover:bg-theme-input text-theme-secondary text-xs font-medium border border-theme transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t.exportMemory}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Privacy */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-theme-elevated border border-theme">
                <div>
                  <h4 className="font-semibold text-theme-primary text-sm flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    {t.privacyShieldTitle}
                  </h4>
                  <p className="text-theme-muted text-xs mt-0.5">
                    {t.privacyShieldDesc}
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

              <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <h4 className="font-semibold text-theme-primary text-sm">
                  {t.screenPermissionTitle}
                </h4>
                <p className="text-theme-muted">
                  {t.screenPermissionDesc}
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3.5 bg-theme-elevated/80 border-t border-theme">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors shadow-md shadow-emerald-500/20 hover:scale-102 active:scale-98"
          >
            {t.done}
          </button>
        </div>

      </div>
    </div>
  );
};
