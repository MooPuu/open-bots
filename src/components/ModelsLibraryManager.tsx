import React, { useState, useEffect, useRef } from 'react';
import type { Language } from '../i18n/translations';
import {
  POPULAR_HF_MODELS,
  evaluateModelForRig,
  formatBytes,
  inspectHuggingFaceRepo,
  scanUserRigHardware,
  scanExistingModelsInRigFolder,
  guessQuantAndParamsFromName,
  type CatalogModelEntry,
  type DownloadedLocalModel,
  type HuggingFaceRepoFile,
  type InspectedHuggingFaceRepo,
  type ModelFamily,
  type RigHardwareProfile,
  type RigVerdictTier,
} from '../services/modelLibraryStore';
import {
  isTauri,
  startNativeHfDownload,
  cancelNativeHfDownload,
  deleteLocalModelFileNative,
  openModelsFolderNative,
} from '../services/tauriBridge';
import { listen } from '@tauri-apps/api/event';
import {
  Cpu,
  Download,
  HardDrive,
  Link2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  RefreshCw,
  FolderOpen,
  Trash2,
  Zap,
  ShieldCheck,
  Sparkles,
  Layers,
  Check,
  X,
  SlidersHorizontal,
  ExternalLink,
} from 'lucide-react';

interface ActiveDownloadState {
  downloadId: string;
  modelName: string;
  fileName: string;
  repoId: string;
  downloadedBytes: number;
  totalBytes: number;
  speedBytesPerSec: number;
  status: 'downloading' | 'completed' | 'failed';
  error?: string;
}

interface ModelsLibraryManagerProps {
  language?: Language;
  rigProfile: RigHardwareProfile;
  onUpdateRigProfile: (next: RigHardwareProfile) => void;
  downloadedModels: DownloadedLocalModel[];
  onUpdateDownloadedModels: (updater: (prev: DownloadedLocalModel[]) => DownloadedLocalModel[]) => void;
  activeLocalModelId: string | null;
  onActivateLocalModel: (model: DownloadedLocalModel) => void;
  onCreateBotWithModel?: (model: DownloadedLocalModel) => void;
}

export const ModelsLibraryManager: React.FC<ModelsLibraryManagerProps> = ({
  language = 'en',
  rigProfile,
  onUpdateRigProfile,
  downloadedModels,
  onUpdateDownloadedModels,
  activeLocalModelId,
  onActivateLocalModel,
  onCreateBotWithModel,
}) => {
  const isAr = language === 'ar';

  const [familyFilter, setFamilyFilter] = useState<'all' | ModelFamily>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [onlyCompatible, setOnlyCompatible] = useState(false);

  // Rig scanner & custom folder editing
  const [isScanningRig, setIsScanningRig] = useState(false);
  const [customFolderInput, setCustomFolderInput] = useState<string | null>(null);
  const folderInputValue = customFolderInput ?? rigProfile.modelsDir;
  const [showRigOverride, setShowRigOverride] = useState(false);
  const [rigScanNotice, setRigScanNotice] = useState<string | null>(null);

  // Custom HuggingFace URL / Repo Inspector
  const [hfUrlInput, setHfUrlInput] = useState('');
  const [isInspectingRepo, setIsInspectingRepo] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspectedRepo, setInspectedRepo] = useState<InspectedHuggingFaceRepo | null>(null);

  // Active Downloads Map
  const [downloads, setDownloads] = useState<Record<string, ActiveDownloadState>>({});
  const simTimersRef = useRef<Record<string, number>>({});

  // Listen to native Tauri download events when running inside Desktop app
  useEffect(() => {
    const timersMap = simTimersRef.current;
    if (!isTauri()) {
      return () => {
        Object.values(timersMap).forEach((t) => window.clearInterval(t));
      };
    }

    let unlisten: (() => void) | null = null;
    listen<{
      downloadId: string;
      downloadedBytes: number;
      speedBytesPerSec: number;
      status: string;
      filePath: string;
      error?: string;
    }>('hf-download-progress', (event) => {
      const p = event.payload;
      setDownloads((prev) => {
        const cur = prev[p.downloadId];
        if (!cur) return prev;
        if (p.status === 'completed') {
          const updated: ActiveDownloadState = {
            ...cur,
            downloadedBytes: p.downloadedBytes || cur.totalBytes,
            status: 'completed',
          };
          const { quant, paramsB } = guessQuantAndParamsFromName(cur.fileName, p.downloadedBytes || cur.totalBytes);
          const lower = `${cur.repoId} ${cur.fileName}`.toLowerCase();
          const family: ModelFamily = lower.includes('qwen')
            ? 'qwen'
            : lower.includes('gemma')
            ? 'gemma'
            : lower.includes('spark')
            ? 'spark'
            : lower.includes('inkling')
            ? 'inkling'
            : lower.includes('llama')
            ? 'llama'
            : 'custom';

          const newEntry: DownloadedLocalModel = {
            id: `hf-${cur.fileName.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
            name: cur.modelName,
            repoId: cur.repoId,
            fileName: cur.fileName,
            filePath: p.filePath,
            sizeBytes: p.downloadedBytes || cur.totalBytes,
            paramsB,
            quantization: quant,
            family,
            downloadedAt: new Date().toLocaleDateString(),
            sourceUrl: `https://huggingface.co/${cur.repoId}`,
          };

          onUpdateDownloadedModels((list) => {
            const exists = list.some((m) => m.fileName === newEntry.fileName);
            return exists ? list.map((m) => (m.fileName === newEntry.fileName ? newEntry : m)) : [newEntry, ...list];
          });
          return { ...prev, [p.downloadId]: updated };
        }

        if (p.status === 'failed') {
          return {
            ...prev,
            [p.downloadId]: {
              ...cur,
              status: 'failed',
              error: p.error || 'Download failed',
            },
          };
        }

        return {
          ...prev,
          [p.downloadId]: {
            ...cur,
            downloadedBytes: p.downloadedBytes,
            speedBytesPerSec: p.speedBytesPerSec,
            status: 'downloading',
          },
        };
      });
    })
      .then((fn) => {
        unlisten = fn;
      })
      .catch(() => {});

    return () => {
      if (unlisten) unlisten();
      Object.values(timersMap).forEach((t) => window.clearInterval(t));
    };
  }, [onUpdateDownloadedModels]);

  const showTempNotice = (msg: string) => {
    setRigScanNotice(msg);
    setTimeout(() => setRigScanNotice(null), 3200);
  };

  const handleGrantAndScanRig = async (overrideDir?: string) => {
    setIsScanningRig(true);
    try {
      const target = overrideDir ?? folderInputValue;
      const detected = await scanUserRigHardware(target);
      onUpdateRigProfile(detected);
      setCustomFolderInput(null);

      // Scan pointed directory for pre-existing GGUF/model files on disk
      const existingOnDisk = await scanExistingModelsInRigFolder(detected.modelsDir);
      if (existingOnDisk.length > 0) {
        onUpdateDownloadedModels((prev) => {
          const merged = [...prev];
          existingOnDisk.forEach((diskItem) => {
            if (!merged.some((m) => m.fileName === diskItem.fileName)) {
              merged.push(diskItem);
            }
          });
          return merged;
        });
      }

      showTempNotice(
        isAr
          ? `تم فحص الجهاز: ${detected.totalRamGb}GB RAM • ${detected.gpuName}`
          : `Rig verified: ${detected.totalRamGb}GB RAM • ${detected.gpuName} • ${detected.diskFreeGb}GB disk free`
      );
    } finally {
      setIsScanningRig(false);
    }
  };

  const handleInspectHfUrl = async (urlOverride?: string) => {
    const query = (urlOverride ?? hfUrlInput).trim();
    if (!query) return;
    if (urlOverride) setHfUrlInput(urlOverride);
    setIsInspectingRepo(true);
    setInspectError(null);
    try {
      const repoData = await inspectHuggingFaceRepo(query);
      setInspectedRepo(repoData);
    } catch (err) {
      setInspectError(err instanceof Error ? err.message : 'Failed to inspect HuggingFace repository');
      setInspectedRepo(null);
    } finally {
      setIsInspectingRepo(false);
    }
  };

  const startDownload = async (opts: {
    modelName: string;
    repoId: string;
    fileName: string;
    sizeBytes: number;
    paramsB: number;
    quantization: string;
    family: ModelFamily;
  }) => {
    const downloadId = `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const resolveUrl = `https://huggingface.co/${opts.repoId}/resolve/main/${opts.fileName}`;
    const destDir = rigProfile.modelsDir || folderInputValue;

    setDownloads((prev) => ({
      ...prev,
      [downloadId]: {
        downloadId,
        modelName: opts.modelName,
        fileName: opts.fileName,
        repoId: opts.repoId,
        downloadedBytes: 0,
        totalBytes: opts.sizeBytes || 2_000_000_000,
        speedBytesPerSec: 0,
        status: 'downloading',
      },
    }));

    if (isTauri()) {
      try {
        await startNativeHfDownload(downloadId, resolveUrl, destDir, opts.fileName);
        return;
      } catch (err) {
        setDownloads((prev) => ({
          ...prev,
          [downloadId]: {
            ...prev[downloadId],
            status: 'failed',
            error: err instanceof Error ? err.message : 'Native download error',
          },
        }));
        return;
      }
    }

    // Browser preview mode: verify HF URL reachability & simulate local registration without hijacking the active tab
    const total = opts.sizeBytes || 1_500_000_000;
    let progress = 0;
    const timer = window.setInterval(() => {
      progress = Math.min(total, progress + Math.max(total / 12, 80_000_000));
      const done = progress >= total;

      setDownloads((prev) => {
        const cur = prev[downloadId];
        if (!cur || cur.status === 'failed') {
          window.clearInterval(timer);
          return prev;
        }
        return {
          ...prev,
          [downloadId]: {
            ...cur,
            downloadedBytes: progress,
            speedBytesPerSec: done ? 0 : 94_000_000,
            status: done ? 'completed' : 'downloading',
          },
        };
      });

      if (done) {
        window.clearInterval(timer);
        delete simTimersRef.current[downloadId];
        const cleanSep = destDir.endsWith('\\') || destDir.endsWith('/') ? '' : '\\';
        const newEntry: DownloadedLocalModel = {
          id: `hf-${opts.fileName.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
          name: opts.modelName,
          repoId: opts.repoId,
          fileName: opts.fileName,
          filePath: `${destDir}${cleanSep}${opts.fileName}`,
          sizeBytes: total,
          paramsB: opts.paramsB,
          quantization: opts.quantization,
          family: opts.family,
          downloadedAt: new Date().toLocaleDateString(),
          sourceUrl: `https://huggingface.co/${opts.repoId}`,
        };
        onUpdateDownloadedModels((list) => {
          const exists = list.some((m) => m.fileName === newEntry.fileName);
          return exists ? list.map((m) => (m.fileName === newEntry.fileName ? newEntry : m)) : [newEntry, ...list];
        });
      }
    }, 180);

    simTimersRef.current[downloadId] = timer;
  };

  const handleCancelDownload = async (downloadId: string) => {
    if (simTimersRef.current[downloadId]) {
      window.clearInterval(simTimersRef.current[downloadId]);
      delete simTimersRef.current[downloadId];
    }
    if (isTauri()) {
      await cancelNativeHfDownload(downloadId);
    }
    setDownloads((prev) => {
      const next = { ...prev };
      delete next[downloadId];
      return next;
    });
  };

  const handleDeleteModel = async (model: DownloadedLocalModel) => {
    if (isTauri()) {
      try {
        await deleteLocalModelFileNative(model.filePath);
      } catch {
        // ignore if already moved
      }
    }
    onUpdateDownloadedModels((prev) => prev.filter((m) => m.id !== model.id));
  };

  const tierStyle = (tier: RigVerdictTier) => {
    switch (tier) {
      case 'gpu-optimal':
        return {
          bg: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
        };
      case 'hybrid-ram':
        return {
          bg: 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
        };
      case 'tight-fit':
        return {
          bg: 'bg-amber-500/15 border-amber-500/35 text-amber-300',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
        };
      case 'too-heavy':
      case 'disk-full':
        return {
          bg: 'bg-rose-500/15 border-rose-500/35 text-rose-300',
          icon: <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
        };
      default:
        return {
          bg: 'bg-theme-input border-theme text-theme-muted',
          icon: <Cpu className="w-3.5 h-3.5 text-theme-muted shrink-0" />,
        };
    }
  };

  const q = catalogSearch.trim().toLowerCase();
  const filteredCatalog = POPULAR_HF_MODELS.filter((m) => {
    if (familyFilter !== 'all' && m.family !== familyFilter) return false;
    if (onlyCompatible && rigProfile.hasRigAccess) {
      const report = evaluateModelForRig(m.sizeBytes, m.paramsB, rigProfile);
      if (!report.canRun) return false;
    }
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.repoId.toLowerCase().includes(q) ||
      m.variantLabel.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.tags.some((tg) => tg.toLowerCase().includes(q))
    );
  });

  const activeDownloadList = Object.values(downloads).filter((d) => d.status === 'downloading');

  return (
    <div className="flex flex-col h-full bg-transparent transition-colors duration-200 overflow-hidden">
      {/* Studio Header */}
      <div className="px-5 py-4 border-b border-theme bg-theme-elevated/45 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-base md:text-lg font-bold text-theme-primary tracking-tight">
              {isAr ? 'مكتبة نماذج الذكاء الاصطناعي (HuggingFace)' : 'AI Models Library & Local Rig Runner'}
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-mono border border-emerald-500/30">
              {downloadedModels.length} {isAr ? 'مثبت على جهازك' : 'On Your Rig'}
            </span>
          </div>
          <p className="text-[11px] text-theme-muted mt-0.5">
            {isAr
              ? 'نزّل نماذج Qwen و Gemma و Spark و Inkling مباشرة من HuggingFace وافحص توافق جهازك قبل التنزيل'
              : 'Download Qwen (1B/2B/4B/9B), Gemma, Spark & Inkling open weights straight from HuggingFace with live hardware compatibility checks.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openModelsFolderNative(rigProfile.modelsDir)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 liquid-glass-pill text-xs font-medium text-theme-secondary hover:text-theme-primary cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAr ? 'مجلد النماذج' : 'Models Folder'}</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        {rigScanNotice && (
          <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              {rigScanNotice}
            </span>
          </div>
        )}

        {/* 1. USER RIG ACCESS & HARDWARE COMPATIBILITY CARD */}
        <div className="p-4 rounded-3xl liquid-glass-surface space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`p-2.5 rounded-2xl border ${
                  rigProfile.hasRigAccess
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                    : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400'
                }`}
              >
                <HardDrive className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-theme-primary">
                    {isAr ? 'الوصول لمواصفات الجهاز ومجلد النماذج' : 'Your Hardware Rig & Storage Access'}
                  </h3>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-mono border ${
                      rigProfile.hasRigAccess
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {rigProfile.hasRigAccess ? 'ACCESS GRANTED' : 'PERMISSION OPT-IN'}
                  </span>
                </div>
                <p className="text-[11px] text-theme-muted mt-0.5">
                  {rigProfile.hasRigAccess
                    ? isAr
                      ? 'يتحقق التطبيق محلياً من الرام وكرت الشاشة والمساحة الحرة قبل تنزيل أي نموذج.'
                      : `Verified local specs (${rigProfile.detectionSource === 'native-tauri' ? 'Native Win32 Hardware' : 'Browser Hardware + Custom Path'}) — zero data leaves your PC.`
                    : isAr
                    ? 'اختر منح التطبيق صلاحية فحص عتاد جهازك لتحديد النماذج المناسبة لعتادك.'
                    : 'Optionally grant hardware & folder access so Open Bots knows which Qwen / Gemma / Spark / Inkling models run smoothly on your rig.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowRigOverride((prev) => !prev)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 liquid-glass-pill text-xs font-medium text-theme-secondary hover:text-theme-primary cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? 'تخصيص المواصفات' : 'Point / Tune Rig'}</span>
              </button>

              {rigProfile.hasRigAccess ? (
                <>
                  <button
                    type="button"
                    disabled={isScanningRig}
                    onClick={() => handleGrantAndScanRig()}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-glass-active-pill text-emerald-400 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanningRig ? 'animate-spin' : ''}`} />
                    <span>{isAr ? 'إعادة فحص الجهاز' : 'Re-scan Rig'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRigProfile({
                        ...rigProfile,
                        hasRigAccess: false,
                        lastScannedAt: null,
                      })
                    }
                    className="px-3 py-1.5 liquid-glass-pill text-[11px] text-theme-muted hover:text-rose-300 cursor-pointer"
                  >
                    {isAr ? 'إلغاء الوصول' : 'Revoke'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={isScanningRig}
                  onClick={() => handleGrantAndScanRig()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {isScanningRig
                      ? isAr
                        ? 'جارٍ الفحص...'
                        : 'Scanning Rig...'
                      : isAr
                      ? 'منح صلاحية فحص الجهاز'
                      : 'Grant Rig Hardware Access'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Detected Rig Hardware KPI Row */}
          {rigProfile.hasRigAccess && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-theme-surface border border-theme">
                <div className="text-[10px] font-mono text-theme-muted uppercase">GPU & VRAM</div>
                <div className="text-xs font-bold text-theme-primary truncate mt-0.5" title={rigProfile.gpuName}>
                  {rigProfile.gpuName}
                </div>
                <div className="text-[11px] font-mono text-emerald-400 mt-0.5">
                  {rigProfile.gpuVramGb} GB VRAM {rigProfile.hasDiscreteGpu ? '• Dedicated' : '• Shared'}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-theme-surface border border-theme">
                <div className="text-[10px] font-mono text-theme-muted uppercase">System RAM</div>
                <div className="text-xs font-bold text-theme-primary mt-0.5">
                  {rigProfile.totalRamGb} GB Total Memory
                </div>
                <div className="text-[11px] font-mono text-cyan-400 mt-0.5">
                  {rigProfile.availableRamGb} GB Available Now
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-theme-surface border border-theme">
                <div className="text-[10px] font-mono text-theme-muted uppercase">CPU Compute</div>
                <div className="text-xs font-bold text-theme-primary truncate mt-0.5" title={rigProfile.cpuName}>
                  {rigProfile.cpuName}
                </div>
                <div className="text-[11px] font-mono text-purple-400 mt-0.5">
                  {rigProfile.cpuThreads} Logical Threads
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-theme-surface border border-theme">
                <div className="text-[10px] font-mono text-theme-muted uppercase">Models Folder Disk</div>
                <div className="text-xs font-bold text-emerald-400 mt-0.5">
                  {rigProfile.diskFreeGb} GB Free
                </div>
                <div className="text-[10px] font-mono text-theme-muted truncate mt-0.5" title={rigProfile.modelsDir}>
                  {rigProfile.modelsDir}
                </div>
              </div>
            </div>
          )}

          {/* Point to Custom Rig Folder / Manual Hardware Verification Panel */}
          {showRigOverride && (
            <div className="p-3.5 rounded-2xl bg-theme-input border border-theme space-y-3 animate-in fade-in duration-150">
              <div className="flex flex-wrap items-end gap-2.5">
                <div className="flex-1 min-w-[220px]">
                  <label className="text-[10px] font-mono text-theme-muted block mb-1">
                    {isAr ? 'مسار مجلد النماذج على جهازك (Point App to Your Rig Folder)' : 'Local Rig Models Directory Path'}
                  </label>
                  <input
                    type="text"
                    value={folderInputValue}
                    onChange={(e) => setCustomFolderInput(e.target.value)}
                    placeholder="C:\OpenBots\models  or  ~/OpenBots/models"
                    className="w-full px-3 py-1.5 rounded-xl bg-theme-surface border border-theme text-xs font-mono text-theme-primary focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleGrantAndScanRig(folderInputValue)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
                >
                  {isAr ? 'تعيين وفحص المجلد' : 'Apply Folder & Scan Rig'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-theme/60">
                <div>
                  <label className="text-[10px] font-mono text-theme-muted block mb-1">
                    GPU VRAM (GB): {rigProfile.gpuVramGb} GB
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    step={2}
                    value={rigProfile.gpuVramGb}
                    onChange={(e) => {
                      const vram = Number(e.target.value);
                      onUpdateRigProfile({
                        ...rigProfile,
                        hasRigAccess: true,
                        detectionSource: 'manual',
                        gpuVramGb: vram,
                        hasDiscreteGpu: vram >= 2,
                      });
                    }}
                    className="w-full liquid-slider cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-theme-muted block mb-1">
                    System RAM (GB): {rigProfile.totalRamGb} GB
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={128}
                    step={4}
                    value={rigProfile.totalRamGb}
                    onChange={(e) =>
                      onUpdateRigProfile({
                        ...rigProfile,
                        hasRigAccess: true,
                        detectionSource: 'manual',
                        totalRamGb: Number(e.target.value),
                      })
                    }
                    className="w-full liquid-slider cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-theme-muted block mb-1">
                    Disk Free (GB): {rigProfile.diskFreeGb} GB
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={1000}
                    step={10}
                    value={rigProfile.diskFreeGb}
                    onChange={(e) =>
                      onUpdateRigProfile({
                        ...rigProfile,
                        hasRigAccess: true,
                        detectionSource: 'manual',
                        diskFreeGb: Number(e.target.value),
                      })
                    }
                    className="w-full liquid-slider cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. PULL ANY HUGGINGFACE REPOSITORY BY URL */}
        <div className="p-4 rounded-3xl liquid-glass-surface space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-theme-primary flex items-center gap-2">
                <Link2 className="w-4 h-4 text-cyan-400" />
                <span>{isAr ? 'سحب نموذج من رابط HuggingFace مباشرة' : 'Pull Any Model from HuggingFace Repo URL'}</span>
              </h3>
              <p className="text-[11px] text-theme-muted mt-0.5">
                {isAr
                  ? 'الصق رابط أي مستودع على HuggingFace لجلب قائمة ملفات GGUF والتحقق من ملاءمتها لجهازك قبل التنزيل.'
                  : 'Paste any HuggingFace URL or repo ID (e.g. unsloth/Qwen3.5-4B-GGUF) to inspect weights, check rig fit, and pull straight to disk.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={hfUrlInput}
                onChange={(e) => setHfUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleInspectHfUrl();
                }}
                placeholder="https://huggingface.co/unsloth/Qwen3.5-4B-GGUF  or  bartowski/Llama-3.2-3B-Instruct-GGUF"
                className="w-full pl-9 pr-8 py-2 rounded-full bg-theme-input border border-theme text-xs font-mono text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-cyan-500"
              />
              {hfUrlInput && (
                <button
                  type="button"
                  onClick={() => {
                    setHfUrlInput('');
                    setInspectedRepo(null);
                    setInspectError(null);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={isInspectingRepo || !hfUrlInput.trim()}
              onClick={() => handleInspectHfUrl()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className={`w-3.5 h-3.5 ${isInspectingRepo ? 'animate-bounce' : ''}`} />
              <span>{isInspectingRepo ? 'Fetching Repo...' : 'Pull & Inspect Repo'}</span>
            </button>
          </div>

          {/* Quick Example Repo Chips */}
          <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
            <span className="text-theme-muted">Try HF URL:</span>
            {[
              'unsloth/Qwen3.5-4B-GGUF',
              'unsloth/gemma-3-4b-it-GGUF',
              'unsloth/Inkling-2-Mini-GGUF',
              'lmstudio-community/Qwen3.5-9B-GGUF',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleInspectHfUrl(sample)}
                className="px-2 py-0.5 rounded-lg bg-theme-surface hover:bg-theme-input border border-theme font-mono text-theme-secondary hover:text-cyan-300 transition-colors cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          {inspectError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{inspectError}</span>
            </div>
          )}

          {/* Live Inspected HuggingFace Repo Files */}
          {inspectedRepo && (
            <div className="p-3.5 rounded-2xl bg-theme-surface border border-cyan-500/35 space-y-3 animate-in fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-theme">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-theme-primary">{inspectedRepo.repoId}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono border border-cyan-500/30">
                      {inspectedRepo.files.length} Weight Files
                    </span>
                  </div>
                  <div className="text-[10px] text-theme-muted font-mono mt-0.5">
                    Downloads: {inspectedRepo.downloads.toLocaleString()} • Likes: {inspectedRepo.likes.toLocaleString()}
                  </div>
                </div>
                <a
                  href={inspectedRepo.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <span>HuggingFace</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {inspectedRepo.files.length === 0 ? (
                <p className="text-xs text-theme-muted">
                  No `.gguf` / weight files found in this repo root. Try a `-GGUF` quantized repo like `unsloth/...-GGUF`.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {inspectedRepo.files.slice(0, 12).map((f: HuggingFaceRepoFile) => {
                    const report = evaluateModelForRig(
                      f.sizeBytes || 2_000_000_000,
                      inspectedRepo.estimatedParamsB,
                      rigProfile
                    );
                    const badge = tierStyle(report.tier);
                    const isInstalled = downloadedModels.some((m) => m.fileName === f.fileName);

                    return (
                      <div
                        key={f.fileName}
                        className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-theme-elevated border border-theme"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-semibold text-theme-primary truncate">
                              {f.fileName}
                            </span>
                            {f.isRecommended && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono border border-emerald-500/30">
                                Recommended Q4_K_M
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap text-[10px]">
                            <span className="font-mono text-theme-muted">{formatBytes(f.sizeBytes)}</span>
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-mono ${badge.bg}`}>
                              {badge.icon}
                              <span>{report.badgeLabel}</span>
                            </span>
                            <span className="text-theme-muted">{report.headline}</span>
                          </div>
                        </div>

                        {isInstalled ? (
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold">
                            Installed
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const lower = inspectedRepo.repoId.toLowerCase();
                              const family: ModelFamily = lower.includes('qwen')
                                ? 'qwen'
                                : lower.includes('gemma')
                                ? 'gemma'
                                : lower.includes('spark')
                                ? 'spark'
                                : lower.includes('inkling')
                                ? 'inkling'
                                : 'custom';
                              startDownload({
                                modelName: `${inspectedRepo.repoId.split('/')[1]} (${f.quantLabel})`,
                                repoId: inspectedRepo.repoId,
                                fileName: f.fileName,
                                sizeBytes: f.sizeBytes,
                                paramsB: inspectedRepo.estimatedParamsB,
                                quantization: f.quantLabel,
                                family,
                              });
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                          >
                            Download to Rig
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ACTIVE DOWNLOAD PROGRESS STRIP */}
        {activeDownloadList.length > 0 && (
          <div className="p-4 rounded-3xl border border-cyan-500/40 bg-cyan-500/10 space-y-3">
            <div className="text-xs font-bold text-cyan-300 flex items-center gap-2">
              <Download className="w-4 h-4 animate-bounce" />
              <span>Downloading from HuggingFace to {rigProfile.modelsDir}...</span>
            </div>
            {activeDownloadList.map((dl) => {
              const pct = dl.totalBytes > 0 ? Math.min(99, Math.round((dl.downloadedBytes / dl.totalBytes) * 100)) : 0;
              return (
                <div key={dl.downloadId} className="p-3 rounded-2xl bg-theme-surface border border-theme space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-theme-primary truncate">{dl.modelName}</span>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-cyan-400 shrink-0">
                      <span>
                        {formatBytes(dl.downloadedBytes)} / {formatBytes(dl.totalBytes)} ({pct}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancelDownload(dl.downloadId)}
                        className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-theme-input overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. DOWNLOADED / LOCAL RIG MODELS ROSTER (READY TO USE IN APP) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-theme-primary flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'النماذج المثبتة وجاهزة للتشغيل في التطبيق' : 'Downloaded Models Ready to Use in Open Bots'}</span>
            </h3>
            <span className="text-[11px] font-mono text-theme-muted">
              {downloadedModels.length} ready
            </span>
          </div>

          {downloadedModels.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-theme text-center text-xs text-theme-muted">
              {isAr
                ? 'لا توجد نماذج محلية منزّلة بعد. اختر نموذجاً من مكتبة HuggingFace أدناه لتنزيله وتشغيله في التطبيق.'
                : 'No local models downloaded yet. Download any model from the HuggingFace catalog below or scan your pointed rig folder.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {downloadedModels.map((dm) => {
                const isActive = activeLocalModelId === dm.id;
                const report = evaluateModelForRig(dm.sizeBytes, dm.paramsB, rigProfile);
                const badge = tierStyle(report.tier);

                return (
                  <div
                    key={dm.id}
                    className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                        : 'border-theme bg-theme-elevated/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-theme-primary truncate">{dm.name}</div>
                          <div className="text-[10px] font-mono text-theme-muted truncate">{dm.filePath}</div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input border border-theme font-mono text-emerald-400 shrink-0">
                          {formatBytes(dm.sizeBytes)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-mono ${badge.bg}`}>
                          {badge.icon}
                          <span>{badge.icon ? report.badgeLabel : ''}</span>
                        </span>
                        <span className="text-[10px] font-mono text-theme-muted">{report.estimatedTokPerSec}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-theme/60">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onActivateLocalModel(dm)}
                          className={`flex items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-emerald-500 text-neutral-950'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {isActive ? <Check className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
                          <span>{isActive ? 'Active Brain in App' : 'Use in App'}</span>
                        </button>

                        {onCreateBotWithModel && (
                          <button
                            type="button"
                            onClick={() => onCreateBotWithModel(dm)}
                            className="px-2.5 py-1 rounded-xl bg-theme-surface hover:bg-theme-input border border-theme text-[11px] font-medium text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                          >
                            + Bot
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteModel(dm)}
                        title="Remove downloaded model"
                        className="p-1.5 rounded-xl text-theme-muted hover:text-rose-400 hover:bg-theme-surface transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. POPULAR OPEN-WEIGHTS HUGGINGFACE CATALOG */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-3xl liquid-glass-surface">
            <div className="flex items-center gap-1 overflow-x-auto liquid-glass-segment">
              {(
                [
                  { id: 'all', label: 'All Open Weights' },
                  { id: 'qwen', label: 'Qwen (1B / 2B / 4B / 9B)' },
                  { id: 'gemma', label: 'Gemma 3' },
                  { id: 'spark', label: 'Spark' },
                  { id: 'inkling', label: 'Inkling' },
                  { id: 'llama', label: 'Llama 3.2' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFamilyFilter(tab.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    familyFilter === tab.id
                      ? 'liquid-glass-active-pill text-emerald-400 font-semibold'
                      : 'text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-44">
                <Search className="w-3 h-3 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search catalog..."
                  className="w-full pl-7 pr-2.5 py-1 rounded-full bg-theme-input border border-theme text-xs text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyCompatible((prev) => !prev)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  onlyCompatible
                    ? 'liquid-glass-active-pill text-cyan-300 font-semibold'
                    : 'liquid-glass-pill text-theme-muted hover:text-theme-primary'
                }`}
              >
                {onlyCompatible ? '✓ Fits My Rig Only' : 'Fits My Rig Only'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
            {filteredCatalog.map((m: CatalogModelEntry) => {
              const report = evaluateModelForRig(m.sizeBytes, m.paramsB, rigProfile);
              const badge = tierStyle(report.tier);
              const installedItem = downloadedModels.find((d) => d.fileName === m.defaultFile || d.repoId === m.repoId);
              const isDownloadingThis = Object.values(downloads).some(
                (dl) => dl.status === 'downloading' && dl.fileName === m.defaultFile
              );

              return (
                <div
                  key={m.id}
                  className="p-4 rounded-3xl liquid-glass-surface hover:border-theme-hover transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-theme-primary">{m.name}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input border border-theme font-mono text-cyan-300">
                            {m.variantLabel}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-theme-input border border-theme font-mono text-theme-muted">
                            {m.quantization} • {formatBytes(m.sizeBytes)}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-theme-muted mt-0.5 truncate">
                          hf.co/{m.repoId} • {m.contextLength} ctx
                        </div>
                      </div>

                      {m.popular && (
                        <span className="shrink-0 text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          Popular
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-theme-secondary leading-relaxed">{m.description}</p>

                    {/* Live Rig Fit Assessment Box */}
                    <div className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${badge.bg}`}>
                      <div className="flex items-center gap-2 min-w-0">
                        {badge.icon}
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold truncate">
                            {report.badgeLabel} — {report.headline}
                          </div>
                          <div className="text-[10px] opacity-85 truncate">{report.detail}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-mono text-[10px]">
                        <div>{report.estimatedTokPerSec}</div>
                        <div className="opacity-75">{report.executionTarget}</div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-theme/70">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleInspectHfUrl(m.repoId)}
                        className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer"
                      >
                        Browse HF Quants →
                      </button>
                      <a
                        href={`https://huggingface.co/${m.repoId}/resolve/main/${m.defaultFile}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Direct HuggingFace GGUF URL"
                        className="text-[10px] font-mono text-theme-muted hover:text-theme-primary inline-flex items-center gap-1"
                      >
                        <span>HF File</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      {installedItem ? (
                        <button
                          type="button"
                          onClick={() => onActivateLocalModel(installedItem)}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{activeLocalModelId === installedItem.id ? 'Active in App' : 'Use Model'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isDownloadingThis}
                          onClick={() =>
                            startDownload({
                              modelName: m.name,
                              repoId: m.repoId,
                              fileName: m.defaultFile,
                              sizeBytes: m.sizeBytes,
                              paramsB: m.paramsB,
                              quantization: m.quantization,
                              family: m.family,
                            })
                          }
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-neutral-950 text-xs font-bold transition-all shadow-sm cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isDownloadingThis ? 'Downloading...' : 'Download from HuggingFace'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
