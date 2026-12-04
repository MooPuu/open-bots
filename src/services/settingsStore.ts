import type React from 'react';

export interface HotkeyConfig {
  toggleCommandCenter: string;
  toggleIsland: string;
  snapScreen: string;
  pushToTalk: string;
  openSettings: string;
  quickCreateBot: string;
}

export interface AppSettings {
  // Appearance & Interface
  uiScale: 'compact' | 'default' | 'large';
  uiDensity: 'compact' | 'comfortable' | 'spacious';
  glassBlur: boolean;
  eyeTrackingSensitivity: 'gentle' | 'balanced' | 'hyper';
  idleBlinking: boolean;
  showTimestamps: boolean;
  easyMode: boolean;

  // Floating Island & Desktop Overlay
  islandTransparent: boolean; // Make Floating Island transparent ON/OFF
  islandPosition: 'top-center' | 'top-right' | 'top-left' | 'bottom-center';
  islandOpacity: number; // Glass tint % when transparent is ON (15 - 85)
  islandAutoHideFullscreen: boolean;
  islandAlwaysOnTop: boolean;
  islandGlobalEyeTracking: boolean;
  islandShowRunningCount: boolean;

  // Voice, Audio & Speech
  voiceEngine: 'web-speech' | 'whisper-local' | 'openai-realtime' | 'elevenlabs';
  pushToTalkMode: 'toggle' | 'hold';
  uiSoundEffects: boolean;
  masterVolume: number; // 0 - 100
  autoReadReplies: boolean;
  speechRate: number; // 0.8 - 1.5
  voiceSilenceTimeoutMs: number; // 1500 | 2500 | 4000

  // Hotkeys & System Automation
  hotkeys: HotkeyConfig;
  startOnBoot: boolean;
  closeBehavior: 'minimize-tray' | 'switch-island' | 'quit';
  desktopNotifications: boolean;
  maxConcurrentLoops: number; // 1 - 10
  defaultLoopIntervalSec: number; // 15 | 30 | 60 | 120

  // AI Brains & Inference Parameters
  defaultBrain: string;
  fallbackBrain: string;
  autoFallbackOnError: boolean;
  ollamaEndpoint: string;
  contextWindowTokens: number; // 4096 | 8192 | 32768 | 131072
  temperature: number; // 0.0 - 1.0
  streamResponses: boolean;

  // Privacy, Sandbox & Security
  privacyShieldEnabled: boolean;
  redactApiKeys: boolean;
  redactEmailsPhones: boolean;
  redactFilePaths: boolean;
  redactFinancials: boolean;
  requireDiffApprovalDeletes: boolean;
  requireDiffApprovalMoves: boolean;
  requireDiffApprovalShell: boolean;
  requireDiffApprovalNetwork: boolean;
  snapshotRetentionDays: number; // 7 | 30 | 90 | 365
  blurSensitiveCaptures: boolean;

  // Updates & Telemetry
  updateChannel: 'stable' | 'beta' | 'nightly';
  autoCheckUpdates: boolean;
  telemetryOptIn: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  uiScale: 'default',
  uiDensity: 'comfortable',
  glassBlur: true,
  eyeTrackingSensitivity: 'balanced',
  idleBlinking: true,
  showTimestamps: true,
  easyMode: false,

  islandTransparent: false,
  islandPosition: 'top-center',
  islandOpacity: 35,
  islandAutoHideFullscreen: true,
  islandAlwaysOnTop: true,
  islandGlobalEyeTracking: true,
  islandShowRunningCount: true,

  voiceEngine: 'whisper-local',
  pushToTalkMode: 'toggle',
  uiSoundEffects: true,
  masterVolume: 75,
  autoReadReplies: false,
  speechRate: 1.05,
  voiceSilenceTimeoutMs: 2500,

  hotkeys: {
    toggleCommandCenter: 'Alt + Space',
    toggleIsland: 'Alt + I',
    snapScreen: 'Alt + S',
    pushToTalk: 'Alt + V',
    openSettings: 'Ctrl + ,',
    quickCreateBot: 'Alt + N',
  },
  startOnBoot: true,
  closeBehavior: 'minimize-tray',
  desktopNotifications: true,
  maxConcurrentLoops: 4,
  defaultLoopIntervalSec: 30,

  defaultBrain: 'local-ollama',
  fallbackBrain: 'deepseek',
  autoFallbackOnError: true,
  ollamaEndpoint: 'http://localhost:11434',
  contextWindowTokens: 32768,
  temperature: 0.4,
  streamResponses: true,

  privacyShieldEnabled: true,
  redactApiKeys: true,
  redactEmailsPhones: true,
  redactFilePaths: false,
  redactFinancials: true,
  requireDiffApprovalDeletes: true,
  requireDiffApprovalMoves: true,
  requireDiffApprovalShell: true,
  requireDiffApprovalNetwork: false,
  snapshotRetentionDays: 30,
  blurSensitiveCaptures: true,

  updateChannel: 'stable',
  autoCheckUpdates: true,
  telemetryOptIn: false,
};

export const SETTINGS_STORAGE_KEY = 'openbots_settings';

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APP_SETTINGS, hotkeys: { ...DEFAULT_APP_SETTINGS.hotkeys } };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
      hotkeys: {
        ...DEFAULT_APP_SETTINGS.hotkeys,
        ...(parsed.hotkeys || {}),
      },
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS, hotkeys: { ...DEFAULT_APP_SETTINGS.hotkeys } };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event('openbots-settings-updated'));
  } catch {
    // ignore quota errors
  }
}

// Reusable singleton AudioContext so UI chimes never leak browser contexts
let sharedAudioCtx: AudioContext | null = null;

export function playSettingsSound(
  kind: 'toggle' | 'save' | 'test' | 'warning',
  volumePercent = 75,
  enabled = true
): void {
  if (!enabled || volumePercent <= 0 || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    const vol = Math.min(0.25, (volumePercent / 100) * 0.16);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    if (kind === 'toggle') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
      gain.gain.setValueAtTime(vol * 0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (kind === 'save') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (kind === 'test') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.09);
      osc.frequency.setValueAtTime(659.25, now + 0.18);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.35);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(190, now + 0.14);
      gain.gain.setValueAtTime(vol * 0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.16);
    }
  } catch {
    // ignore audio hardware errors
  }
}

export function redactTextWithShield(input: string, settings: AppSettings): string {
  if (!settings.privacyShieldEnabled) return input;
  let out = input;

  if (settings.redactApiKeys) {
    out = out.replace(/\b(sk-[a-zA-Z0-9_-]{8,}|gsk_[a-zA-Z0-9_-]{8,}|xai-[a-zA-Z0-9_-]{8,}|AIza[a-zA-Z0-9_-]{8,}|pplx-[a-zA-Z0-9_-]{8,})\b/g, '[REDACTED_API_KEY]');
  }
  if (settings.redactEmailsPhones) {
    out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]');
    out = out.replace(/\b(\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, '[REDACTED_PHONE]');
  }
  if (settings.redactFilePaths) {
    out = out.replace(/\b([A-Za-z]:\\[\\\S|*\S]?.*|\/Users\/[^\s]+|\/home\/[^\s]+)/g, '[REDACTED_PATH]');
  }
  if (settings.redactFinancials) {
    out = out.replace(/\b(?:\d[ -]*?){13,16}\b/g, '[REDACTED_CARD]');
  }

  return out;
}

export interface StorageBreakdownItem {
  key: string;
  label: string;
  bytes: number;
  color: string;
}

export function calculateStorageBreakdown(): { totalBytes: number; items: StorageBreakdownItem[] } {
  const measure = (k: string) => {
    try {
      const val = localStorage.getItem(k);
      return val ? new Blob([val]).size : 0;
    } catch {
      return 0;
    }
  };

  const items: StorageBreakdownItem[] = [
    { key: 'openbots_bots', label: 'Specialist Bot Fleet', bytes: measure('openbots_bots'), color: '#00FFA3' },
    { key: 'openbots_messages', label: 'Chat & Context History', bytes: measure('openbots_messages'), color: '#38BDF8' },
    { key: 'openbots_tasks', label: 'Background Task Queue', bytes: measure('openbots_tasks'), color: '#F59E0B' },
    { key: 'openbots_settings', label: 'System Preferences', bytes: measure('openbots_settings'), color: '#C084FC' },
    { key: 'openbots_byok_keys', label: 'Local BYOK Key Vault', bytes: measure('openbots_byok_keys'), color: '#F43F5E' },
  ];

  const totalBytes = items.reduce((acc, item) => acc + item.bytes, 0);
  return { totalBytes, items };
}

/**
 * Formats a KeyboardEvent into a normalized human-readable shortcut string like "Alt + Space" or "Ctrl + Shift + K".
 * Returns null if only modifier keys are pressed.
 */
export function formatKeyboardEvent(e: KeyboardEvent | React.KeyboardEvent): string | null {
  const ignoredKeys = new Set(['Control', 'Shift', 'Alt', 'Meta', 'OS']);
  if (ignoredKeys.has(e.key)) return null;

  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');

  let keyName = e.key;
  if (e.code === 'Space' || e.key === ' ') {
    keyName = 'Space';
  } else if (e.code.startsWith('Key')) {
    keyName = e.code.slice(3).toUpperCase();
  } else if (e.code.startsWith('Digit')) {
    keyName = e.code.slice(5);
  } else if (keyName.length === 1) {
    keyName = keyName.toUpperCase();
  }

  // Require at least one modifier unless it's a Function key (F1-F12)
  const isFunctionKey = /^F([1-9]|1[0-2])$/i.test(keyName);
  if (parts.length === 0 && !isFunctionKey) {
    return null;
  }

  parts.push(keyName);
  return parts.join(' + ');
}

/**
 * Checks whether a native KeyboardEvent matches a saved shortcut string (e.g. "Alt + Space").
 */
export function matchesHotkey(e: KeyboardEvent, shortcut: string): boolean {
  if (!shortcut) return false;
  const tokens = shortcut.split('+').map((s) => s.trim().toLowerCase());
  if (tokens.length === 0) return false;

  const wantCtrl = tokens.includes('ctrl') || tokens.includes('cmd') || tokens.includes('meta');
  const wantAlt = tokens.includes('alt') || tokens.includes('opt');
  const wantShift = tokens.includes('shift');
  const mainKey = tokens[tokens.length - 1];

  const hasCtrl = e.ctrlKey || e.metaKey;
  if (wantCtrl !== hasCtrl) return false;
  if (wantAlt !== e.altKey) return false;
  if (wantShift !== e.shiftKey) return false;

  if (mainKey === 'space') return e.code === 'Space' || e.key === ' ';
  if (mainKey === ',') return e.key === ',' || e.code === 'Comma';
  if (mainKey === '.') return e.key === '.' || e.code === 'Period';
  if (mainKey === '/') return e.key === '/' || e.code === 'Slash';
  if (mainKey.length === 1 && mainKey >= 'a' && mainKey <= 'z') {
    return e.code === `Key${mainKey.toUpperCase()}` || e.key.toLowerCase() === mainKey;
  }
  if (mainKey.length === 1 && mainKey >= '0' && mainKey <= '9') {
    return e.code === `Digit${mainKey}` || e.key === mainKey;
  }
  return e.key.toLowerCase() === mainKey || e.code.toLowerCase() === mainKey;
}
