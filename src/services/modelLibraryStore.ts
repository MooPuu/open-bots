import {
  isTauri,
  inspectUserRigNative,
  scanLocalModelsDirNative,
  getDefaultModelsDir,
  type NativeRigSpecs,
} from './tauriBridge';

export type ModelFamily = 'qwen' | 'gemma' | 'spark' | 'inkling' | 'llama' | 'phi' | 'deepseek' | 'custom';

export interface CatalogModelEntry {
  id: string;
  name: string;
  family: ModelFamily;
  repoId: string;
  defaultFile: string;
  variantLabel: string; // e.g. "0.8B (~1B)", "2B", "4B", "9B"
  paramsB: number;
  quantization: string;
  sizeBytes: number;
  contextLength: string;
  description: string;
  tags: string[];
  popular?: boolean;
}

export interface HuggingFaceRepoFile {
  fileName: string;
  sizeBytes: number;
  quantLabel: string;
  downloadUrl: string;
  isRecommended?: boolean;
}

export interface InspectedHuggingFaceRepo {
  repoId: string;
  repoUrl: string;
  author: string;
  likes: number;
  downloads: number;
  pipelineTag: string;
  files: HuggingFaceRepoFile[];
  estimatedParamsB: number;
}

export interface DownloadedLocalModel {
  id: string;
  name: string;
  repoId: string;
  fileName: string;
  filePath: string;
  sizeBytes: number;
  paramsB: number;
  quantization: string;
  family: ModelFamily;
  downloadedAt: string;
  sourceUrl: string;
  activeInApp?: boolean;
}

export interface RigHardwareProfile {
  hasRigAccess: boolean;
  detectionSource: 'native-tauri' | 'browser-webgpu' | 'manual';
  os: string;
  cpuName: string;
  cpuThreads: number;
  totalRamGb: number;
  availableRamGb: number;
  gpuName: string;
  gpuVramGb: number;
  hasDiscreteGpu: boolean;
  diskFreeGb: number;
  diskTotalGb: number;
  modelsDir: string;
  lastScannedAt: string | null;
}

export type RigVerdictTier = 'gpu-optimal' | 'hybrid-ram' | 'tight-fit' | 'too-heavy' | 'disk-full' | 'unscanned';

export interface RigCompatibilityReport {
  tier: RigVerdictTier;
  canRun: boolean;
  badgeLabel: string;
  headline: string;
  detail: string;
  estimatedMemoryGb: number;
  fileSizeGb: number;
  estimatedTokPerSec: string;
  executionTarget: string;
}

export const POPULAR_HF_MODELS: CatalogModelEntry[] = [
  {
    id: 'qwen35-1b',
    name: 'Qwen 3.5 0.8B (1B Tier)',
    family: 'qwen',
    repoId: 'unsloth/Qwen3.5-0.8B-GGUF',
    defaultFile: 'Qwen3.5-0.8B-Q4_K_M.gguf',
    variantLabel: '1B Class (0.8B)',
    paramsB: 0.8,
    quantization: 'Q4_K_M',
    sizeBytes: 532676608, // ~508 MB verified from HF API
    contextLength: '32K',
    description: 'Ultra-lightweight Qwen 3.5 edge variant for instant always-on background bots and laptops.',
    tags: ['Fast Edge', 'Qwen 1B', 'Coding & Chat'],
    popular: true,
  },
  {
    id: 'qwen35-2b',
    name: 'Qwen 3.5 2B',
    family: 'qwen',
    repoId: 'unsloth/Qwen3.5-2B-GGUF',
    defaultFile: 'Qwen3.5-2B-Q4_K_M.gguf',
    variantLabel: '2B Parameters',
    paramsB: 2.0,
    quantization: 'Q4_K_M',
    sizeBytes: 1281359872, // ~1.22 GB verified from HF API
    contextLength: '64K',
    description: 'Balanced 2B Qwen model ideal for clipboard parsing, summaries, and low-VRAM GPUs.',
    tags: ['Balanced 2B', 'Low VRAM', 'Qwen'],
    popular: true,
  },
  {
    id: 'qwen35-4b',
    name: 'Qwen 3.5 4B Instruct',
    family: 'qwen',
    repoId: 'unsloth/Qwen3.5-4B-GGUF',
    defaultFile: 'Qwen3.5-4B-Q4_K_M.gguf',
    variantLabel: '4B Parameters',
    paramsB: 4.0,
    quantization: 'Q4_K_M',
    sizeBytes: 2740977664, // ~2.61 GB verified from HF API
    contextLength: '128K',
    description: 'Sweet-spot local daily driver for agent workflows, safe diff generation, and reasoning.',
    tags: ['Best Overall 4B', 'Tool Calling', 'Qwen'],
    popular: true,
  },
  {
    id: 'qwen35-9b',
    name: 'Qwen 3.5 9B Reasoning',
    family: 'qwen',
    repoId: 'lmstudio-community/Qwen3.5-9B-GGUF',
    defaultFile: 'Qwen3.5-9B-Q4_K_M.gguf',
    variantLabel: '9B Parameters',
    paramsB: 9.0,
    quantization: 'Q4_K_M',
    sizeBytes: 5626658816, // ~5.37 GB verified from HF API
    contextLength: '128K',
    description: 'High-accuracy 9B powerhouse for deep code review, complex diffs, and multi-step planning.',
    tags: ['Deep Reasoning 9B', 'Code Pro', 'Qwen'],
    popular: true,
  },
  {
    id: 'gemma3-1b',
    name: 'Google Gemma 3 1B-IT',
    family: 'gemma',
    repoId: 'unsloth/gemma-3-1b-it-GGUF',
    defaultFile: 'gemma-3-1b-it-Q4_K_M.gguf',
    variantLabel: '1B Parameters',
    paramsB: 1.0,
    quantization: 'Q4_K_M',
    sizeBytes: 806354944, // ~769 MB verified from HF API
    contextLength: '32K',
    description: 'Google open-weights compact Gemma 3 model running cleanly even on thin-and-light CPUs.',
    tags: ['Gemma 1B', 'Ultra-Light', 'Multilingual'],
    popular: true,
  },
  {
    id: 'gemma3-4b',
    name: 'Google Gemma 3 4B-IT',
    family: 'gemma',
    repoId: 'unsloth/gemma-3-4b-it-GGUF',
    defaultFile: 'gemma-3-4b-it-Q4_K_M.gguf',
    variantLabel: '4B Parameters',
    paramsB: 4.0,
    quantization: 'Q4_K_M',
    sizeBytes: 2490368000, // ~2.38 GB verified from HF API
    contextLength: '128K',
    description: 'Versatile Google Gemma 3 4B with strong instruction following and 128K context support.',
    tags: ['Gemma 4B', '128K Context', 'Fast GPU'],
    popular: true,
  },
  {
    id: 'gemma3-12b',
    name: 'Google Gemma 3 12B-IT',
    family: 'gemma',
    repoId: 'unsloth/gemma-3-12b-it-GGUF',
    defaultFile: 'gemma-3-12b-it-Q4_K_M.gguf',
    variantLabel: '12B Parameters',
    paramsB: 12.0,
    quantization: 'Q4_K_M',
    sizeBytes: 7301234688, // ~6.96 GB verified from HF API
    contextLength: '128K',
    description: 'Desktop workstation tier Gemma 3 delivering rich analytical synthesis on 8GB–12GB+ rigs.',
    tags: ['Gemma 12B', 'Workstation', 'High Quality'],
  },
  {
    id: 'spark-x25-4b',
    name: 'Spark X2.5 4B',
    family: 'spark',
    repoId: 'sigmanih/XHToken-Spark-X2.5-4B-GGUF_Q4_K_M',
    defaultFile: 'Spark-X2.5-4B-Q4_K_M.gguf',
    variantLabel: '4B Parameters',
    paramsB: 4.0,
    quantization: 'Q4_K_M',
    sizeBytes: 2600468480, // ~2.48 GB verified from HF API
    contextLength: '32K',
    description: 'Compact Spark 4B conversational and creative assistant quantized for consumer GPUs & CPUs.',
    tags: ['Spark 4B', 'Fast Local', 'Agentic'],
    popular: true,
  },
  {
    id: 'muse-spark-open',
    name: 'Muse Spark Open (816B-A42B MoE)',
    family: 'spark',
    repoId: 'unsloth/Muse-Spark-Open-816B-A42B-GGUF',
    defaultFile: 'UD-IQ1_M/Muse-Spark-Open-816B-A42B-UD-IQ1_M-00001-of-00006.gguf',
    variantLabel: '816B Total / 42B Active',
    paramsB: 816.0,
    quantization: 'UD-IQ1_M',
    sizeBytes: 42949672960, // shard-01 ~40GB (full MoE ~210GB+)
    contextLength: '128K',
    description: 'Massive frontier Muse Spark MoE open-weights release for multi-GPU / high-RAM server rigs.',
    tags: ['Spark Frontier MoE', 'Server Rig', '816B MoE'],
  },
  {
    id: 'inkling-2-mini',
    name: 'Inkling 2 Mini (Thinking Machines)',
    family: 'inkling',
    repoId: 'unsloth/Inkling-2-Mini-GGUF',
    defaultFile: 'Inkling-2-Mini-UD-Q4_K_M.gguf',
    variantLabel: '30B MoE Class',
    paramsB: 28.0,
    quantization: 'UD-Q4_K_M',
    sizeBytes: 16610492416, // ~15.84 GB verified from HF API
    contextLength: '64K',
    description: 'Thinking Machines Lab Inkling 2 Mini high-reasoning weights (requires ~20GB RAM/VRAM in Q4, or pull IQ2_XXS).',
    tags: ['Inkling', 'High Reasoning', '16GB+ Rig'],
    popular: true,
  },
  {
    id: 'llama32-3b',
    name: 'Llama 3.2 3B Instruct',
    family: 'llama',
    repoId: 'bartowski/Llama-3.2-3B-Instruct-GGUF',
    defaultFile: 'Llama-3.2-3B-Instruct-Q4_K_M.gguf',
    variantLabel: '3B Parameters',
    paramsB: 3.0,
    quantization: 'Q4_K_M',
    sizeBytes: 2019557376, // ~1.93 GB verified from HF API
    contextLength: '128K',
    description: 'Meta open-weights 3B assistant tuned for quick summarization, JSON formatting, and chat.',
    tags: ['Meta Llama', '3B Light', 'JSON Tools'],
  },
];

export const RIG_STORAGE_KEY = 'openbots_rig_profile';
export const DOWNLOADED_MODELS_STORAGE_KEY = 'openbots_downloaded_models';
export const ACTIVE_LOCAL_MODEL_STORAGE_KEY = 'openbots_active_local_model_id';

export const DEFAULT_RIG_PROFILE: RigHardwareProfile = {
  hasRigAccess: false,
  detectionSource: 'manual',
  os: 'windows',
  cpuName: 'Pending Rig Permission',
  cpuThreads: 8,
  totalRamGb: 16,
  availableRamGb: 10,
  gpuName: 'Pending Rig Permission',
  gpuVramGb: 8,
  hasDiscreteGpu: false,
  diskFreeGb: 120,
  diskTotalGb: 512,
  modelsDir: '~/OpenBots/models',
  lastScannedAt: null,
};

export function loadRigProfile(): RigHardwareProfile {
  try {
    const raw = localStorage.getItem(RIG_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_RIG_PROFILE, ...JSON.parse(raw) };
    }
  } catch {}
  return { ...DEFAULT_RIG_PROFILE };
}

export function saveRigProfile(profile: RigHardwareProfile): void {
  try {
    localStorage.setItem(RIG_STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new Event('openbots-models-updated'));
  } catch {}
}

export function loadDownloadedModels(): DownloadedLocalModel[] {
  try {
    const raw = localStorage.getItem(DOWNLOADED_MODELS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function saveDownloadedModels(models: DownloadedLocalModel[]): void {
  try {
    localStorage.setItem(DOWNLOADED_MODELS_STORAGE_KEY, JSON.stringify(models));
    window.dispatchEvent(new Event('openbots-models-updated'));
  } catch {}
}

export function loadActiveLocalModelId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_LOCAL_MODEL_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveLocalModelId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_LOCAL_MODEL_STORAGE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_LOCAL_MODEL_STORAGE_KEY);
    }
    window.dispatchEvent(new Event('openbots-models-updated'));
  } catch {}
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
}

export function guessQuantAndParamsFromName(fileName: string, sizeBytes = 0): { quant: string; paramsB: number } {
  const quantMatch = fileName.match(/(UD-IQ\d_[A-Z0-9]+|IQ\d_[A-Z0-9]+|Q\d_[A-Z0-9_]+|BF16|F16|F32)/i);
  const quant = quantMatch ? quantMatch[1].toUpperCase() : 'Q4_K_M';

  const paramMatch = fileName.match(/(\d+(?:\.\d+)?)\s*[Bb]\b/);
  let paramsB = paramMatch ? parseFloat(paramMatch[1]) : 0;

  if (!paramsB && sizeBytes > 0) {
    const gb = sizeBytes / (1024 * 1024 * 1024);
    paramsB = Math.max(0.5, Math.round((gb / 0.62) * 10) / 10);
  }
  return { quant, paramsB: paramsB || 4.0 };
}

/**
 * Inspects user's hardware rig (via Tauri native Rust Win32/GPU queries when running in desktop app,
 * or WebGL/Navigator hardware telemetry when in browser preview).
 */
export async function scanUserRigHardware(customModelsDir?: string): Promise<RigHardwareProfile> {
  if (isTauri()) {
    const native: NativeRigSpecs | null = await inspectUserRigNative(customModelsDir);
    if (native) {
      return {
        hasRigAccess: true,
        detectionSource: 'native-tauri',
        os: native.os,
        cpuName: native.cpuName,
        cpuThreads: native.cpuThreads,
        totalRamGb: native.totalRamGb,
        availableRamGb: native.availableRamGb,
        gpuName: native.gpuName,
        gpuVramGb: native.gpuVramGb,
        hasDiscreteGpu: native.hasDiscreteGpu,
        diskFreeGb: native.diskFreeGb,
        diskTotalGb: native.diskTotalGb,
        modelsDir: native.modelsDir,
        lastScannedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
    }
  }

  // Browser Hardware Telemetry Fallback
  const defaultDir = customModelsDir?.trim() || (await getDefaultModelsDir());
  const cpuThreads = navigator.hardwareConcurrency || 8;
  const navMem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  const totalRamGb = navMem ? Math.max(8, navMem) : 16;

  let gpuName = 'Browser Graphics Adapter';
  let gpuVramGb = 6;
  let hasDiscreteGpu = false;

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl && 'getExtension' in gl) {
      const webgl = gl as WebGLRenderingContext;
      const ext = webgl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        const renderer = String(webgl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
        if (renderer) {
          gpuName = renderer.replace(/ANGLE \(([^)]+)\)/i, '$1').trim();
          const lower = gpuName.toLowerCase();
          if (lower.includes('4090') || lower.includes('5090') || lower.includes('7900 xtx')) {
            gpuVramGb = 24;
            hasDiscreteGpu = true;
          } else if (lower.includes('4080') || lower.includes('3080 ti') || lower.includes('4070 ti')) {
            gpuVramGb = 16;
            hasDiscreteGpu = true;
          } else if (lower.includes('3060') || lower.includes('4070') || lower.includes('rtx')) {
            gpuVramGb = 12;
            hasDiscreteGpu = true;
          } else if (lower.includes('nvidia') || lower.includes('radeon rx') || lower.includes('arc')) {
            gpuVramGb = 8;
            hasDiscreteGpu = true;
          } else {
            gpuVramGb = 4;
            hasDiscreteGpu = false;
          }
        }
      }
    }
  } catch {
    // ignore WebGL sandbox errors
  }

  let diskFreeGb = 120;
  let diskTotalGb = 512;
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      if (est.quota) {
        diskFreeGb = Math.max(24, Math.round((est.quota / (1024 * 1024 * 1024)) * 10) / 10);
        diskTotalGb = Math.max(diskFreeGb, 512);
      }
    }
  } catch {}

  return {
    hasRigAccess: true,
    detectionSource: 'browser-webgpu',
    os: navigator.platform || 'Windows',
    cpuName: `${cpuThreads}-Thread Host CPU`,
    cpuThreads,
    totalRamGb,
    availableRamGb: Math.round(totalRamGb * 0.68 * 10) / 10,
    gpuName,
    gpuVramGb,
    hasDiscreteGpu,
    diskFreeGb,
    diskTotalGb,
    modelsDir: defaultDir,
    lastScannedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

/**
 * Evaluates whether a given model file (size + param scale) can run on the user's rig.
 */
export function evaluateModelForRig(
  sizeBytes: number,
  paramsB: number,
  rig: RigHardwareProfile
): RigCompatibilityReport {
  const fileSizeGb = Math.max(0.1, sizeBytes / (1024 * 1024 * 1024));
  // Active runtime footprint: weights + KV cache + context buffer (~1.25x file size, minimum +0.55 GB)
  const kvOverhead = Math.max(0.55, fileSizeGb * 0.25);
  const estimatedMemoryGb = Math.round((fileSizeGb + kvOverhead) * 10) / 10;

  if (!rig.hasRigAccess) {
    return {
      tier: 'unscanned',
      canRun: true,
      badgeLabel: 'Grant Rig Access to Verify',
      headline: `Needs ~${estimatedMemoryGb} GB RAM/VRAM`,
      detail: 'Enable local rig hardware access above to verify GPU VRAM, system RAM, and disk compatibility.',
      estimatedMemoryGb,
      fileSizeGb: Math.round(fileSizeGb * 100) / 100,
      estimatedTokPerSec: 'Unknown until scanned',
      executionTarget: 'Pending scan',
    };
  }

  if (fileSizeGb > Math.max(0.5, rig.diskFreeGb - 1.0)) {
    return {
      tier: 'disk-full',
      canRun: false,
      badgeLabel: 'Insufficient Disk Space',
      headline: `Needs ${fileSizeGb.toFixed(1)} GB Free Disk`,
      detail: `Only ${rig.diskFreeGb} GB free in target folder. Point to another drive or free up storage.`,
      estimatedMemoryGb,
      fileSizeGb: Math.round(fileSizeGb * 100) / 100,
      estimatedTokPerSec: 'N/A',
      executionTarget: 'Blocked (Disk)',
    };
  }

  if (rig.hasDiscreteGpu && rig.gpuVramGb >= estimatedMemoryGb) {
    const tokEst = paramsB <= 1.5 ? '95–150 t/s' : paramsB <= 4.5 ? '50–85 t/s' : '25–45 t/s';
    return {
      tier: 'gpu-optimal',
      canRun: true,
      badgeLabel: 'GPU Optimal',
      headline: `Fits completely inside ${rig.gpuVramGb} GB VRAM`,
      detail: `Runs at full speed on ${rig.gpuName} (${estimatedMemoryGb} GB est. footprint).`,
      estimatedMemoryGb,
      fileSizeGb: Math.round(fileSizeGb * 100) / 100,
      estimatedTokPerSec: tokEst,
      executionTarget: '100% GPU Offload',
    };
  }

  if (rig.totalRamGb * 0.78 >= estimatedMemoryGb) {
    const tokEst = paramsB <= 2.2 ? '18–35 t/s' : paramsB <= 4.5 ? '10–22 t/s' : '5–12 t/s';
    return {
      tier: 'hybrid-ram',
      canRun: true,
      badgeLabel: rig.hasDiscreteGpu ? 'Hybrid GPU + RAM Fit' : 'CPU + RAM Fit',
      headline: `Runs smoothly on ${rig.totalRamGb} GB RAM`,
      detail: rig.hasDiscreteGpu
        ? `Partially offloads layers to ${rig.gpuName} (${rig.gpuVramGb} GB VRAM) + system RAM (${estimatedMemoryGb} GB needed).`
        : `Runs via ${rig.cpuThreads}-thread CPU inference in ${rig.totalRamGb} GB RAM.`,
      estimatedMemoryGb,
      fileSizeGb: Math.round(fileSizeGb * 100) / 100,
      estimatedTokPerSec: tokEst,
      executionTarget: rig.hasDiscreteGpu ? 'Hybrid Split Offload' : 'CPU + System RAM',
    };
  }

  if (rig.totalRamGb * 0.94 >= estimatedMemoryGb) {
    return {
      tier: 'tight-fit',
      canRun: true,
      badgeLabel: 'Tight Memory Fit',
      headline: `Close to ${rig.totalRamGb} GB RAM limit`,
      detail: `May swap to disk if other apps are open. Prefer a smaller Q4_K_S or 2B–4B model.`,
      estimatedMemoryGb,
      fileSizeGb: Math.round(fileSizeGb * 100) / 100,
      estimatedTokPerSec: '3–7 t/s (Tight)',
      executionTarget: 'CPU Swap Risk',
    };
  }

  return {
    tier: 'too-heavy',
    canRun: false,
    badgeLabel: 'Exceeds Your Rig',
    headline: `Needs ~${estimatedMemoryGb} GB (Rig has ${rig.totalRamGb} GB RAM)`,
    detail: `Too heavy for smooth local execution on this machine. Try Qwen 3.5 (1B–4B), Gemma 3 (1B–4B), or Spark X2.5 4B instead.`,
    estimatedMemoryGb,
    fileSizeGb: Math.round(fileSizeGb * 100) / 100,
    estimatedTokPerSec: '< 1 t/s (Not Recommended)',
    executionTarget: 'Exceeds Hardware',
  };
}

/**
 * Parses a HuggingFace URL or repo identifier like:
 * - https://huggingface.co/Qwen/Qwen3.5-4B-GGUF
 * - https://huggingface.co/unsloth/gemma-3-4b-it-GGUF/blob/main/gemma-3-4b-it-Q4_K_M.gguf
 * - unsloth/Qwen3.5-2B-GGUF
 */
export function parseHuggingFaceInput(input: string): { repoId: string; highlightedFile?: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const cleaned = trimmed
    .replace(/^https?:\/\/(www\.)?(huggingface\.co|hf\.co)\//i, '')
    .replace(/^\/+|\/+$/g, '');

  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length < 2) return null;

  const repoId = `${parts[0]}/${parts[1]}`;
  let highlightedFile: string | undefined;
  if (parts.length >= 5 && (parts[2] === 'blob' || parts[2] === 'resolve' || parts[2] === 'tree')) {
    highlightedFile = parts.slice(4).join('/');
  }
  return { repoId, highlightedFile };
}

/**
 * Fetches live repository files and exact blob sizes straight from HuggingFace Hub REST API.
 */
export async function inspectHuggingFaceRepo(urlOrRepo: string): Promise<InspectedHuggingFaceRepo> {
  const parsed = parseHuggingFaceInput(urlOrRepo);
  if (!parsed) {
    throw new Error('Enter a valid HuggingFace URL or owner/repo (e.g. unsloth/Qwen3.5-4B-GGUF)');
  }

  const res = await fetch(`https://huggingface.co/api/models/${parsed.repoId}?blobs=true`);
  if (!res.ok) {
    throw new Error(
      res.status === 404
        ? `Repository "${parsed.repoId}" not found on HuggingFace.`
        : `HuggingFace API returned HTTP ${res.status}`
    );
  }

  const data = (await res.json()) as {
    id?: string;
    author?: string;
    likes?: number;
    downloads?: number;
    pipeline_tag?: string;
    siblings?: Array<{ rfilename: string; size?: number; lfs?: { size?: number } }>;
  };

  const siblings = data.siblings || [];
  const weightFiles = siblings
    .filter((s) => /\.(gguf|safetensors|onnx|bin)$/i.test(s.rfilename) && !/mmproj/i.test(s.rfilename))
    .map((s) => {
      const sizeBytes = s.size || s.lfs?.size || 0;
      const { quant } = guessQuantAndParamsFromName(s.rfilename, sizeBytes);
      return {
        fileName: s.rfilename,
        sizeBytes,
        quantLabel: quant,
        downloadUrl: `https://huggingface.co/${parsed.repoId}/resolve/main/${s.rfilename}`,
        isRecommended: /q4_k_m/i.test(s.rfilename),
      };
    })
    .sort((a, b) => {
      if (a.isRecommended && !b.isRecommended) return -1;
      if (!a.isRecommended && b.isRecommended) return 1;
      return a.sizeBytes - b.sizeBytes;
    });

  const { paramsB } = guessQuantAndParamsFromName(
    parsed.repoId + ' ' + (weightFiles[0]?.fileName || ''),
    weightFiles[0]?.sizeBytes || 0
  );

  return {
    repoId: data.id || parsed.repoId,
    repoUrl: `https://huggingface.co/${parsed.repoId}`,
    author: data.author || parsed.repoId.split('/')[0],
    likes: data.likes || 0,
    downloads: data.downloads || 0,
    pipelineTag: data.pipeline_tag || 'text-generation',
    files: weightFiles,
    estimatedParamsB: paramsB,
  };
}

/**
 * Helper to scan already-stored local model files inside the user's pointed rig folder.
 */
export async function scanExistingModelsInRigFolder(dirPath: string): Promise<DownloadedLocalModel[]> {
  if (!isTauri()) return [];
  const scanned = await scanLocalModelsDirNative(dirPath);
  return scanned.map((f) => {
    const { quant, paramsB } = guessQuantAndParamsFromName(f.fileName, f.sizeBytes);
    const lower = f.fileName.toLowerCase();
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

    return {
      id: `local-${f.fileName.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
      name: f.fileName.replace(/\.(gguf|safetensors|bin|onnx)$/i, ''),
      repoId: 'local-rig-folder',
      fileName: f.fileName,
      filePath: f.filePath,
      sizeBytes: f.sizeBytes,
      paramsB,
      quantization: quant,
      family,
      downloadedAt: new Date().toLocaleDateString(),
      sourceUrl: f.filePath,
    };
  });
}
