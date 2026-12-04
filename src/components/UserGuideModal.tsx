import React, { useState } from 'react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { BotFace } from './BotFace';
import { AppLogo } from './AppLogo';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  GripVertical, 
  Minimize2, 
  RefreshCw, 
  ShieldCheck, 
  Cpu, 
  Keyboard, 
  BookOpen, 
  Check, 
  Repeat,
  ShieldAlert
} from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  smoothMode?: boolean;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  smoothMode = true,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'tour' | 'docs'>('tour');
  const [tourStep, setTourStep] = useState(0);

  if (!isOpen) return null;

  const tourSteps = [
    {
      id: 'island',
      badge: 'Step 1 of 5',
      title: language === 'ar' ? 'الجزيرة العائمة التفاعلية والإخفاء التلقائي' : 'Ambient Floating Island & Smart Minimization',
      tagline: language === 'ar' ? 'تحكم سريع وخفيف على سطح المكتب' : 'Lightweight desktop companion that gets out of your way',
      icon: GripVertical,
      accent: '#00FFA3',
      content: (
        <div className="space-y-3.5">
          <p className="text-xs text-theme-secondary leading-relaxed">
            {language === 'ar'
              ? 'الجزيرة العائمة (Floating Island) هي واجهة Open Bots الخفيفة التي تستقر بأناقة على شاشتك. يمكنك سحبها إلى أي مكان يناسب سير عملك.'
              : 'The Floating Island is your ambient desktop pill. It floats unobtrusively above other windows and can be dragged anywhere on your screen.'}
          </p>

          <div className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Minimize2 className="w-4 h-4" />
              <span>{language === 'ar' ? 'الإخفاء التلقائي عند التوسيع' : 'Auto-Hides When Command Center Opens'}</span>
            </div>
            <p className="text-[11px] text-theme-muted leading-relaxed">
              {language === 'ar'
                ? 'عند النقر على "توسيع مركز التحكم" أو الضغط على Alt + Space، تختفي الجزيرة العائمة تلقائياً لتوفير مساحة عمل نظيفة وكاملة! وعند تصغير النافذة، تعود الجزيرة للظهور فوراً.'
                : 'When you expand the full Command Center (or press Alt + Space), the Floating Island automatically disappears to give you full focus. When minimized, it returns seamlessly.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-theme-surface border border-theme">
              <span className="font-semibold text-theme-primary block mb-1">
                {language === 'ar' ? 'تبديل البوتات بنقرة واحدة' : '1-Click Bot Switching'}
              </span>
              <span className="text-theme-muted">
                {language === 'ar' ? 'انقر على صورة البوت في الجزيرة لتبديل البوت النشط فوراً.' : 'Click the bot avatar on the island to switch active bots.'}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-theme-surface border border-theme">
              <span className="font-semibold text-theme-primary block mb-1">
                {language === 'ar' ? 'الاختصار السريع' : 'Global Hotkey'}
              </span>
              <span className="text-theme-muted">
                {language === 'ar' ? 'اضغط Alt + Space في أي وقت لفتح أو تصغير مركز التحكم.' : 'Press Alt + Space anywhere to toggle the Command Center.'}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'models',
      badge: 'Step 2 of 5',
      title: language === 'ar' ? 'نماذج الوجوه الـ 5 المتجهية والتتبع الحي' : '5 Vector Bot Architectures & Live Faces',
      tagline: language === 'ar' ? 'أعين تتبع مؤشر الماوس وطرفات طبيعية' : 'Expressive cursor-tracking eyes with natural blinking',
      icon: Sparkles,
      accent: '#00D8F6',
      content: (
        <div className="space-y-3.5">
          <p className="text-xs text-theme-secondary leading-relaxed">
            {language === 'ar'
              ? 'يحتوي أوبن بوتس على 5 نماذج متجهية فريدة مبنية مباشرة من ملفات SVG الـ 5 المخصصة. تتفاعل أعين البوتات مع مكان مؤشر الماوس وتطرف بشكل عضوي غير متكرر.'
              : 'Open Bots features 5 distinct vector bot designs parsed directly from your 5 SVG source files. Every model has cursor-tracking gaze and natural organic blinking.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { id: 'model-1' as const, name: 'Squircle Core', badge: 'Default', desc: 'Classic Ambient' },
              { id: 'model-2' as const, name: 'Cyber Hexagon', badge: 'Tactical', desc: 'Chamfer Cyber' },
              { id: 'model-3' as const, name: 'Iso-Cylinder', badge: '3D Wire', desc: 'Dual-Ring Tech' },
              { id: 'model-4' as const, name: 'Pebble Dome', badge: 'Organic', desc: 'Aerodynamic Orb' },
              { id: 'model-5' as const, name: 'Stadium Capsule', badge: 'Original', desc: 'Rounded Capsule' },
            ].map((m) => (
              <div
                key={m.id}
                className="flex flex-col items-center p-2 rounded-xl bg-theme-elevated border border-theme text-center"
              >
                <div className="w-10 h-10 flex items-center justify-center my-0.5">
                  <BotFace
                    state="idle"
                    modelDesign={m.id}
                    size="sm"
                    smoothMode={smoothMode}
                  />
                </div>
                <span className="text-[11px] font-semibold text-theme-primary truncate w-full mt-1">
                  {m.name}
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-theme-input text-theme-muted font-mono mt-0.5">
                  {m.badge}
                </span>
              </div>
            ))}
          </div>

          <div className="p-2.5 rounded-xl bg-theme-input border border-theme text-[11px] text-theme-muted flex items-center gap-2">
            <span className="text-emerald-400 font-bold">★</span>
            <span>
              {language === 'ar'
                ? 'النموذج رقم 1 (Squircle Core) هو النموذج الافتراضي المعتمد لتطبيق أوبن بوتس، ويمكنك الاختيار من كافة النماذج الـ 5 بحرية.'
                : 'Model 1 (Squircle Core) is the official default, with all 5 distinct vector architectures available to choose from.'}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'loops',
      badge: 'Step 3 of 5',
      title: language === 'ar' ? 'التكرار المستمر التلقائي (Continuous Loops)' : 'Autonomous Continuous Loops',
      tagline: language === 'ar' ? 'تشغيل المهام في دورات مراقبة متكررة' : 'Run automated recurring task cycles in the background',
      icon: Repeat,
      accent: '#00D8F6',
      content: (
        <div className="space-y-3.5">
          <p className="text-xs text-theme-secondary leading-relaxed">
            {language === 'ar'
              ? 'يمكنك ضبط أي بوت أو مهمة لتعمل في حلقة تكرارية مستمرة (Loop Mode). يقوم البوت بفحص الهدف دورياً في الخلفية بدون تدخل منك.'
              : 'You can configure any bot or task to run in a continuous autonomous loop. The agent will periodically sweep target sources in the background.'}
          </p>

          <div className="p-3 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-300 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{language === 'ar' ? 'قدرات وضع التكرار' : 'Loop Mode Capabilities'}</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200">
                Auto-Cycle
              </span>
            </div>
            <ul className="text-[11px] text-theme-muted space-y-1.5 list-disc list-inside">
              <li>
                <strong className="text-theme-primary">{language === 'ar' ? 'فواصل مرنة:' : 'Flexible Intervals:'}</strong>{' '}
                10s (Fast), 30s (Default), 1m, or 5m.
              </li>
              <li>
                <strong className="text-theme-primary">{language === 'ar' ? 'شروط الخروج والحدود:' : 'Exit Conditions & Safety Limits:'}</strong>{' '}
                {language === 'ar' ? 'تحديد حد أقصى للدورات (0 للتكرار اللانهائي) أو شرط توقف مخصص.' : 'Set max iterations (0 for infinite) or a custom stopping criteria.'}
              </li>
              <li>
                <strong className="text-theme-primary">{language === 'ar' ? 'التحكم السريع:' : '1-Click Controls:'}</strong>{' '}
                {language === 'ar' ? 'متابعة عداد الدورات (Loop #19) والإيقاف/الاستئناف بنقرة واحدة من تبويب المهام.' : 'Monitor live iteration count and pause/resume anytime from the Tasks tab.'}
              </li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'diff',
      badge: 'Step 4 of 5',
      title: language === 'ar' ? 'درع الأمان وصندوق الفروقات الآمن (Safe Diff)' : 'Safe Diff Sandboxing (Zero Data Loss)',
      tagline: language === 'ar' ? 'لا تعديل على ملفاتك بدون موافقتك الصريحة' : 'Never alters your files without explicit approval',
      icon: ShieldAlert,
      accent: '#FFB800',
      content: (
        <div className="space-y-3.5">
          <p className="text-xs text-theme-secondary leading-relaxed">
            {language === 'ar'
              ? 'تعتمد فلسفة أوبن بوتس على الأمان المطلق. لن يقوم أي بوت بحذف أو تعديل أي ملف في جهازك بشكل مفاجئ أو صامت.'
              : 'Open Bots is built with a zero-surprise security principle. No bot is allowed to silently delete, rename, or overwrite files.'}
          </p>

          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <ShieldCheck className="w-4 h-4" />
              <span>{language === 'ar' ? 'بطاقة مراجعة الفروقات (Visual Diff Review)' : 'Visual Diff Review Card'}</span>
            </div>
            <p className="text-[11px] text-theme-muted leading-relaxed">
              {language === 'ar'
                ? 'عندما يجهز بوت (مثل Janitor) لتنظيم مجلد التنزيلات، يظهر تنبيه أصفر مع زر "مراجعة الفروقات". يمكنك فحص الإضافات والحذف بدقة قبل الضغط على "موافقة وتطبيق".'
                : 'When an agent prepares file actions, an amber diff badge alerts you. You see exact file names, destinations, and can approve or reject with zero risk.'}
            </p>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-theme-elevated border border-theme text-xs">
            <span className="text-theme-muted font-mono">{language === 'ar' ? 'حفظ نقطة استرجاع محلية تلقائياً' : 'Automatic local rollback snapshot saved'}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold">100% Safe</span>
          </div>
        </div>
      ),
    },
    {
      id: 'foss',
      badge: 'Step 5 of 5',
      title: language === 'ar' ? 'مجاني ومفتوح المصدر 100% مع خصوصية BYOK' : '100% Free & FOSS with BYOK Privacy',
      tagline: language === 'ar' ? 'بدون اشتراكات وبدون قفل سحابي' : 'Zero subscriptions, private local-first reasoning',
      icon: Cpu,
      accent: '#00FFA3',
      content: (
        <div className="space-y-3.5">
          <p className="text-xs text-theme-secondary leading-relaxed">
            {language === 'ar'
              ? 'Open Bots برنامج مجاني ومفتوح المصدر بالكامل (FOSS). لا توجد خطط اشتراك شهرية ولا دفع مغلق.'
              : 'Open Bots is 100% Free and Open-Source Software. There are no monthly paywalls, hidden fees, or cloud lock-ins.'}
          </p>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-1">
              <div className="font-semibold text-theme-primary flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'ar' ? 'أولاما محلي 100%' : 'Local Ollama / Llama.cpp'}</span>
              </div>
              <p className="text-theme-muted text-[10px]">
                {language === 'ar' ? 'تشغيل النماذج محلياً على جهازك مجاناً وبخصوصية كاملة بدون إنترنت.' : 'Run open models directly on your hardware completely offline for $0.'}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-1">
              <div className="font-semibold text-theme-primary flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>{language === 'ar' ? 'مفاتيحك الخاصة (BYOK)' : 'Bring Your Own Key (BYOK)'}</span>
              </div>
              <p className="text-theme-muted text-[10px]">
                {language === 'ar' ? 'استخدم مفاتيحك الخاصة لـ DeepSeek, Groq, Claude, أو OpenAI بدون رسوم وسيط.' : 'Direct API integration with DeepSeek, Groq, Claude, OpenAI, and Gemini.'}
              </p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-theme-elevated border border-theme text-[11px] text-theme-muted flex items-center justify-between">
            <span>{language === 'ar' ? 'درع حجب الخصوصية المحلي مفعل افتراضياً' : 'Local Privacy Scrubbing Shield active by default'}</span>
            <Check className="w-4 h-4 text-emerald-400" />
          </div>
        </div>
      ),
    },
  ];

  const currentStep = tourSteps[tourStep];
  const StepIcon = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/75 backdrop-blur-lg animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl liquid-glass-surface rounded-3xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-theme bg-theme-elevated/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <AppLogo size="sm" accentColor={currentStep.accent} />
            <div>
              <h2 className="text-sm md:text-base font-bold text-theme-primary flex items-center gap-2">
                <span>{t.userGuideTour}</span>
              </h2>
              <p className="text-[11px] text-theme-muted">
                {language === 'ar' ? 'تعلم ميزات أوبن بوتس وكيفية الاستفادة القصوى منه' : 'Master Open Bots features, shortcuts, and ambient automation'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Toggle Tabs */}
            <div className="flex items-center liquid-glass-segment text-xs">
              <button
                onClick={() => setActiveTab('tour')}
                className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  activeTab === 'tour'
                    ? 'bg-emerald-500 text-neutral-950 font-semibold shadow-sm'
                    : 'text-theme-secondary hover:text-theme-primary'
                }`}
              >
                {language === 'ar' ? 'جولة تفاعلية' : 'Interactive Tour'}
              </button>
              <button
                onClick={() => setActiveTab('docs')}
                className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  activeTab === 'docs'
                    ? 'bg-emerald-500 text-neutral-950 font-semibold shadow-sm'
                    : 'text-theme-secondary hover:text-theme-primary'
                }`}
              >
                {language === 'ar' ? 'دليل الاختصارات' : 'Shortcuts & FAQ'}
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 liquid-glass-circle text-theme-muted hover:text-theme-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {activeTab === 'tour' ? (
            <div className="space-y-4">
              {/* Step Badge & Title */}
              <div className="flex items-start justify-between gap-3 border-b border-theme/60 pb-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    {currentStep.badge}
                  </span>
                  <h3 className="text-base font-bold text-theme-primary mt-1">
                    {currentStep.title}
                  </h3>
                  <p className="text-xs text-theme-muted">
                    {currentStep.tagline}
                  </p>
                </div>
                <div className="p-2.5 rounded-2xl bg-theme-elevated border border-theme text-theme-primary shrink-0">
                  <StepIcon className="w-5 h-5" style={{ color: currentStep.accent }} />
                </div>
              </div>

              {/* Dynamic Slide Content */}
              <div className="min-h-[220px]">
                {currentStep.content}
              </div>

              {/* Step Navigation Dots */}
              <div className="flex items-center justify-center gap-1.5 pt-2">
                {tourSteps.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setTourStep(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      tourStep === idx ? 'w-6 bg-emerald-400' : 'w-2 bg-theme-border hover:bg-theme-muted'
                    }`}
                    title={s.title}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Quick Reference & Docs Mode */
            <div className="space-y-4 text-xs text-theme-secondary">
              <div className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <h4 className="font-semibold text-theme-primary flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-cyan-400" />
                  <span>{language === 'ar' ? 'اختصارات لوحة المفاتيح الأساسية' : 'Essential Keyboard Shortcuts'}</span>
                </h4>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-theme-surface border border-theme font-mono">
                    <span className="text-theme-muted">Alt + Space</span>
                    <span className="text-theme-primary">{language === 'ar' ? 'تبديل مركز التحكم / تصغير' : 'Toggle Command Center'}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-theme-surface border border-theme font-mono">
                    <span className="text-theme-muted">Esc</span>
                    <span className="text-theme-primary">{language === 'ar' ? 'إغلاق النوافذ المنبثقة' : 'Close Active Modal'}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-theme-surface border border-theme font-mono">
                    <span className="text-theme-muted">Enter</span>
                    <span className="text-theme-primary">{language === 'ar' ? 'إرسال الرسالة في المحادثة' : 'Send Chat Message'}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-theme-surface border border-theme font-mono">
                    <span className="text-theme-muted">Shift + Enter</span>
                    <span className="text-theme-primary">{language === 'ar' ? 'سطر جديد في المحادثة' : 'New Line in Chat'}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-theme-elevated border border-theme space-y-2">
                <h4 className="font-semibold text-theme-primary flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'ar' ? 'أسئلة شائعة وإرشادات' : 'Frequently Asked Questions & Tips'}</span>
                </h4>
                <div className="space-y-2 text-[11px] leading-relaxed">
                  <div>
                    <strong className="text-theme-primary block">
                      {language === 'ar' ? 'س: أين تختفي الجزيرة العائمة عندما أفتح مركز التحكم؟' : 'Q: Why does the Floating Island hide when I open the Command Center?'}
                    </strong>
                    <span className="text-theme-muted">
                      {language === 'ar'
                        ? 'ج: تم تصميم الجزيرة العائمة لتختفي تلقائياً عند توسيع مركز التحكم للحفاظ على شاشة نظيفة غير محجوبة. عند تصغير مركز التحكم تعود فوراً.'
                        : 'A: By design, the Floating Island disappears when the Command Center is expanded to prevent clutter. When minimized, it returns right away.'}
                    </span>
                  </div>
                  <div>
                    <strong className="text-theme-primary block">
                      {language === 'ar' ? 'س: هل يستهلك التطبيق موارد الجهاز في وضع الخمول؟' : 'Q: Does Open Bots consume resources when running in the background?'}
                    </strong>
                    <span className="text-theme-muted">
                      {language === 'ar'
                        ? 'ج: استهلاك الذاكرة والـ CPU شبه معدوم في وضع الخمول، والواجهة مصممة بخفة معتمدة على Rust و WebKit الخفيف.'
                        : 'A: In idle mode, Open Bots consumes negligible CPU and RAM, waking up only when a hotkey, schedule, or loop triggers.'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-theme bg-theme-elevated/70">
          {activeTab === 'tour' ? (
            <>
              <button
                onClick={() => setTourStep((prev) => Math.max(0, prev - 1))}
                disabled={tourStep === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-theme text-xs font-semibold text-theme-secondary hover:text-theme-primary hover:bg-theme-elevated disabled:opacity-30 disabled:hover:bg-transparent transition-all"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>{t.tourPrev}</span>
              </button>

              <span className="text-[11px] font-mono text-theme-muted">
                {t.tourStepOf} {tourStep + 1} / {tourSteps.length}
              </span>

              {tourStep < tourSteps.length - 1 ? (
                <button
                  onClick={() => setTourStep((prev) => Math.min(tourSteps.length - 1, prev + 1))}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold shadow-md shadow-emerald-500/20 transition-all hover:scale-105"
                >
                  <span>{t.tourNext}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={onClose}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold shadow-md shadow-emerald-500/20 transition-all hover:scale-105"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>{t.tourFinish}</span>
                </button>
              )}
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-xl bg-theme-elevated hover:bg-theme-input text-theme-primary border border-theme text-xs font-semibold transition-colors"
              >
                {t.done}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
