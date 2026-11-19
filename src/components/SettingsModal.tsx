import React, { useState } from 'react';
import type { Language, Theme } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { 
  X, 
  ShieldCheck, 
  Zap, 
  DollarSign, 
  ToggleLeft, 
  ToggleRight, 
  Check, 
  Palette, 
  Languages, 
  Sliders, 
  Trash2, 
  Download, 
  Activity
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
  const [activeTab, setActiveTab] = useState<'general' | 'themelang' | 'models' | 'privacy' | 'monetization'>('themelang');
  const [isEasyMode, setIsEasyMode] = useState(true);
  const [isPrivacyShieldOn, setIsPrivacyShieldOn] = useState(true);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Cloud API Keys
  const [apiKeys, setApiKeys] = useState({
    claude: '',
    openai: '',
    grok: '',
    gemini: '',
  });

  if (!isOpen) return null;

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 2500);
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
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800 bg-neutral-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-semibold text-neutral-100">
                {t.configuration}
              </h2>
              <p className="text-[11px] text-neutral-400">
                {t.configSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-100 rounded-xl hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1 px-5 pt-2 border-b border-neutral-800 bg-neutral-950/40 overflow-x-auto">
          {[
            { id: 'themelang', label: t.tabThemeLang, icon: Palette },
            { id: 'general', label: t.tabGeneral, icon: Sliders },
            { id: 'models', label: t.tabModels, icon: Zap },
            { id: 'privacy', label: t.tabPrivacy, icon: ShieldCheck },
            { id: 'monetization', label: t.tabMonetization, icon: DollarSign },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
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
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          
          {/* TAB: Theme & Language */}
          {activeTab === 'themelang' && (
            <div className="space-y-4">
              {/* Language Switcher */}
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-cyan-400" />
                  <h4 className="font-semibold text-neutral-200 text-sm">
                    {t.languageSelect}
                  </h4>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onSelectLanguage('en')}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                      language === 'en'
                        ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                        : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:border-neutral-700'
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
                        ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                        : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:border-neutral-700'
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
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-emerald-400" />
                  <h4 className="font-semibold text-neutral-200 text-sm">
                    {t.themeSelect}
                  </h4>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'dark', name: t.themeDark, badge: 'Default', bg: '#09090b', border: '#27272a' },
                    { id: 'light', name: t.themeLight, badge: 'Clean', bg: '#f8fafc', border: '#e2e8f0', textDark: true },
                    { id: 'neon-green', name: t.themeNeon, badge: 'Cyber OLED', bg: '#000000', border: '#00ffa3' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onSelectTheme(item.id as Theme)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        theme === item.id
                          ? 'border-emerald-500 bg-emerald-500/10 shadow-lg'
                          : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className="w-4 h-4 rounded-full border shadow-sm"
                          style={{ backgroundColor: item.bg, borderColor: item.border }}
                        />
                        {theme === item.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <span className="text-xs font-medium text-neutral-200">{item.name}</span>
                      <span className="text-[10px] text-neutral-500 font-mono mt-0.5">{item.badge}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Animation Smoothness */}
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-neutral-200 text-sm flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    {t.animationSpeed}
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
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

          {/* TAB: General */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
                <div>
                  <h4 className="font-semibold text-neutral-200 text-sm">
                    {t.easyModeTitle}
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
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

              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                <h4 className="font-semibold text-neutral-200 text-sm">
                  {t.systemTrayHotkey}
                </h4>
                <p className="text-neutral-400">
                  {t.systemTrayHotkeyDesc}
                </p>
                <div className="flex items-center gap-2 pt-2 text-[11px] text-neutral-500">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.startOnBoot}</span>
                </div>
              </div>

              {/* Data & History Management */}
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
                <h4 className="font-semibold text-neutral-200 text-sm">
                  {t.dataManagement}
                </h4>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      onClearHistory();
                      showNotice(language === 'ar' ? 'تم مسح سجل المهام المؤقتة' : 'Task history cleared');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-medium border border-neutral-800 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>{t.clearHistory}</span>
                  </button>

                  <button
                    onClick={handleExportData}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-medium border border-neutral-800 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t.exportMemory}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Models */}
          {activeTab === 'models' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-emerald-400 font-mono text-[10px] font-semibold">
                    100% FREE & OFFLINE
                  </span>
                  <h4 className="font-semibold text-neutral-100 text-sm">
                    {t.localOllamaTitle}
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
                    {t.localOllamaDesc}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono">
                  {t.connected}
                </span>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-neutral-300">
                  {t.byokTitle}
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
                      <button
                        onClick={() => showNotice(language === 'ar' ? 'تم حفظ المفتاح' : 'Key saved')}
                        className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Privacy */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
                <div>
                  <h4 className="font-semibold text-neutral-200 text-sm flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    {t.privacyShieldTitle}
                  </h4>
                  <p className="text-neutral-400 text-xs mt-0.5">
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

              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                <h4 className="font-semibold text-neutral-200 text-sm">
                  {t.screenPermissionTitle}
                </h4>
                <p className="text-neutral-400">
                  {t.screenPermissionDesc}
                </p>
              </div>
            </div>
          )}

          {/* TAB: Monetization */}
          {activeTab === 'monetization' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 to-neutral-900 border border-emerald-500/30">
                <h4 className="font-bold text-emerald-400 text-sm flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" />
                  Open Bots FOSS Sustainability
                </h4>
                <p className="text-neutral-300 mt-1 text-xs">
                  The core desktop application and local engine remain 100% free under MIT/Apache 2.0. Optional cloud layers generate revenue:
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <h5 className="font-semibold text-neutral-200">1. Open Bots Cloud Balance</h5>
                  <p className="text-neutral-400 mt-0.5 text-[11px]">
                    Pre-funded token pool for non-technical users via Stripe ($5 or $10 pass-through).
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <h5 className="font-semibold text-neutral-200">2. Encrypted Sync ($5 / month)</h5>
                  <p className="text-neutral-400 mt-0.5 text-[11px]">
                    Encrypted cross-device sync for custom bots, animated themes, and memories.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <h5 className="font-semibold text-neutral-200">3. Specialist Bot Marketplace</h5>
                  <p className="text-neutral-400 mt-0.5 text-[11px]">
                    Revenue share on community automation bots and cyber animated face themes.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3.5 bg-neutral-950/80 border-t border-neutral-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors"
          >
            {t.done}
          </button>
        </div>

      </div>
    </div>
  );
};
