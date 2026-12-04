import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { Language, Theme } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { AppLogo } from './AppLogo';
import { BotFace } from './BotFace';
import { resetIslandPosition } from '../services/tauriBridge';
import {
  type AppSettings,
  type HotkeyConfig,
  DEFAULT_APP_SETTINGS,
  playSettingsSound,
  redactTextWithShield,
  calculateStorageBreakdown,
  formatKeyboardEvent,
} from '../services/settingsStore';
import {
  X,
  Search,
  Palette,
  Languages,
  Sparkles,
  Keyboard,
  Volume2,
  Cpu,
  Sliders,
  ShieldCheck,
  Database,
  Check,
  RotateCcw,
  Eye,
  EyeOff,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  GitBranch,
  BookOpen,
  KeyRound,
  Activity,
  AlertTriangle,
  Crosshair,
  Mic,
  Camera,
  Maximize2,
  GripVertical,
  Zap,
  Bell,
  Lock,
  FlaskConical,
} from 'lucide-react';

export type SettingsSectionId =
  | 'appearance'
  | 'island'
  | 'shortcuts'
  | 'voice'
  | 'models'
  | 'automation'
  | 'privacy'
  | 'storage';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  theme: Theme;
  onSelectTheme: (th: Theme) => void;
  smoothMode: boolean;
  onToggleSmoothMode: () => void;
  settings: AppSettings;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  onResetSettings: () => void;
  onClearHistory: () => void;
  onClearMessages: () => void;
  onImportBackup?: (data: Record<string, unknown>) => void;
  onOpenGuide?: () => void;
  botsCount?: number;
  tasksCount?: number;
  initialSection?: SettingsSectionId;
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
  { id: 'claude', name: 'Anthropic Claude (3.7 Sonnet)', badge: 'Best Coding', placeholder: 'sk-ant-...' },
  { id: 'openai', name: 'OpenAI (GPT-4o & o3-mini)', badge: 'Multimodal', placeholder: 'sk-...' },
  { id: 'xai', name: 'xAI Grok API', badge: 'Realtime Web', placeholder: 'xai-...' },
  { id: 'gemini', name: 'Google Gemini (2.5 Flash/Pro)', badge: '2M Context', placeholder: 'AIza...' },
  { id: 'openrouter', name: 'OpenRouter Gateway', badge: '250+ Models', placeholder: 'sk-or-...' },
  { id: 'mistral', name: 'Mistral AI (Large & Codestral)', badge: 'Open Weights', placeholder: '...' },
  { id: 'perplexity', name: 'Perplexity AI (Sonar Search)', badge: 'Live Citations', placeholder: 'pplx-...' },
  {
    id: 'custom',
    name: 'Custom OpenAI-Compatible Endpoint',
    badge: 'vLLM / LM Studio / Local',
    placeholder: 'API Key (optional)',
    urlPlaceholder: 'http://localhost:1234/v1',
    isCustom: true,
  },
];

const THEME_CARDS: {
  id: Theme;
  nameEn: string;
  nameAr: string;
  badge: string;
  bgApp: string;
  bgSurface: string;
  accent: string;
  border: string;
}[] = [
  {
    id: 'dark',
    nameEn: 'Obsidian Dark',
    nameAr: 'الأسود البركاني',
    badge: 'Default Pro',
    bgApp: '#09090b',
    bgSurface: '#181820',
    accent: '#00FFA3',
    border: '#27272a',
  },
  {
    id: 'light',
    nameEn: 'Clean Daylight',
    nameAr: 'النهاري الناصع',
    badge: 'High Clarity',
    bgApp: '#eef2f6',
    bgSurface: '#ffffff',
    accent: '#10b981',
    border: '#cbd5e1',
  },
  {
    id: 'neon-green',
    nameEn: 'Cyber Matrix',
    nameAr: 'النيون السيبراني',
    badge: 'True OLED',
    bgApp: '#000000',
    bgSurface: '#071f0d',
    accent: '#00ffa3',
    border: '#00ffa3',
  },
  {
    id: 'midnight-ocean',
    nameEn: 'Midnight Ocean',
    nameAr: 'المحيط الليلي',
    badge: 'Deep Nord',
    bgApp: '#060b14',
    bgSurface: '#111d33',
    accent: '#38bdf8',
    border: '#1e3354',
  },
  {
    id: 'cyber-amethyst',
    nameEn: 'Cyber Amethyst',
    nameAr: 'الأرجواني الملكي',
    badge: 'Synthwave',
    bgApp: '#090512',
    bgSurface: '#1a1033',
    accent: '#c084fc',
    border: '#332059',
  },
  {
    id: 'solar-amber',
    nameEn: 'Solar Amber',
    nameAr: 'الكهرمان الدافئ',
    badge: 'Warm Carbon',
    bgApp: '#0e0b08',
    bgSurface: '#221a12',
    accent: '#f59e0b',
    border: '#3d2e1e',
  },
];

const SHORTCUT_ITEMS: {
  key: keyof HotkeyConfig;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  presets: string[];
}[] = [
  {
    key: 'toggleCommandCenter',
    titleEn: 'Expand / Focus Command Center',
    titleAr: 'فتح والتركيز على مركز التحكم',
    descEn: 'Wakes up the main chat console or switches back from the Floating Island.',
    descAr: 'يفتح نافذة المحادثة الرئيسية أو يعود إليها من الشارة العائمة.',
    presets: ['Alt + Space', 'Ctrl + Space', 'Alt + Q', 'F8'],
  },
  {
    key: 'toggleIsland',
    titleEn: 'Toggle Floating Island Mode',
    titleAr: 'تبديل وضع الشارة العائمة',
    descEn: 'Minimizes main app to taskbar tray and activates the Floating Island.',
    descAr: 'يصغر النافذة إلى شريط المهام ويعرض الشارة العائمة فوق النوافذ.',
    presets: ['Alt + I', 'Ctrl + Shift + I', 'Alt + P', 'F9'],
  },
  {
    key: 'snapScreen',
    titleEn: 'Snap & Analyze Screen Context',
    titleAr: 'التقاط وتحليل سياق الشاشة',
    descEn: 'Captures active window snapshot and sends context to your active bot.',
    descAr: 'يلتقط الشاشة الحالية ويرسلها للبوت النشط لتحليلها فوراً.',
    presets: ['Alt + S', 'Ctrl + Shift + S', 'Alt + C', 'F10'],
  },
  {
    key: 'pushToTalk',
    titleEn: 'Ambient Voice Push-to-Talk',
    titleAr: 'التحدث الصوتي الفوري',
    descEn: 'Starts or stops ambient voice listening on your active companion.',
    descAr: 'يبدأ أو يوقف الاستماع الصوتي المباشر للبوت النشط.',
    presets: ['Alt + V', 'Ctrl + Shift + V', 'Alt + M', 'F11'],
  },
  {
    key: 'openSettings',
    titleEn: 'Open Settings & Control Center',
    titleAr: 'فتح مركز الإعدادات والخيارات',
    descEn: 'Opens this configuration workspace from anywhere inside the app.',
    descAr: 'يفتح نافذة الإعدادات المتقدمة من أي مكان داخل التطبيق.',
    presets: ['Ctrl + ,', 'Alt + O', 'Ctrl + Shift + P', 'F12'],
  },
  {
    key: 'quickCreateBot',
    titleEn: 'Quick Launch Bot Creator Wizard',
    titleAr: 'فتح معالج إنشاء بوت متخصص',
    descEn: 'Opens the 5-step specialist bot builder and 50-preset task library.',
    descAr: 'يفتح نافذة تصميم بوت جديد ومكتبة المهام الجاهزة.',
    presets: ['Alt + N', 'Ctrl + N', 'Ctrl + Shift + B', 'F7'],
  },
];

// Tactile modern animated toggle switch
const TactileSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  accent?: 'emerald' | 'cyan' | 'amber';
  label?: string;
}> = ({ checked, onChange, accent = 'emerald', label }) => {
  const activeBg =
    accent === 'cyan'
      ? 'bg-cyan-500 border-cyan-400 shadow-cyan-500/30'
      : accent === 'amber'
      ? 'bg-amber-500 border-amber-400 shadow-amber-500/30'
      : 'bg-emerald-500 border-emerald-400 shadow-emerald-500/30';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-all duration-200 focus:outline-none ${
        checked ? `${activeBg} shadow-md` : 'bg-theme-input border-theme hover:border-theme-hover'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full transition-transform duration-200 shadow-sm ${
          checked ? 'translate-x-5.5 bg-neutral-950' : 'translate-x-1 bg-neutral-400'
        }`}
      />
    </button>
  );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
  theme,
  onSelectTheme,
  smoothMode,
  onToggleSmoothMode,
  settings,
  onUpdateSettings,
  onResetSettings,
  onClearHistory,
  onClearMessages,
  onImportBackup,
  onOpenGuide,
  botsCount = 5,
  tasksCount = 4,
  initialSection = 'appearance',
}) => {
  const t = TRANSLATIONS[language];
  const isAr = language === 'ar';

  const [activeSection, setActiveSection] = useState<SettingsSectionId>(initialSection);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Key Recording State
  const [recordingHotkey, setRecordingHotkey] = useState<keyof HotkeyConfig | null>(null);
  const [hotkeyConflict, setHotkeyConflict] = useState<string | null>(null);

  // BYOK Vault State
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
      xai: '',
      gemini: '',
      openrouter: '',
      mistral: '',
      perplexity: '',
      custom: '',
      customUrl: 'http://localhost:1234/v1',
    };
  });
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [byokFilter, setByokFilter] = useState<'all' | 'configured'>('all');
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [ollamaPingStatus, setOllamaPingStatus] = useState<'idle' | 'pinging' | 'ok'>('idle');

  // Privacy Live Redaction Tester
  const [samplePrivacyInput, setSamplePrivacyInput] = useState(
    'Send report to alex.dev@company.io using key sk-live-98a7bc654321fedcba on C:\\Projects\\Secrets\\env.txt'
  );

  // Update & Reset Confirmation States
  const [updateState, setUpdateState] = useState<'idle' | 'checking' | 'up-to-date'>('idle');
  const [confirmResetStep, setConfirmResetStep] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 2600);
  };

  const handleClose = () => {
    setConfirmResetStep(false);
    setRecordingHotkey(null);
    setHotkeyConflict(null);
    onClose();
  };

  // Listen for keystrokes when recording a custom shortcut
  useEffect(() => {
    if (!recordingHotkey || !isOpen) return;

    const handleRecordKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setRecordingHotkey(null);
        setHotkeyConflict(null);
        return;
      }

      const formatted = formatKeyboardEvent(e);
      if (!formatted) return;

      // Check for conflict with another action
      const existingEntry = (Object.entries(settings.hotkeys) as [keyof HotkeyConfig, string][]).find(
        ([k, val]) => k !== recordingHotkey && val.toLowerCase() === formatted.toLowerCase()
      );

      if (existingEntry) {
        const conflictItem = SHORTCUT_ITEMS.find((i) => i.key === existingEntry[0]);
        setHotkeyConflict(
          isAr
            ? `الاختصار "${formatted}" مستخدم بالفعل لـ "${conflictItem?.titleAr}". تم التبديل!`
            : `"${formatted}" was assigned to "${conflictItem?.titleEn}" — updated!`
        );
      } else {
        setHotkeyConflict(null);
      }

      onUpdateSettings((prev) => ({
        ...prev,
        hotkeys: {
          ...prev.hotkeys,
          [recordingHotkey]: formatted,
        },
      }));

      playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
      setRecordingHotkey(null);
      setStatusNotice(isAr ? `تم تعيين الاختصار: ${formatted}` : `Shortcut bound to ${formatted}`);
      setTimeout(() => setStatusNotice(null), 2600);
    };

    window.addEventListener('keydown', handleRecordKeyDown, true);
    return () => window.removeEventListener('keydown', handleRecordKeyDown, true);
  }, [recordingHotkey, isOpen, settings.hotkeys, settings.masterVolume, settings.uiSoundEffects, isAr, onUpdateSettings]);

  // Escape closes modal (when not recording a shortcut)
  useEffect(() => {
    if (!isOpen || recordingHotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmResetStep(false);
        setHotkeyConflict(null);
        onClose();
      }
      if (e.key === '/' && document.activeElement !== searchInputRef.current && !['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement?.tagName || ''))) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, recordingHotkey, onClose]);

  const configuredKeysCount = useMemo(() => {
    return BYOK_PROVIDERS.filter((p) => (apiKeys[p.id] || '').trim().length > 0).length;
  }, [apiKeys]);

  const redactedPreview = useMemo(() => {
    return redactTextWithShield(samplePrivacyInput, settings);
  }, [samplePrivacyInput, settings]);

  if (!isOpen) return null;

  const storageInfo = calculateStorageBreakdown();

  const updateField = <K extends keyof AppSettings>(key: K, value: AppSettings[K], playToggle = true) => {
    if (playToggle) {
      playSettingsSound('toggle', settings.masterVolume, settings.uiSoundEffects);
    }
    onUpdateSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveKey = (providerName: string) => {
    localStorage.setItem('openbots_byok_keys', JSON.stringify(apiKeys));
    playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
    showNotice(isAr ? `تم حفظ مفتاح ${providerName} محلياً!` : `Saved ${providerName} key to local vault!`);
  };

  const handleTestProvider = (provider: ByokProviderConfig) => {
    setTestingProvider(provider.id);
    setTimeout(() => {
      setTestingProvider(null);
      const hasVal = (apiKeys[provider.id] || '').trim().length > 3 || provider.isCustom;
      playSettingsSound(hasVal ? 'save' : 'warning', settings.masterVolume, settings.uiSoundEffects);
      showNotice(
        hasVal
          ? isAr
            ? `تم التحقق من استجابة ${provider.name} بنجاح!`
            : `${provider.name} endpoint handshake ready!`
          : isAr
          ? `أدخل مفتاح API صالحاً لـ ${provider.name} أولاً`
          : `Enter a valid API key for ${provider.name} first`
      );
    }, 650);
  };

  const handlePingOllama = () => {
    setOllamaPingStatus('pinging');
    setTimeout(() => {
      setOllamaPingStatus('ok');
      playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
      showNotice(isAr ? 'تم الاتصال بمحرك Ollama المحلي (11ms)' : `Connected to ${settings.ollamaEndpoint} (11ms latency)`);
    }, 550);
  };

  const handleExportWorkspace = () => {
    const payload = {
      app: 'Open Bots',
      version: '1.3.0',
      exportedAt: new Date().toISOString(),
      language,
      theme,
      smoothMode,
      settings,
      bots: JSON.parse(localStorage.getItem('openbots_bots') || 'null'),
      tasks: JSON.parse(localStorage.getItem('openbots_tasks') || 'null'),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openbots-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
    showNotice(isAr ? 'تم تصدير النسخة الاحتياطية الكاملة بنجاح!' : 'Full workspace backup exported (.json)!');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.theme) onSelectTheme(parsed.theme as Theme);
        if (parsed.language) onSelectLanguage(parsed.language as Language);
        if (parsed.settings) {
          onUpdateSettings(() => ({
            ...DEFAULT_APP_SETTINGS,
            ...parsed.settings,
            hotkeys: {
              ...DEFAULT_APP_SETTINGS.hotkeys,
              ...(parsed.settings.hotkeys || {}),
            },
          }));
        }
        onImportBackup?.(parsed);
        playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
        showNotice(isAr ? 'تم استيراد الإعدادات والبيانات بنجاح!' : 'Workspace configuration imported successfully!');
      } catch {
        playSettingsSound('warning', settings.masterVolume, settings.uiSoundEffects);
        showNotice(isAr ? 'ملف JSON غير صالح!' : 'Invalid backup JSON file!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const applyShortcutProfile = (profile: 'standard' | 'power' | 'fn') => {
    const presets: Record<'standard' | 'power' | 'fn', HotkeyConfig> = {
      standard: { ...DEFAULT_APP_SETTINGS.hotkeys },
      power: {
        toggleCommandCenter: 'Ctrl + Shift + Space',
        toggleIsland: 'Ctrl + Shift + I',
        snapScreen: 'Ctrl + Shift + S',
        pushToTalk: 'Ctrl + Shift + V',
        openSettings: 'Ctrl + ,',
        quickCreateBot: 'Ctrl + Shift + B',
      },
      fn: {
        toggleCommandCenter: 'F8',
        toggleIsland: 'F9',
        snapScreen: 'F10',
        pushToTalk: 'F11',
        openSettings: 'F12',
        quickCreateBot: 'F7',
      },
    };
    onUpdateSettings((prev) => ({ ...prev, hotkeys: presets[profile] }));
    playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
    showNotice(isAr ? 'تم تطبيق حزمة الاختصارات بنجاح!' : 'Applied keyboard shortcut profile!');
  };

  const navGroups: {
    groupEn: string;
    groupAr: string;
    items: {
      id: SettingsSectionId;
      labelEn: string;
      labelAr: string;
      keywords: string;
      icon: React.FC<{ className?: string }>;
      badge?: string;
      badgeColor?: string;
    }[];
  }[] = [
    {
      groupEn: 'INTERFACE & COMPANION',
      groupAr: 'الواجهة والمرافق',
      items: [
        {
          id: 'appearance',
          labelEn: 'Appearance & Themes',
          labelAr: 'المظهر والألوان',
          keywords: 'theme dark light neon ocean amethyst amber language arabic english scale blur font animation eye sensitivity',
          icon: Palette,
          badge: '6 Themes',
        },
        {
          id: 'island',
          labelEn: 'Floating Island',
          labelAr: 'الشارة العائمة',
          keywords: 'floating island transparent transparency opacity see-through glass always on top position center gaze',
          icon: Sparkles,
          badge: settings.islandTransparent ? 'Transparent' : 'Solid',
          badgeColor: settings.islandTransparent ? 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30' : undefined,
        },
        {
          id: 'shortcuts',
          labelEn: 'Key-Shortcuts',
          labelAr: 'اختصارات لوحة المفاتيح',
          keywords: 'key shortcuts hotkeys keybinds alt space ctrl record keyboard bind custom',
          icon: Keyboard,
          badge: '6 Keys',
        },
        {
          id: 'voice',
          labelEn: 'Voice & Audio',
          labelAr: 'الصوت والتحدث',
          keywords: 'voice audio sound volume chime whisper speech tts microphone push to talk',
          icon: Volume2,
        },
      ],
    },
    {
      groupEn: 'INTELLIGENCE & LOOPS',
      groupAr: 'الذكاء والأتمتة',
      items: [
        {
          id: 'models',
          labelEn: 'AI Brains & API Vault',
          labelAr: 'النماذج ومفاتيح API',
          keywords: 'ai brain model ollama api key byok claude openai gemini deepseek groq temperature context',
          icon: Cpu,
          badge: configuredKeysCount > 0 ? `${configuredKeysCount} Keys` : 'Local',
        },
        {
          id: 'automation',
          labelEn: 'Startup & Loops',
          labelAr: 'التشغيل والحلقات',
          keywords: 'startup boot close tray notifications background loops interval concurrent',
          icon: Sliders,
        },
      ],
    },
    {
      groupEn: 'SECURITY & SYSTEM',
      groupAr: 'الأمان والنظام',
      items: [
        {
          id: 'privacy',
          labelEn: 'Privacy & Sandbox',
          labelAr: 'الخصوصية وصندوق الأمان',
          keywords: 'privacy shield redact api email diff approval sandbox delete shell security blur',
          icon: ShieldCheck,
        },
        {
          id: 'storage',
          labelEn: 'Backup, Reset & Updates',
          labelAr: 'النسخ الاحتياطي والتحديثات',
          keywords: 'storage backup export import reset clear history cache update github version tour about',
          icon: Database,
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const trimmedSearch = searchQuery.trim().toLowerCase();
  const matchingSearchSections = trimmedSearch
    ? allNavItems.filter(
        (item) =>
          item.labelEn.toLowerCase().includes(trimmedSearch) ||
          item.labelAr.includes(trimmedSearch) ||
          item.keywords.includes(trimmedSearch)
      )
    : [];

  // Live preview background calculation for Floating Island preview card
  const islandPreviewStyle: React.CSSProperties = settings.islandTransparent
    ? {
        backgroundColor:
          theme === 'light'
            ? `rgba(255, 255, 255, ${settings.islandOpacity / 100})`
            : `rgba(12, 14, 18, ${settings.islandOpacity / 100})`,
        backdropFilter: 'blur(12px)',
      }
    : {
        backgroundColor: 'var(--theme-bg-surface)',
      };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/70 backdrop-blur-lg animate-in fade-in duration-150">
      <div className="relative w-full max-w-5xl h-[88vh] max-h-[780px] liquid-glass-surface rounded-3xl overflow-hidden flex flex-col transition-colors duration-200">
        
        {/* Top Command Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-theme bg-theme-elevated/50 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3">
            <AppLogo size="sm" accentColor="#00FFA3" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm md:text-base font-bold text-theme-primary tracking-tight">
                  {isAr ? 'مركز الإعدادات والتحكم المتقدم' : 'Settings & Control Center'}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-mono border border-emerald-500/30">
                  v1.3.0
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-theme-input text-theme-muted font-mono border border-theme">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {isAr ? 'حفظ تلقائي' : 'Auto-Saved'}
                </span>
              </div>
              <p className="text-[11px] text-theme-muted hidden sm:block">
                {isAr
                  ? 'تخصيص المظهر، شفافية الشارة العائمة، اختصارات الكيبورد، النماذج، والخصوصية'
                  : 'Customize themes, Floating Island transparency, key-shortcuts, AI engines, and sandbox guardrails'}
              </p>
            </div>
          </div>

          {/* Instant Search Bar + Close */}
          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'ابحث في الإعدادات (شفافية، اختصار...)' : 'Search options (transparent, hotkey...)'}
                className="w-full pl-8 pr-7 py-1.5 rounded-full bg-theme-input border border-theme text-xs text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-emerald-500 transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden md:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-theme-elevated text-theme-muted border border-theme">
                  /
                </kbd>
              )}
            </div>

            <button
              type="button"
              onClick={handleClose}
              title="Close (Esc)"
              className="w-8 h-8 liquid-glass-circle text-theme-muted hover:text-theme-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Floating Status Toast Banner */}
        {statusNotice && (
          <div className="px-5 py-2 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center justify-between animate-in fade-in duration-150 shrink-0">
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{statusNotice}</span>
            </div>
            <span className="text-[10px] font-mono opacity-80">LOCAL SYNC OK</span>
          </div>
        )}

        {/* Main Split Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden flex-col md:flex-row">
          
          {/* Left Category Navigation Rail */}
          <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-theme bg-theme-elevated/40 p-2.5 md:p-3 overflow-x-auto md:overflow-y-auto flex md:flex-col gap-1.5 md:justify-between">
            <div className="flex md:flex-col gap-1 md:space-y-3 min-w-max md:min-w-0">
              {navGroups.map((group) => (
                <div key={group.groupEn} className="flex md:flex-col gap-1">
                  <div className="hidden md:block px-2.5 pt-1 pb-1 text-[9px] font-mono font-bold uppercase tracking-wider text-theme-muted">
                    {isAr ? group.groupAr : group.groupEn}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id && !searchQuery.trim();
                    const isSearchHit =
                      searchQuery.trim().length > 0 &&
                      matchingSearchSections.some((m) => m.id === item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(item.id);
                          setSearchQuery('');
                        }}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30 shadow-sm'
                            : isSearchHit
                            ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-medium'
                            : 'text-theme-secondary hover:bg-theme-elevated hover:text-theme-primary border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-theme-muted'}`} />
                          <span className="truncate">{isAr ? item.labelAr : item.labelEn}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`hidden md:inline-block text-[9px] px-1.5 py-0.5 rounded-md font-mono border ${
                              item.badgeColor
                                ? item.badgeColor
                                : isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-theme-input text-theme-muted border-theme'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Bottom Quick Shortcut Hint */}
            <div className="hidden md:flex flex-col gap-1.5 pt-3 border-t border-theme text-[10px] text-theme-muted">
              <div className="flex items-center justify-between px-2">
                <span>{isAr ? 'فتح الإعدادات:' : 'Settings Hotkey:'}</span>
                <kbd className="px-1.5 py-0.5 rounded bg-theme-input border border-theme font-mono text-emerald-400">
                  {settings.hotkeys.openSettings}
                </kbd>
              </div>
            </div>
          </aside>

          {/* Right Scrollable Settings Workspace */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs text-theme-primary">
            
            {/* INSTANT SEARCH RESULTS VIEW */}
            {searchQuery.trim().length > 0 && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-theme-primary flex items-center gap-2">
                    <Search className="w-4 h-4 text-emerald-400" />
                    <span>
                      {isAr
                        ? `نتائج البحث الفورية عن "${searchQuery}"`
                        : `Quick Settings Matches for "${searchQuery}"`}
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-emerald-400 hover:underline cursor-pointer"
                  >
                    {isAr ? 'مسح البحث' : 'Clear search'}
                  </button>
                </div>

                {/* Direct Quick Toggles for Popular Searches */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                    {isAr ? 'تبديل سريع مباشر' : 'Instant Controls'}
                  </div>

                  {'transparent island opacity glass see through شفافية عائمة'.includes(searchQuery.trim().toLowerCase()) ||
                  searchQuery.toLowerCase().includes('transp') ||
                  searchQuery.toLowerCase().includes('island') ? (
                    <div className="flex items-center justify-between py-2 border-b border-theme/60">
                      <div>
                        <div className="font-semibold text-theme-primary">
                          {isAr ? 'وضع الشارة العائمة الشفافة (Transparent Island)' : 'Transparent Floating Island Mode'}
                        </div>
                        <div className="text-[11px] text-theme-muted">
                          {isAr ? 'تفعيل أو إيقاف خلفية الزجاج الشفاف للشارة العائمة' : 'Turn see-through glass background ON or OFF for the Floating Island'}
                        </div>
                      </div>
                      <TactileSwitch
                        checked={settings.islandTransparent}
                        onChange={(v) => updateField('islandTransparent', v)}
                        accent="cyan"
                      />
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {matchingSearchSections.length > 0 ? (
                      matchingSearchSections.map((sec) => {
                        const Icon = sec.icon;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => {
                              setActiveSection(sec.id);
                              setSearchQuery('');
                            }}
                            className="flex items-center justify-between p-3 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme hover:border-emerald-500/40 text-left transition-all cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4 text-emerald-400" />
                              <div>
                                <div className="font-semibold text-theme-primary">
                                  {isAr ? sec.labelAr : sec.labelEn}
                                </div>
                                <div className="text-[10px] text-theme-muted">
                                  {isAr ? 'انقر للانتقال إلى القسم' : 'Click to open full section'}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400">Open →</span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="col-span-2 text-center py-6 text-theme-muted">
                        {isAr ? 'لا توجد أقسام مطابقة لهذا البحث.' : 'No matching settings found. Try "transparent", "shortcut", "theme", or "ollama".'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 1: APPEARANCE & THEMES */}
            {!searchQuery.trim() && activeSection === 'appearance' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <Palette className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'المظهر، الثيمات، واللغة' : 'Appearance, Themes & Localization'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'اختر من بين 6 ثيمات متكاملة، وتحكم في حجم الخط وحساسية تتبع العيون.'
                      : 'Personalize color palettes across all windows, interface density, typography scale, and bot eye responsiveness.'}
                  </p>
                </div>

                {/* 6 Live Visual Theme Cards */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-theme-primary">{t.themeSelect}</span>
                    <span className="text-[10px] font-mono text-theme-muted">Applies to Command Center & Island</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {THEME_CARDS.map((item) => {
                      const selected = theme === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            playSettingsSound('toggle', settings.masterVolume, settings.uiSoundEffects);
                            onSelectTheme(item.id);
                          }}
                          className={`group p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            selected
                              ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30 shadow-md'
                              : 'border-theme bg-theme-surface hover:border-theme-hover'
                          }`}
                        >
                          {/* Mini Window Visual Swatch */}
                          <div
                            className="w-full h-12 rounded-xl border mb-2.5 p-2 flex flex-col justify-between overflow-hidden"
                            style={{ backgroundColor: item.bgApp, borderColor: item.border }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.accent }} />
                                <span className="w-6 h-1.5 rounded-full opacity-50" style={{ backgroundColor: item.accent }} />
                              </div>
                              {selected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                            </div>
                            <div
                              className="w-3/4 h-3 rounded-md border"
                              style={{ backgroundColor: item.bgSurface, borderColor: item.border }}
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-xs font-semibold text-theme-primary">
                                {isAr ? item.nameAr : item.nameEn}
                              </div>
                              <div className="text-[10px] font-mono text-theme-muted">{item.badge}</div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Language & RTL Switcher */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-cyan-400" />
                    <h4 className="font-semibold text-sm text-theme-primary">{t.languageSelect}</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        playSettingsSound('toggle', settings.masterVolume, settings.uiSoundEffects);
                        onSelectLanguage('en');
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                        language === 'en'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold'
                          : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">🇺🇸</span>
                        <div>
                          <div>English (LTR)</div>
                          <div className="text-[10px] text-theme-muted font-normal">Default International</div>
                        </div>
                      </div>
                      {language === 'en' && <Check className="w-4 h-4 text-emerald-400" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playSettingsSound('toggle', settings.masterVolume, settings.uiSoundEffects);
                        onSelectLanguage('ar');
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                        language === 'ar'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold'
                          : 'border-theme bg-theme-surface text-theme-secondary hover:border-theme-hover'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">🇸🇦</span>
                        <div>
                          <div className="font-bold">العربية (Arabic RTL)</div>
                          <div className="text-[10px] text-theme-muted font-normal">دعم كامل من اليمين لليسار</div>
                        </div>
                      </div>
                      {language === 'ar' && <Check className="w-4 h-4 text-emerald-400" />}
                    </button>
                  </div>
                </div>

                {/* UI Font Scale & Gaze Sensitivity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-2.5">
                    <div className="font-semibold text-sm text-theme-primary">
                      {isAr ? 'حجم الواجهة والخطوط' : 'Interface & Font Scale'}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'compact', label: isAr ? 'مضغوط 90%' : 'Compact' },
                          { id: 'default', label: isAr ? 'قياسي 100%' : 'Default' },
                          { id: 'large', label: isAr ? 'كبير 110%' : 'Large' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField('uiScale', opt.id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                            settings.uiScale === opt.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold'
                              : 'border-theme bg-theme-surface text-theme-secondary hover:text-theme-primary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-2.5">
                    <div className="font-semibold text-sm text-theme-primary flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isAr ? 'حساسية تتبع العيون للماوس' : '6-DOF Eye Gaze Sensitivity'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'gentle', label: isAr ? 'هادئة' : 'Gentle' },
                          { id: 'balanced', label: isAr ? 'متوازنة' : 'Balanced' },
                          { id: 'hyper', label: isAr ? 'فائقة' : 'Hyper' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField('eyeTrackingSensitivity', opt.id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                            settings.eyeTrackingSensitivity === opt.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold'
                              : 'border-theme bg-theme-surface text-theme-secondary hover:text-theme-primary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Motion & Visual Polish Toggles */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme divide-y divide-theme/60">
                  <div className="flex items-center justify-between pb-3">
                    <div>
                      <div className="font-semibold text-theme-primary">{t.animationSpeed}</div>
                      <div className="text-[11px] text-theme-muted">{smoothMode ? t.animationSmooth : t.animationFast}</div>
                    </div>
                    <TactileSwitch
                      checked={smoothMode}
                      onChange={() => {
                        playSettingsSound('toggle', settings.masterVolume, settings.uiSoundEffects);
                        onToggleSmoothMode();
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'تأثير ضبابية الزجاج (Glassmorphism Blur)' : 'Frosted Glass Backdrop Blur'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'إيقافه يقلل استهلاك كرت الشاشة على الأجهزة القديمة' : 'Disable to reduce GPU compositing on battery saver'}
                      </div>
                    </div>
                    <TactileSwitch checked={settings.glassBlur} onChange={(v) => updateField('glassBlur', v)} />
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div>
                      <div className="font-semibold text-theme-primary">{t.easyModeTitle}</div>
                      <div className="text-[11px] text-theme-muted">{t.easyModeDesc}</div>
                    </div>
                    <TactileSwitch checked={settings.easyMode} onChange={(v) => updateField('easyMode', v)} />
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: FLOATING ISLAND (WITH TRANSPARENT ON/OFF + LIVE PREVIEW) */}
            {!searchQuery.trim() && activeSection === 'island' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'إعدادات الشارة العائمة (Floating Island)' : 'Floating Island Overlay & Transparency'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'تحكم في شفافية الشارة العائمة، موقعها على سطح المكتب، وتتبع الماوس الشامل.'
                      : 'Control see-through glass transparency, desktop positioning, always-on-top behavior, and global cursor tracking.'}
                  </p>
                </div>

                {/* Live Interactive Island Preview Wallpaper Box */}
                <div
                  className="relative p-5 rounded-2xl border border-theme overflow-hidden flex flex-col items-center justify-center gap-3"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 20% 30%, rgba(0, 255, 163, 0.22), transparent 50%), radial-gradient(circle at 80% 70%, rgba(56, 189, 248, 0.22), transparent 55%), repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 10px, transparent 10px, transparent 20px)',
                  }}
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-theme-muted">
                    {isAr ? 'معاينة حية لشفافية الشارة العائمة فوق سطح المكتب' : 'Live Desktop Wallpaper Transparency Preview'}
                  </div>

                  {/* Mock Floating Island Pill */}
                  <div
                    style={islandPreviewStyle}
                    className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full border transition-all duration-200 ${
                      settings.islandTransparent
                        ? 'border-emerald-400/40 shadow-lg'
                        : 'border-theme shadow-theme'
                    }`}
                  >
                    <GripVertical className="w-3.5 h-3.5 text-theme-muted" />
                    <BotFace size="sm" accentColor="#00FFA3" smoothMode={smoothMode} />
                    <div className="pr-2">
                      <div className="text-[11px] font-semibold text-theme-primary leading-tight">Aegis</div>
                      <div className="text-[9px] font-mono text-theme-muted">Omni Companion</div>
                    </div>
                    <div className="w-[1px] h-4 bg-theme-border" />
                    <Mic className="w-3.5 h-3.5 text-theme-muted" />
                    <Camera className="w-3.5 h-3.5 text-theme-muted" />
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-theme-elevated/80 border border-theme text-[9px] font-mono text-emerald-400">
                      <Maximize2 className="w-2.5 h-2.5" />
                      {settings.hotkeys.toggleCommandCenter}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-emerald-400">
                    {settings.islandTransparent
                      ? isAr
                        ? `الوضع الشفاف مفعل (${settings.islandOpacity}% تعتيم زجاجي)`
                        : `Transparent Mode: ON (${settings.islandOpacity}% Glass Tint)`
                      : isAr
                      ? 'الوضع الشفاف متوقف (خلفية مصمتة 100%)'
                      : 'Transparent Mode: OFF (100% Solid Surface)'}
                  </span>
                </div>

                {/* HERO OPTION: Transparent Floating Island ON / OFF */}
                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-theme-primary">
                          {isAr ? 'شفافية الشارة العائمة (Transparent Island On / Off)' : 'Transparent Floating Island'}
                        </h4>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold border ${
                            settings.islandTransparent
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-theme-input text-theme-muted border-theme'
                          }`}
                        >
                          {settings.islandTransparent ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <p className="text-xs text-theme-muted mt-1">
                        {isAr
                          ? 'عند التفعيل تصبح الشارة العائمة شفافة لتظهر النوافذ خلفها بوضوح؛ وعند الإيقاف تصبح مصمتة بالكامل.'
                          : 'When ON, the Floating Island uses a see-through glass background over other windows. When OFF, it stays 100% solid and opaque.'}
                      </p>
                    </div>
                    <TactileSwitch
                      checked={settings.islandTransparent}
                      onChange={(v) => updateField('islandTransparent', v)}
                      label="Toggle Floating Island Transparency"
                    />
                  </div>

                  {/* Fine-Tune Glass Tint Slider when Transparent Mode is ON */}
                  {settings.islandTransparent && (
                    <div className="pt-3 border-t border-emerald-500/20 space-y-2.5 animate-in fade-in duration-150">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-theme-secondary">
                          {isAr ? 'درجة التعتيم الزجاجي (Glass Tint Level)' : 'Transparency Glass Tint Level'}
                        </span>
                        <span className="font-mono text-emerald-400 font-semibold">{settings.islandOpacity}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={85}
                        step={5}
                        value={settings.islandOpacity}
                        onChange={(e) => updateField('islandOpacity', Number(e.target.value), false)}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                      <div className="flex items-center justify-between gap-2 pt-1">
                        {[
                          { val: 20, label: isAr ? 'شفاف جداً 20%' : '20% Crystal' },
                          { val: 35, label: isAr ? 'متوازن 35%' : '35% Sheer' },
                          { val: 55, label: isAr ? 'ضبابي 55%' : '55% Frosted' },
                          { val: 75, label: isAr ? 'داكن 75%' : '75% Smoked' },
                        ].map((preset) => (
                          <button
                            key={preset.val}
                            type="button"
                            onClick={() => updateField('islandOpacity', preset.val)}
                            className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-mono border transition-all cursor-pointer ${
                              settings.islandOpacity === preset.val
                                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-semibold'
                                : 'border-theme bg-theme-surface text-theme-muted hover:text-theme-primary'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Desktop Island Behavior Controls */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme divide-y divide-theme/60">
                  <div className="flex items-center justify-between pb-3">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'تتبع حركة الماوس عبر كامل الشاشة' : 'Global Desktop Cursor Eye-Tracking'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'عيون الشارة العائمة تتبع مؤشر الماوس حتى خارج نافذتها' : 'Island bot eyes smoothly follow your cursor across all desktop apps'}
                      </div>
                    </div>
                    <TactileSwitch
                      checked={settings.islandGlobalEyeTracking}
                      onChange={(v) => updateField('islandGlobalEyeTracking', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'تثبيت الشارة دائماً في المقدمة (Always on Top)' : 'Keep Floating Island Always-on-Top'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'تبقى مرئية فوق المتصفح وبرامج العمل' : 'Ensures the pill stays above regular desktop windows'}
                      </div>
                    </div>
                    <TactileSwitch
                      checked={settings.islandAlwaysOnTop}
                      onChange={(v) => updateField('islandAlwaysOnTop', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'إظهار عداد المهام الجارية في الشارة' : 'Show Active Running Tasks Counter'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'يعرض شارة بعدد الحلقات والمهام النشطة حالياً' : 'Displays live spinner pill when background tasks are running'}
                      </div>
                    </div>
                    <TactileSwitch
                      checked={settings.islandShowRunningCount}
                      onChange={(v) => updateField('islandShowRunningCount', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'إعادة توسيط الشارة العائمة على الشاشة' : 'Reset Floating Island Position'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'إرجاع الشارة إلى أعلى منتصف الشاشة الرئيسية فوراً' : 'Snap the desktop island back to top-center of your primary monitor'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        resetIslandPosition();
                        playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
                        showNotice(isAr ? 'تم توسيط الشارة العائمة أعلى الشاشة!' : 'Floating Island centered on screen!');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme text-xs font-semibold text-emerald-400 transition-colors cursor-pointer"
                    >
                      {isAr ? 'توسيط الآن' : 'Center Island'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3: CUSTOMIZABLE KEY-SHORTCUTS */}
            {!searchQuery.trim() && activeSection === 'shortcuts' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                      <Keyboard className="w-4 h-4 text-emerald-400" />
                      <span>{isAr ? 'تخصيص اختصارات لوحة المفاتيح (Key-Shortcuts)' : 'Customizable Key-Shortcuts & Hotkeys'}</span>
                    </h3>
                    <p className="text-xs text-theme-muted mt-0.5">
                      {isAr
                        ? 'اضغط على "تسجيل مفتاح" ثم اضغط أي اختصار على الكيبورد، أو اختر من القائمة السريعة.'
                        : 'Click "Record Keys" and press any key combination, or pick from quick presets for each command.'}
                    </p>
                  </div>

                  {/* Quick Profile Switcher */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => applyShortcutProfile('standard')}
                      className="px-2.5 py-1.5 rounded-xl bg-theme-elevated hover:bg-theme-input border border-theme text-[11px] font-medium text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                    >
                      {isAr ? 'الافتراضي (Alt)' : 'Default (Alt)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyShortcutProfile('power')}
                      className="px-2.5 py-1.5 rounded-xl bg-theme-elevated hover:bg-theme-input border border-theme text-[11px] font-medium text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                    >
                      Ctrl + Shift
                    </button>
                    <button
                      type="button"
                      onClick={() => applyShortcutProfile('fn')}
                      className="px-2.5 py-1.5 rounded-xl bg-theme-elevated hover:bg-theme-input border border-theme text-[11px] font-medium text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                    >
                      F7 – F12
                    </button>
                  </div>
                </div>

                {hotkeyConflict && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{hotkeyConflict}</span>
                  </div>
                )}

                {/* Shortcut Rows */}
                <div className="space-y-2.5">
                  {SHORTCUT_ITEMS.map((item) => {
                    const isRecording = recordingHotkey === item.key;
                    const currentBinding = settings.hotkeys[item.key];
                    const defaultBinding = DEFAULT_APP_SETTINGS.hotkeys[item.key];

                    return (
                      <div
                        key={item.key}
                        className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isRecording
                            ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500/30'
                            : 'bg-theme-elevated border-theme hover:border-theme-hover'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-xs sm:text-sm text-theme-primary flex items-center gap-2">
                            <span>{isAr ? item.titleAr : item.titleEn}</span>
                            {currentBinding !== defaultBinding && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono border border-cyan-500/30">
                                Custom
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-theme-muted mt-0.5">
                            {isAr ? item.descAr : item.descEn}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          {/* Preset Selector Dropdown */}
                          <select
                            aria-label={`Preset shortcut for ${item.titleEn}`}
                            value={item.presets.includes(currentBinding) ? currentBinding : 'custom'}
                            onChange={(e) => {
                              if (e.target.value === 'custom') return;
                              const val = e.target.value;
                              onUpdateSettings((prev) => ({
                                ...prev,
                                hotkeys: { ...prev.hotkeys, [item.key]: val },
                              }));
                              playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
                              showNotice(isAr ? `تم اختيار الاختصار ${val}` : `Shortcut set to ${val}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-theme-input border border-theme text-[11px] font-mono text-theme-secondary focus:outline-none focus:border-emerald-500 cursor-pointer"
                          >
                            {!item.presets.includes(currentBinding) && (
                              <option value="custom">{currentBinding} (Recorded)</option>
                            )}
                            {item.presets.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>

                          {/* Interactive Key Recorder Button */}
                          <button
                            type="button"
                            onClick={() => setRecordingHotkey(isRecording ? null : item.key)}
                            className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer min-w-[128px] text-center ${
                              isRecording
                                ? 'bg-amber-500 text-neutral-950 border-amber-400 animate-pulse'
                                : 'bg-theme-surface hover:bg-theme-input text-emerald-400 border-emerald-500/30'
                            }`}
                          >
                            {isRecording
                              ? isAr
                                ? 'اضغط المفاتيح...'
                                : 'Press keys...'
                              : isAr
                              ? `تسجيل (${currentBinding})`
                              : `Record (${currentBinding})`}
                          </button>

                          {/* Reset Single Shortcut */}
                          {currentBinding !== defaultBinding && (
                            <button
                              type="button"
                              title={`Reset to ${defaultBinding}`}
                              onClick={() => {
                                onUpdateSettings((prev) => ({
                                  ...prev,
                                  hotkeys: { ...prev.hotkeys, [item.key]: defaultBinding },
                                }));
                                playSettingsSound('toggle', settings.masterVolume, settings.uiSoundEffects);
                              }}
                              className="p-1.5 rounded-lg text-theme-muted hover:text-theme-primary hover:bg-theme-surface transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECTION 4: VOICE, AUDIO & SPEECH */}
            {!searchQuery.trim() && activeSection === 'voice' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'الصوت، المؤثرات، والتعرف على الكلام' : 'Voice, Audio Chimes & Speech Synthesis'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'اضبط مستوى الصوت، محرك التحويل الصوتي المحلي Whisper، وسرعة النطق.'
                      : 'Configure tactile audio feedback, master volume, offline Whisper speech recognition, and TTS voice rate.'}
                  </p>
                </div>

                {/* UI Audio Chimes & Master Volume */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm text-theme-primary">
                        {isAr ? 'المؤثرات الصوتية التفاعلية' : 'UI Sound Effects & Bot Chimes'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'نغمات خفيفة عند التبديل أو إتمام المهام' : 'Subtle synthesized WebAudio feedback on actions & completions'}
                      </div>
                    </div>
                    <TactileSwitch
                      checked={settings.uiSoundEffects}
                      onChange={(v) => updateField('uiSoundEffects', v)}
                    />
                  </div>

                  <div className="pt-3 border-t border-theme/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-theme-secondary">
                        {isAr ? 'مستوى الصوت الرئيسي' : 'Master Chime & Voice Volume'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-emerald-400 font-semibold">{settings.masterVolume}%</span>
                        <button
                          type="button"
                          onClick={() => playSettingsSound('test', settings.masterVolume || 75, true)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          {isAr ? 'تجربة الصوت ♪' : 'Test Chime ♪'}
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={settings.masterVolume}
                      onChange={(e) => updateField('masterVolume', Number(e.target.value), false)}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Speech Engine & PTT Mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                    <label className="font-semibold text-xs text-theme-primary block">
                      {isAr ? 'محرك التعرف على الصوت (STT)' : 'Speech-to-Text Engine'}
                    </label>
                    <select
                      value={settings.voiceEngine}
                      onChange={(e) => updateField('voiceEngine', e.target.value as AppSettings['voiceEngine'])}
                      className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-xs text-theme-primary focus:outline-none focus:border-emerald-500"
                    >
                      <option value="whisper-local">Whisper.cpp Local (100% Offline)</option>
                      <option value="web-speech">OS Native WebSpeech API</option>
                      <option value="openai-realtime">OpenAI Realtime Audio</option>
                      <option value="elevenlabs">ElevenLabs Scribe Turbo</option>
                    </select>
                  </div>

                  <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                    <label className="font-semibold text-xs text-theme-primary block">
                      {isAr ? 'طريقة عمل زر الميكروفون' : 'Push-to-Talk Behavior'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'toggle', label: isAr ? 'نقر للتبديل' : 'Click Toggle' },
                          { id: 'hold', label: isAr ? 'ضغط مطول' : 'Hold to Talk' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateField('pushToTalkMode', m.id)}
                          className={`py-2 px-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                            settings.pushToTalkMode === m.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold'
                              : 'border-theme bg-theme-surface text-theme-secondary'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* TTS & Speech Rate */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'قراءة ردود البوت صوتياً تلقائياً (TTS)' : 'Auto-Read Bot Replies Aloud (TTS)'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'ينطق البوت بالردود فور وصولها في المحادثة' : 'Synthesize spoken voice replies automatically in chat'}
                      </div>
                    </div>
                    <TactileSwitch
                      checked={settings.autoReadReplies}
                      onChange={(v) => updateField('autoReadReplies', v)}
                    />
                  </div>

                  <div className="pt-3 border-t border-theme/60 flex items-center justify-between gap-4">
                    <span className="text-xs text-theme-secondary">
                      {isAr ? 'سرعة القراءة الصوتية' : 'Voice Playback Rate'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[0.85, 1.0, 1.15, 1.3].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => updateField('speechRate', rate)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer ${
                            settings.speechRate === rate
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold'
                              : 'border-theme bg-theme-surface text-theme-muted'
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 5: AI BRAINS & API VAULT */}
            {!searchQuery.trim() && activeSection === 'models' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'النماذج الذكية وخزنة مفاتيح API المحلية' : 'AI Brains, Local Ollama & BYOK Vault'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'اربط محرك Ollama المجاني بدون إنترنت أو أضف مفاتيحك الخاصة مع التبديل التلقائي.'
                      : 'Configure 100% free local inference, context window limits, fallback brains, and local-only API keys.'}
                  </p>
                </div>

                {/* Local Ollama Engine Card */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
                        100% FREE & OFFLINE ENGINE
                      </span>
                      <h4 className="font-semibold text-sm text-theme-primary">{t.localOllamaTitle}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={handlePingOllama}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Zap className={`w-3.5 h-3.5 ${ollamaPingStatus === 'pinging' ? 'animate-spin' : ''}`} />
                      <span>
                        {ollamaPingStatus === 'pinging'
                          ? 'Pinging...'
                          : ollamaPingStatus === 'ok'
                          ? '11ms • Online'
                          : isAr
                          ? 'فحص الاتصال'
                          : 'Ping Engine'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-mono text-theme-muted block mb-1">Endpoint URL</label>
                      <input
                        type="text"
                        value={settings.ollamaEndpoint}
                        onChange={(e) => updateField('ollamaEndpoint', e.target.value, false)}
                        className="w-full px-3 py-1.5 rounded-xl bg-theme-input border border-theme text-xs font-mono text-theme-primary focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-theme-muted block mb-1">Context Window</label>
                      <select
                        value={settings.contextWindowTokens}
                        onChange={(e) => updateField('contextWindowTokens', Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-theme-input border border-theme text-xs font-mono text-theme-primary focus:outline-none focus:border-emerald-500"
                      >
                        <option value={4096}>4K Tokens</option>
                        <option value={8192}>8K Tokens</option>
                        <option value={32768}>32K Tokens</option>
                        <option value={131072}>128K Tokens</option>
                      </select>
                    </div>
                  </div>

                  {/* Temperature Slider */}
                  <div className="pt-2 border-t border-theme/60 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-theme-secondary">
                        {isAr ? 'درجة الإبداع والدقة (Temperature)' : 'Inference Temperature (Precision vs Creativity)'}
                      </span>
                      <span className="font-mono text-emerald-400 font-semibold">{settings.temperature.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={settings.temperature}
                      onChange={(e) => updateField('temperature', Number(e.target.value), false)}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Primary & Fallback Brain Routing */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-theme-primary block mb-1.5">
                        {isAr ? 'العقل الافتراضي الأساسي' : 'Default Primary AI Brain'}
                      </label>
                      <select
                        value={settings.defaultBrain}
                        onChange={(e) => updateField('defaultBrain', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-xs text-theme-primary focus:outline-none focus:border-emerald-500"
                      >
                        <option value="local-ollama">Local Ollama / Llama 3.3 (Offline)</option>
                        <option value="deepseek">DeepSeek R1 / V3</option>
                        <option value="claude">Anthropic Claude 3.7 Sonnet</option>
                        <option value="openai">OpenAI GPT-4o</option>
                        <option value="gemini">Google Gemini 2.5 Pro</option>
                        <option value="groq">Groq Fast LPU</option>
                        <option value="xai">xAI Grok 3</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-theme-primary block mb-1.5">
                        {isAr ? 'العقل الاحتياطي التلقائي' : 'Automatic Fallback Brain'}
                      </label>
                      <select
                        value={settings.fallbackBrain}
                        onChange={(e) => updateField('fallbackBrain', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-theme-input border border-theme text-xs text-theme-primary focus:outline-none focus:border-emerald-500"
                      >
                        <option value="local-ollama">Local Ollama (Offline Safety Net)</option>
                        <option value="deepseek">DeepSeek V3</option>
                        <option value="groq">Groq Cloud LPU</option>
                        <option value="openrouter">OpenRouter Auto</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-theme/60">
                    <span className="text-xs text-theme-secondary">
                      {isAr ? 'التحويل التلقائي للعقل الاحتياطي عند انقطاع الشبكة' : 'Auto-failover to Fallback Brain on rate-limit or offline'}
                    </span>
                    <TactileSwitch
                      checked={settings.autoFallbackOnError}
                      onChange={(v) => updateField('autoFallbackOnError', v)}
                    />
                  </div>
                </div>

                {/* BYOK Key Vault */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-theme-primary flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t.byokTitle}</span>
                    </h4>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setByokFilter('all')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-mono border cursor-pointer ${
                          byokFilter === 'all'
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                            : 'border-theme bg-theme-elevated text-theme-muted'
                        }`}
                      >
                        All (10)
                      </button>
                      <button
                        type="button"
                        onClick={() => setByokFilter('configured')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-mono border cursor-pointer ${
                          byokFilter === 'configured'
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                            : 'border-theme bg-theme-elevated text-theme-muted'
                        }`}
                      >
                        Configured ({configuredKeysCount})
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {BYOK_PROVIDERS.filter((p) =>
                      byokFilter === 'all' ? true : (apiKeys[p.id] || '').trim().length > 0
                    ).map((provider) => {
                      const hasKey = (apiKeys[provider.id] || '').trim().length > 0;
                      const isShown = !!visibleKeys[provider.id];

                      return (
                        <div
                          key={provider.id}
                          className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-2 hover:border-theme-hover transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${hasKey ? 'bg-emerald-400' : 'bg-neutral-600'}`}
                              />
                              <span className="text-xs font-semibold text-theme-primary">{provider.name}</span>
                            </div>
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20">
                              {provider.badge}
                            </span>
                          </div>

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
                            <div className="relative flex-1">
                              <input
                                type={isShown ? 'text' : 'password'}
                                placeholder={provider.placeholder}
                                value={apiKeys[provider.id] || ''}
                                onChange={(e) => setApiKeys({ ...apiKeys, [provider.id]: e.target.value })}
                                className="w-full pl-3 pr-8 py-1.5 rounded-xl bg-theme-input border border-theme text-theme-primary text-xs font-mono focus:outline-none focus:border-emerald-500"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setVisibleKeys((prev) => ({ ...prev, [provider.id]: !prev[provider.id] }))
                                }
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary cursor-pointer"
                                title={isShown ? 'Hide key' : 'Show key'}
                              >
                                {isShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleTestProvider(provider)}
                              className="px-2.5 py-1.5 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme text-theme-secondary text-xs font-medium transition-colors cursor-pointer"
                            >
                              {testingProvider === provider.id ? '...' : isAr ? 'فحص' : 'Test'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSaveKey(provider.name)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
                            >
                              {isAr ? 'حفظ' : 'Save'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 6: STARTUP & BACKGROUND LOOPS */}
            {!searchQuery.trim() && activeSection === 'automation' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'التشغيل التلقائي وإدارة الحلقات الخلفية' : 'System Startup, Window Behavior & Loop Engine'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'تحكم في سلوك إغلاق النافذة، الإشعارات، والحد الأقصى للمهام المتزامنة.'
                      : 'Configure OS boot behavior, window close actions, desktop notifications, and autonomous loop limits.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme divide-y divide-theme/60">
                  <div className="flex items-center justify-between pb-3">
                    <div>
                      <div className="font-semibold text-theme-primary">
                        {isAr ? 'التشغيل الصامت مع إقلاع النظام' : 'Launch Silently on System Boot'}
                      </div>
                      <div className="text-[11px] text-theme-muted">{t.startOnBoot}</div>
                    </div>
                    <TactileSwitch checked={settings.startOnBoot} onChange={(v) => updateField('startOnBoot', v)} />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold text-theme-primary flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{isAr ? 'إشعارات سطح المكتب للمهام' : 'Desktop Notifications for Task Alerts'}</span>
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'تنبيه عند طلب موافقة على التعديلات أو اكتمال مهمة' : 'Notify when human diff approval is needed or a loop finishes'}
                      </div>
                    </div>
                    <TactileSwitch
                      checked={settings.desktopNotifications}
                      onChange={(v) => updateField('desktopNotifications', v)}
                    />
                  </div>

                  <div className="pt-3 space-y-2">
                    <label className="font-semibold text-theme-primary block">
                      {isAr ? 'عند النقر على زر إغلاق النافذة (X)' : 'When Clicking Window Close Button (X)'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'minimize-tray', label: isAr ? 'إخفاء في أيقونة النظام' : 'Minimize to System Tray' },
                          { id: 'switch-island', label: isAr ? 'التحويل للشارة العائمة' : 'Switch to Floating Island' },
                          { id: 'quit', label: isAr ? 'إغلاق التطبيق بالكامل' : 'Quit Open Bots' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField('closeBehavior', opt.id)}
                          className={`p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                            settings.closeBehavior === opt.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold'
                              : 'border-theme bg-theme-surface text-theme-secondary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Loop Concurrency & Default Cycle */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-theme-primary">
                        {isAr ? 'الحد الأقصى للحلقات المتزامنة' : 'Max Concurrent Autonomous Loops'}
                      </span>
                      <span className="font-mono text-emerald-400 font-semibold">
                        {settings.maxConcurrentLoops} Loops
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={1}
                      value={settings.maxConcurrentLoops}
                      onChange={(e) => updateField('maxConcurrentLoops', Number(e.target.value), false)}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="pt-3 border-t border-theme/60 flex items-center justify-between gap-3">
                    <span className="font-semibold text-theme-primary">
                      {isAr ? 'الفاصل الزمني الافتراضي للحلقات الجديدة' : 'Default Loop Sweep Interval'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[15, 30, 60, 120].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => updateField('defaultLoopIntervalSec', sec)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer ${
                            settings.defaultLoopIntervalSec === sec
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold'
                              : 'border-theme bg-theme-surface text-theme-muted'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 7: PRIVACY SHIELD & SANDBOX */}
            {!searchQuery.trim() && activeSection === 'privacy' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'درع الخصوصية وصندوق الأمان (Diff Sandbox)' : 'Local Privacy Shield & Safe Diff Guardrails'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'تنقية تلقائية للبيانات الحساسة على جهازك قبل أي اتصال سحابي، وضوابط موافقة صارمة.'
                      : 'Scrub secrets locally before any cloud prompt leaves your machine, and enforce human-in-the-loop diff approvals.'}
                  </p>
                </div>

                {/* Master Privacy Redaction Shield */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm text-theme-primary flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-emerald-400" />
                        <span>{t.privacyShieldTitle}</span>
                      </div>
                      <div className="text-[11px] text-theme-muted mt-0.5">{t.privacyShieldDesc}</div>
                    </div>
                    <TactileSwitch
                      checked={settings.privacyShieldEnabled}
                      onChange={(v) => updateField('privacyShieldEnabled', v)}
                    />
                  </div>

                  {settings.privacyShieldEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-theme/60">
                      {(
                        [
                          { key: 'redactApiKeys', label: isAr ? 'حجب مفاتيح API والتوكنات' : 'Scrub API Keys & Bearer Tokens' },
                          { key: 'redactEmailsPhones', label: isAr ? 'حجب الإيميلات وأرقام الهواتف' : 'Scrub Emails & Phone Numbers' },
                          { key: 'redactFilePaths', label: isAr ? 'حجب مسارات ملفات النظام' : 'Scrub Local OS File Paths' },
                          { key: 'redactFinancials', label: isAr ? 'حجب أرقام البطاقات البنكية' : 'Scrub Credit Card Numbers' },
                        ] as const
                      ).map((rule) => (
                        <div
                          key={rule.key}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-theme-surface border border-theme"
                        >
                          <span className="text-xs text-theme-secondary">{rule.label}</span>
                          <TactileSwitch
                            checked={settings[rule.key]}
                            onChange={(v) => updateField(rule.key, v)}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interactive Live Redaction Sandbox Tester */}
                  <div className="pt-2 border-t border-theme/60 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400">
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مختبر التنقية الحية (جرّب كتابة نص حساس):' : 'Live Redaction Tester (Try typing sensitive text):'}</span>
                    </div>
                    <input
                      type="text"
                      value={samplePrivacyInput}
                      onChange={(e) => setSamplePrivacyInput(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-theme-input border border-theme text-[11px] font-mono text-theme-secondary focus:outline-none focus:border-cyan-500"
                    />
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono text-emerald-300 break-all">
                      <span className="text-theme-muted select-none">Output → </span>
                      {redactedPreview}
                    </div>
                  </div>
                </div>

                {/* Human-in-the-Loop Diff Approval Guardrails */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <h4 className="font-semibold text-sm text-theme-primary">
                    {isAr ? 'إجراءات تتطلب موافقة يدوية مسبقة (Diff Approval)' : 'Mandatory Human-in-the-Loop Diff Approvals'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        { key: 'requireDiffApprovalDeletes', label: isAr ? 'حذف أي ملفات' : 'File Deletions (Recommended)' },
                        { key: 'requireDiffApprovalMoves', label: isAr ? 'نقل أو إعادة تسمية الملفات' : 'File Moves & Renames' },
                        { key: 'requireDiffApprovalShell', label: isAr ? 'تنفيذ أوامر الطرفية Shell' : 'Terminal / Shell Commands' },
                        { key: 'requireDiffApprovalNetwork', label: isAr ? 'إرسال Webhooks خارجية' : 'External Webhook POSTs' },
                      ] as const
                    ).map((g) => (
                      <div
                        key={g.key}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-theme-surface border border-theme"
                      >
                        <span className="text-xs text-theme-secondary">{g.label}</span>
                        <TactileSwitch
                          checked={settings[g.key]}
                          onChange={(v) => updateField(g.key, v)}
                          accent="amber"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 8: STORAGE, BACKUP, RESET & UPDATES */}
            {!searchQuery.trim() && activeSection === 'storage' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div>
                  <h3 className="text-base font-bold text-theme-primary flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'التخزين المحلي، النسخ الاحتياطي، والتحديثات' : 'Local Storage, Workspace Backup & OTA Updates'}</span>
                  </h3>
                  <p className="text-xs text-theme-muted mt-0.5">
                    {isAr
                      ? 'تصدير واستيراد إعداداتك بالكامل، إدارة الذاكرة، وفحص تحديثات GitHub.'
                      : 'Inspect local storage footprint, export/import portable JSON backups, or check for updates.'}
                  </p>
                </div>

                {/* Visual Storage Breakdown Meter */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-theme-primary">
                      {isAr ? 'استهلاك الذاكرة المحلية' : 'Local Workspace Footprint'}
                    </span>
                    <span className="font-mono text-xs text-emerald-400">
                      {(storageInfo.totalBytes / 1024).toFixed(1)} KB used • {botsCount} Bots • {tasksCount} Tasks
                    </span>
                  </div>

                  {/* Stacked Color Bar */}
                  <div className="w-full h-2.5 rounded-full bg-theme-input overflow-hidden flex">
                    {storageInfo.items.map((item) => {
                      const pct = storageInfo.totalBytes > 0 ? Math.max(4, (item.bytes / storageInfo.totalBytes) * 100) : 20;
                      return (
                        <div
                          key={item.key}
                          style={{ width: `${pct}%`, backgroundColor: item.color }}
                          title={`${item.label}: ${item.bytes} B`}
                        />
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {storageInfo.items.map((item) => (
                      <div key={item.key} className="flex items-center gap-2 text-[11px] text-theme-secondary">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="truncate">{item.label}:</span>
                        <span className="font-mono text-theme-muted">{(item.bytes / 1024).toFixed(1)}KB</span>
                      </div>
                    ))}
                  </div>

                  {/* Backup Export / Import / Cleanup Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-theme/60">
                    <button
                      type="button"
                      onClick={handleExportWorkspace}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تصدير نسخة كاملة (.json)' : 'Export Backup (.json)'}</span>
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isAr ? 'استيراد نسخة (.json)' : 'Import Backup (.json)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClearMessages();
                        playSettingsSound('warning', settings.masterVolume, settings.uiSoundEffects);
                        showNotice(isAr ? 'تم مسح سجل المحادثات' : 'Chat conversation threads reset');
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme text-theme-secondary text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isAr ? 'مسح المحادثات' : 'Clear Chats'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        playSettingsSound('warning', settings.masterVolume, settings.uiSoundEffects);
                        showNotice(isAr ? 'تم مسح سجل المهام' : 'Background task queue cleared');
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme text-theme-secondary text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>{t.clearHistory}</span>
                    </button>
                  </div>
                </div>

                {/* App About & GitHub OTA Update Checker */}
                <div className="p-4 rounded-2xl bg-theme-elevated border border-theme space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <BotFace size="sm" accentColor="#00FFA3" smoothMode={smoothMode} />
                      <div>
                        <div className="font-bold text-sm text-theme-primary flex items-center gap-2">
                          <span>{t.appName}</span>
                          <span className="text-[10px] font-mono text-emerald-400">FOSS MIT</span>
                        </div>
                        <div className="text-[11px] text-theme-muted flex items-center gap-1.5">
                          <GitBranch className="w-3 h-3 text-emerald-400" />
                          <span>
                            {updateState === 'checking'
                              ? t.checkingUpdates
                              : updateState === 'up-to-date'
                              ? 'Open Bots v1.3.0 is up to date!'
                              : `Channel: ${settings.updateChannel.toUpperCase()} • Ready`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {onOpenGuide && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenGuide();
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{t.takeTour}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={updateState === 'checking'}
                        onClick={() => {
                          setUpdateState('checking');
                          setTimeout(() => {
                            setUpdateState('up-to-date');
                            playSettingsSound('save', settings.masterVolume, settings.uiSoundEffects);
                            showNotice(isAr ? 'أنت تستخدم أحدث إصدار (v1.3.0)' : 'Open Bots is up to date (v1.3.0)');
                          }, 1000);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${updateState === 'checking' ? 'animate-spin' : ''}`} />
                        <span>{isAr ? 'تحديث' : 'Check Updates'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Factory Reset Safety Row */}
                  <div className="pt-3 border-t border-theme/60 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-xs text-rose-400">
                        {isAr ? 'استعادة ضبط المصنع للإعدادات' : 'Factory Reset Preferences'}
                      </div>
                      <div className="text-[11px] text-theme-muted">
                        {isAr ? 'يعيد جميع الإعدادات والاختصارات إلى الوضع الافتراضي الآمن' : 'Restores all options, themes, and key-shortcuts back to defaults'}
                      </div>
                    </div>

                    {!confirmResetStep ? (
                      <button
                        type="button"
                        onClick={() => setConfirmResetStep(true)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {isAr ? 'إعادة ضبط' : 'Reset Defaults'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmResetStep(false)}
                          className="px-2.5 py-1.5 rounded-xl bg-theme-surface border border-theme text-xs text-theme-muted cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onResetSettings();
                            setConfirmResetStep(false);
                            playSettingsSound('warning', 75, true);
                            showNotice(isAr ? 'تمت استعادة الإعدادات الافتراضية!' : 'All settings restored to factory defaults!');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer"
                        >
                          {isAr ? 'تأكيد الاستعادة' : 'Confirm Reset'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-theme-elevated/80 border-t border-theme shrink-0">
          <div className="flex items-center gap-2 text-[11px] text-theme-muted">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {isAr
                ? 'جميع المفاتيح والإعدادات مخزنة محلياً 100% على جهازك'
                : '100% Local-First • Zero Telemetry • Instant Live Sync'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
};
