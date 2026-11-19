export type Language = 'en' | 'ar';
export type Theme = 'dark' | 'light' | 'neon-green';

export interface Translations {
  appName: string;
  appSubtitle: string;
  pillRunning: string;
  pillCompanion: string;
  diffApprovalRequired: string;
  tasksRunning: string;
  pushToTalk: string;
  voiceListening: string;
  snapScreen: string;
  expandCommand: string;
  altSpace: string;
  activeChat: string;
  botFleet: string;
  backgroundTasks: string;
  createSpecialist: string;
  settingsAndKeys: string;
  minimizeToPill: string;
  runningSilently: string;
  monitoringBackground: string;
  openCommandCenter: string;
  yourBotFleet: string;
  botFleetSubtitle: string;
  createNewBot: string;
  makeActive: string;
  chatting: string;
  runNow: string;
  pause: string;
  activate: string;
  runs: string;
  backgroundAgentTasks: string;
  backgroundTasksSubtitle: string;
  clearCompleted: string;
  reviewDiff: string;
  humanInTheLoop: string;
  triggeredBy: string;
  zeroDataLoss: string;
  temporarySnapshot: string;
  rejectAndAbort: string;
  approveAndExecute: string;
  createCustomBot: string;
  stepOf: string;
  step1Title: string;
  step2Title: string;
  step3Title: string;
  step4Title: string;
  appearanceAndFace: string;
  livePreviewHint: string;
  faceStyle: string;
  cyberAccentColor: string;
  botName: string;
  purposeTagline: string;
  chooseArchetype: string;
  generalCompanion: string;
  generalCompanionDesc: string;
  singleTaskSpecialist: string;
  singleTaskDesc: string;
  multiTaskWorkflow: string;
  multiTaskDesc: string;
  whenWakeUp: string;
  recurringSchedule: string;
  recurringScheduleDesc: string;
  folderWatcher: string;
  folderWatcherDesc: string;
  globalHotkeyOnly: string;
  globalHotkeyDesc: string;
  clipboardTrigger: string;
  clipboardTriggerDesc: string;
  triggerDetailsPath: string;
  selectAiBrain: string;
  toolPermissions: string;
  back: string;
  nextStep: string;
  createAndDeploy: string;
  configuration: string;
  configSubtitle: string;
  tabGeneral: string;
  tabModels: string;
  tabPrivacy: string;
  tabThemeLang: string;
  tabMonetization: string;
  easyModeTitle: string;
  easyModeDesc: string;
  systemTrayHotkey: string;
  systemTrayHotkeyDesc: string;
  startOnBoot: string;
  localOllamaTitle: string;
  localOllamaDesc: string;
  connected: string;
  byokTitle: string;
  privacyShieldTitle: string;
  privacyShieldDesc: string;
  screenPermissionTitle: string;
  screenPermissionDesc: string;
  languageSelect: string;
  themeSelect: string;
  themeDark: string;
  themeLight: string;
  themeNeon: string;
  animationSpeed: string;
  animationSmooth: string;
  animationFast: string;
  dataManagement: string;
  clearHistory: string;
  exportMemory: string;
  done: string;
  typeMessagePlaceholder: string;
  diffApprovedMessage: string;
  diffRejectedMessage: string;
  screenAnalyzed: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Open Bots',
    appSubtitle: 'FOSS Ambient Suite',
    pillRunning: 'Running',
    pillCompanion: 'Omni Companion',
    diffApprovalRequired: 'Diff Approval',
    tasksRunning: 'tasks running',
    pushToTalk: 'Push to talk',
    voiceListening: 'Listening...',
    snapScreen: 'Snap Screen Context',
    expandCommand: 'Expand Command Center',
    altSpace: 'Alt+Space',
    activeChat: 'Active Bot Chat',
    botFleet: 'Bot Fleet',
    backgroundTasks: 'Background Tasks',
    createSpecialist: 'Create Specialist Bot',
    settingsAndKeys: 'Settings & Options',
    minimizeToPill: 'Minimize to Pill',
    runningSilently: 'Open Bots is Running Silently',
    monitoringBackground: 'Your ambient copilot and specialist bots are monitoring background triggers.',
    openCommandCenter: 'Open Command Center (Alt + Space)',
    yourBotFleet: 'Your Bot Fleet',
    botFleetSubtitle: 'Manage your general ambient companion, single-task micro-bots, and multi-stage workflow conductors.',
    createNewBot: 'Create New Bot',
    makeActive: 'Make Active',
    chatting: 'Chatting',
    runNow: 'Run Now',
    pause: 'Pause',
    activate: 'Activate',
    runs: 'runs',
    backgroundAgentTasks: 'Background Agent Tasks',
    backgroundTasksSubtitle: 'Asynchronous automations running silently on your system without interrupting your flow.',
    clearCompleted: 'Clear Completed',
    reviewDiff: 'Review Diff',
    humanInTheLoop: 'Human-in-the-Loop Approval Required',
    triggeredBy: 'Triggered by',
    zeroDataLoss: 'Zero data loss protection',
    temporarySnapshot: 'A temporary snapshot is stored in .openbot/history. You can undo this action with one click at any time.',
    rejectAndAbort: 'Reject & Abort',
    approveAndExecute: 'Approve & Execute Action',
    createCustomBot: 'Create a Custom Bot',
    stepOf: 'Step',
    step1Title: 'Appearance & Face',
    step2Title: 'Bot Archetype',
    step3Title: 'Triggers & Schedule',
    step4Title: 'Brain & Tools',
    appearanceAndFace: 'Appearance & Animated Face',
    livePreviewHint: 'Live Interactive Face Preview (Move mouse to gaze, blinks automatically)',
    faceStyle: 'Face Style & Expressions',
    cyberAccentColor: 'Accent Color',
    botName: 'Bot Name',
    purposeTagline: 'Purpose / Tagline',
    chooseArchetype: 'Choose How This Bot Operates',
    generalCompanion: 'General Ambient Companion',
    generalCompanionDesc: 'Always available via hotkey (Alt+Space). Screen-aware, clipboard-aware, answers any prompt.',
    singleTaskSpecialist: 'Single-Task Specialist',
    singleTaskDesc: 'Dedicated to one specific job (e.g. organizing Downloads, monitoring a price, renaming invoices).',
    multiTaskWorkflow: 'Multi-Task Workflow Conductor',
    multiTaskDesc: 'Chains multiple automated steps in sequence (e.g. Scrape -> Summarize -> Image -> Export).',
    whenWakeUp: 'When Should This Bot Wake Up and Run?',
    recurringSchedule: 'Recurring Schedule',
    recurringScheduleDesc: 'Every 15m, 1h, or daily at 8 AM',
    folderWatcher: 'Folder Watcher',
    folderWatcherDesc: 'Triggers when a file is added/changed',
    globalHotkeyOnly: 'Global Hotkey Only',
    globalHotkeyDesc: 'Wakes up only when you invoke it',
    clipboardTrigger: 'Clipboard Trigger',
    clipboardTriggerDesc: 'Triggers when specific text/links are copied',
    triggerDetailsPath: 'Trigger Details / Path',
    selectAiBrain: 'Select AI Brain',
    toolPermissions: 'Tool Permissions',
    back: 'Back',
    nextStep: 'Next Step',
    createAndDeploy: 'Create & Deploy Bot',
    configuration: 'Open Bots Configuration',
    configSubtitle: 'Manage AI providers, background permissions, themes, and language',
    tabGeneral: 'General',
    tabThemeLang: 'Theme & Language',
    tabModels: 'AI Brains & Keys',
    tabPrivacy: 'Privacy Shield',
    tabMonetization: 'FOSS & Revenue',
    easyModeTitle: 'Newbie-Friendly "Easy Mode"',
    easyModeDesc: 'Hides raw tokens and complex sliders. Keeps UI ultra-clean and intuitive.',
    systemTrayHotkey: 'System Tray & Ambient Hotkey',
    systemTrayHotkeyDesc: 'Global trigger: Alt + Space (Windows/Linux) or Cmd + Space (Mac).',
    startOnBoot: 'Start silently in background on OS boot enabled',
    localOllamaTitle: 'Local Ollama / Llama.cpp Engine',
    localOllamaDesc: 'Detected at http://localhost:11434',
    connected: 'Connected',
    byokTitle: 'BYOK (Bring Your Own Key) for Frontier Models:',
    privacyShieldTitle: 'Local Privacy Redaction Shield',
    privacyShieldDesc: 'Automatically scrubs API keys, emails, phone numbers, and credentials before prompts leave your machine.',
    screenPermissionTitle: 'Screen Awareness Permission',
    screenPermissionDesc: 'Open Bots never streams your screen continuously. Screen capture only fires on explicit user snapshot.',
    languageSelect: 'Interface Language / لغة الواجهة',
    themeSelect: 'Color Theme / مظهر التطبيق',
    themeDark: 'Obsidian Dark (Default)',
    themeLight: 'Clean Daylight (Light)',
    themeNeon: 'Cyber Neon-Green (OLED)',
    animationSpeed: 'Animation Smoothness & Micro-Movements',
    animationSmooth: 'Ultra Smooth & Organic (Default)',
    animationFast: 'Snappy & Minimal',
    dataManagement: 'Local Data & Cache Manager',
    clearHistory: 'Clear Task History',
    exportMemory: 'Export Memory Graph (JSON)',
    done: 'Done',
    typeMessagePlaceholder: 'Ask bot or type instruction...',
    diffApprovedMessage: 'Approved! Files organized safely. Rollback point saved.',
    diffRejectedMessage: 'Action rejected by user. No files were modified.',
    screenAnalyzed: 'Screen snapshot captured! Analyzed active window context.',
  },
  ar: {
    appName: 'أوبن بوتس (Open Bots)',
    appSubtitle: 'مساعد الذكاء الاصطناعي مفتوح المصدر',
    pillRunning: 'يعمل',
    pillCompanion: 'المساعد الشامل',
    diffApprovalRequired: 'موافقة على التعديل',
    tasksRunning: 'مهام قيد التشغيل',
    pushToTalk: 'اضغط للتحدث',
    voiceListening: 'جارٍ الاستماع...',
    snapScreen: 'التقاط الشاشة وتحليلها',
    expandCommand: 'فتح مركز التحكم',
    altSpace: 'Alt+Space',
    activeChat: 'محادثة البوت النشط',
    botFleet: 'أسطول البوتات',
    backgroundTasks: 'المهام الخلفية',
    createSpecialist: 'إنشاء بوت متخصص',
    settingsAndKeys: 'الإعدادات والخيارات',
    minimizeToPill: 'تصغير إلى الشارة العائمة',
    runningSilently: 'أوبن بوتس يعمل بهدوء في الخلفية',
    monitoringBackground: 'المساعد الشامل والبوتات المتخصصة تراقب الأوامر الخلفية تلقائياً دون مقاطعتك.',
    openCommandCenter: 'فتح مركز التحكم (Alt + Space)',
    yourBotFleet: 'أسطول البوتات المخصص',
    botFleetSubtitle: 'إدارة المساعد الشامل، والبوتات أحادية المهمة، وسلاسل المهام المؤتمتة.',
    createNewBot: 'إنشاء بوت جديد',
    makeActive: 'تعيين كنشط',
    chatting: 'نشط الآن',
    runNow: 'تشغيل الآن',
    pause: 'إيقاف مؤقت',
    activate: 'تفعيل',
    runs: 'عمليات',
    backgroundAgentTasks: 'مهام الوكلاء في الخلفية',
    backgroundTasksSubtitle: 'أتمتة ذكية تعمل في الخلفية دون أي تشتيت لك أثناء عملك.',
    clearCompleted: 'مسح المكتملة',
    reviewDiff: 'مراجعة التغييرات',
    humanInTheLoop: 'مطلوب موافقة المستخدم الصريحة',
    triggeredBy: 'بواسطة',
    zeroDataLoss: 'حماية كاملة ضد فقدان البيانات',
    temporarySnapshot: 'تم حفظ نسخة احتياطية في .openbot/history. يمكنك التراجع عن هذا الإجراء بنقرة واحدة.',
    rejectAndAbort: 'رفض وإلغاء',
    approveAndExecute: 'موافقة وتنفيذ الإجراء',
    createCustomBot: 'إنشاء بوت مخصص',
    stepOf: 'الخطوة',
    step1Title: 'المظهر والوجه المتحرك',
    step2Title: 'نوع البوت ومهامه',
    step3Title: 'المشغلات والجدولة',
    step4Title: 'العقل الذكي والأدوات',
    appearanceAndFace: 'المظهر والوجه التفاعلي',
    livePreviewHint: 'معاينة حية وتفاعلية (حرك الماوس لتوجيه النظر، يرمش تلقائياً)',
    faceStyle: 'نمط الوجه والتعبيرات',
    cyberAccentColor: 'لون التمييز السيبراني',
    botName: 'اسم البوت',
    purposeTagline: 'الهدف / الوصف المختصر',
    chooseArchetype: 'اختر طريقة عمل البوت',
    generalCompanion: 'مساعد عام دائم الحضور',
    generalCompanionDesc: 'جاهز دائماً عبر الاختصار (Alt+Space). يدرك الشاشة والحافظة ويجيب على أي سؤال.',
    singleTaskSpecialist: 'متخصص بمهمة واحدة',
    singleTaskDesc: 'مخصص لمهمة محددة (مثل: تنظيم مجلد التنزيلات، مراقبة هبوط الأسعار، تصنيف الفواتير).',
    multiTaskWorkflow: 'قائد سلاسل المهام المتعددة',
    multiTaskDesc: 'ينفذ خطوات متتالية تلقائياً (مثال: جلب الأخبار -> التلخيص -> توليد صورة -> تصدير).',
    whenWakeUp: 'متى يجب أن يستيقظ هذا البوت ويبدأ العمل؟',
    recurringSchedule: 'جدول زمني متكرر',
    recurringScheduleDesc: 'كل 15 دقيقة، كل ساعة، أو يومياً 8 صباحاً',
    folderWatcher: 'مراقب المجلدات والملفات',
    folderWatcherDesc: 'يعمل تلقائياً فور إضافة أو تعديل ملف',
    globalHotkeyOnly: 'عبر الاختصار العام فقط',
    globalHotkeyDesc: 'يستيقظ فقط عند استدعائه يدوياً',
    clipboardTrigger: 'مشغل الحافظة التلقائي',
    clipboardTriggerDesc: 'يعمل عند نسخ نصوص أو روابط معينة',
    triggerDetailsPath: 'تفاصيل المشغل أو المسار',
    selectAiBrain: 'اختر نموذج الذكاء الاصطناعي',
    toolPermissions: 'صلاحيات الأدوات',
    back: 'رجوع',
    nextStep: 'الخطوة التالية',
    createAndDeploy: 'إنشاء وإطلاق البوت',
    configuration: 'إعدادات أوبن بوتس',
    configSubtitle: 'إدارة النماذج الذكية، الصلاحيات، المظهر، واللغة',
    tabGeneral: 'عام',
    tabThemeLang: 'المظهر واللغة',
    tabModels: 'المفاتيح والنماذج',
    tabPrivacy: 'درع الخصوصية',
    tabMonetization: 'المصدر المفتوح والعوائد',
    easyModeTitle: 'الوضع السهل للمبتدئين',
    easyModeDesc: 'يخفي المؤشرات التقنية المعقدة ويحافظ على واجهة بسيطة وواضحة.',
    systemTrayHotkey: 'أيقونة النظام والاختصار السريع',
    systemTrayHotkeyDesc: 'الاختصار العام: Alt + Space (ويندوز ولينكس) أو Cmd + Space (ماك).',
    startOnBoot: 'مفعل: بدء التشغيل تلقائياً في الخلفية مع إقلاع الجهاز',
    localOllamaTitle: 'المحرك المحلي أولاما (Ollama / Llama.cpp)',
    localOllamaDesc: 'تم الاتصال محلياً عبر http://localhost:11434',
    connected: 'متصل ومجاني 100%',
    byokTitle: 'استخدام مفاتيحك الخاصة للنماذج العالمية (BYOK):',
    privacyShieldTitle: 'درع تنقية البيانات والخصوصية المحلية',
    privacyShieldDesc: 'يحجب كلمات المرور، المفاتيح السرية، والإيميلات محلياً قبل إرسال أي نص للسحابة.',
    screenPermissionTitle: 'إذن فحص الشاشة الآمن',
    screenPermissionDesc: 'أوبن بوتس لا يبث شاشتك باستمرار أبداً. يتم الالتقاط فقط عند طلبك الصريح.',
    languageSelect: 'لغة الواجهة (Language)',
    themeSelect: 'المظهر والألوان (Theme)',
    themeDark: 'الأسود البركاني (الافتراضي)',
    themeLight: 'النهاري الناصع (فاتح)',
    themeNeon: 'النيون السيبراني (شاشات OLED)',
    animationSpeed: 'نعومة حركة الوجه والطرفات',
    animationSmooth: 'فائقة النعومة وحيوية طبيعية (افتراضي)',
    animationFast: 'سريعة وموجزة',
    dataManagement: 'إدارة الذاكرة والملفات المحلية',
    clearHistory: 'مسح سجل المهام المؤقتة',
    exportMemory: 'تصدير شجرة المعرفة (JSON)',
    done: 'تم وحفظ',
    typeMessagePlaceholder: 'اسأل البوت أو اكتب أمراً للبدء...',
    diffApprovedMessage: 'تمت الموافقة بنجاح! تم تنظيم الملفات بأمان وحفظ نقطة استرجاع.',
    diffRejectedMessage: 'تم رفض الإجراء. لم يتم تعديل أي ملف في جهازك.',
    screenAnalyzed: 'تم التقاط الشاشة وتحليل النافذة النشطة بنجاح!',
  },
};
