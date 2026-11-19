export type BotFaceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'success' | 'alert';

export type FaceStyle = 'grok-neon' | 'cyber-amber' | 'oled-minimal' | 'kawaii-bot' | 'matrix-green';

export type BotType = 'general' | 'single-task' | 'multi-task';

export type BotTrigger = 'hotkey' | 'schedule' | 'folder-watcher' | 'clipboard' | 'continuous';

export type ModelProvider = 
  | 'local-ollama'
  | 'deepseek'
  | 'anthropic-claude'
  | 'openai-gpt'
  | 'xai-grok'
  | 'google-gemini'
  | 'groq-lpu'
  | 'openrouter'
  | 'mistral-ai'
  | 'perplexity'
  | 'custom-endpoint';

export interface BotTool {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  requiresPermission: boolean;
}

export interface Bot {
  id: string;
  name: string;
  tagline: string;
  personality: string;
  type: BotType;
  faceStyle: FaceStyle;
  accentColor: string;
  trigger: BotTrigger;
  triggerDetail?: string; // e.g. "Every 30 mins" or "C:/Users/Downloads"
  model: ModelProvider;
  systemPrompt: string;
  tools: string[];
  status: 'active' | 'idle' | 'running' | 'paused';
  taskCount?: number;
  isDefault?: boolean;
}

export interface BackgroundTask {
  id: string;
  botId: string;
  botName: string;
  title: string;
  description: string;
  progress: number; // 0 - 100
  status: 'queued' | 'running' | 'done' | 'failed' | 'needs-approval';
  diffData?: {
    file: string;
    additions: number;
    deletions: number;
    preview: string;
  };
  outputSummary?: string;
  startedAt: string;
}

export interface ChatMessage {
  id: string;
  botId: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  timestamp: string;
  faceReaction?: BotFaceState;
  suggestedActions?: string[];
  toolAction?: {
    name: string;
    status: 'running' | 'complete' | 'waiting-approval';
    details: string;
  };
}
