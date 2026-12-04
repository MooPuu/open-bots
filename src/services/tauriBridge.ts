// Tauri Bridge for Native Desktop Window & Tray Management
import { invoke } from '@tauri-apps/api/core';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';

export function isTauri(): boolean {
  return typeof window !== 'undefined' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);
}

export function isIslandWindow(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#island' || window.location.search.includes('window=island');
}

export async function switchToIsland(): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('switch_to_island');
    } catch (e) {
      console.warn('[Tauri] switch_to_island invoke error:', e);
    }
  }
}

export async function switchToMain(): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('switch_to_main');
    } catch (e) {
      console.warn('[Tauri] switch_to_main invoke error:', e);
    }
  }
}

export async function resizeIsland(width: number, height: number): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('resize_island', { width, height });
    } catch (e) {
      console.warn('[Tauri] resize_island invoke error:', e);
    }
  }
}

export async function resetIslandPosition(): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('reset_island_position');
    } catch (e) {
      console.warn('[Tauri] reset_island_position invoke error:', e);
    }
  }
}

/**
 * Triggers native window dragging synchronously when pointer/mouse goes down.
 */
export function startNativeDrag(): void {
  if (isTauri()) {
    try {
      invoke('start_island_drag').catch(() => {});
      getCurrentWebviewWindow().startDragging().catch(() => {});
    } catch (e) {
      console.warn('[Tauri] startDragging error:', e);
    }
  }
}

/**
 * Returns the current cursor position in logical pixels relative to the island window.
 */
export async function getCursorPosition(): Promise<{ x: number; y: number } | null> {
  if (isTauri()) {
    try {
      const res = await invoke<[number, number] | null>('get_cursor_position');
      if (res && Array.isArray(res) && res.length === 2) {
        return { x: res[0], y: res[1] };
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export interface NativeRigSpecs {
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
}

export interface ScannedNativeModelFile {
  fileName: string;
  filePath: string;
  sizeBytes: number;
}

export async function getDefaultModelsDir(): Promise<string> {
  if (isTauri()) {
    try {
      return await invoke<string>('get_default_models_dir');
    } catch {
      // fallback
    }
  }
  return '~/OpenBots/models';
}

export async function inspectUserRigNative(targetDir?: string): Promise<NativeRigSpecs | null> {
  if (isTauri()) {
    try {
      return await invoke<NativeRigSpecs>('inspect_user_rig', { targetDir: targetDir || null });
    } catch (e) {
      console.warn('[Tauri] inspect_user_rig error:', e);
    }
  }
  return null;
}

export async function scanLocalModelsDirNative(dirPath?: string): Promise<ScannedNativeModelFile[]> {
  if (isTauri()) {
    try {
      return await invoke<ScannedNativeModelFile[]>('scan_local_models_dir', { dirPath: dirPath || null });
    } catch (e) {
      console.warn('[Tauri] scan_local_models_dir error:', e);
    }
  }
  return [];
}

export async function startNativeHfDownload(
  downloadId: string,
  url: string,
  destDir: string,
  fileName: string
): Promise<string | null> {
  if (isTauri()) {
    return await invoke<string>('download_hf_model', {
      downloadId,
      url,
      destDir: destDir || null,
      fileName,
    });
  }
  return null;
}

export async function cancelNativeHfDownload(downloadId: string): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('cancel_hf_download', { downloadId });
    } catch {
      // ignore
    }
  }
}

export async function deleteLocalModelFileNative(filePath: string): Promise<void> {
  if (isTauri()) {
    await invoke('delete_local_model_file', { filePath });
  }
}

export async function openModelsFolderNative(dirPath?: string): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('open_models_folder', { dirPath: dirPath || null });
    } catch {
      // ignore
    }
  }
}
