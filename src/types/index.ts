export type BotFaceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'success' | 'alert';

export type FaceStyle = 
  | 'cyber-neon' 
  | 'cyber-amber' 
  | 'oled-minimal' 
  | 'kawaii-bot' 
  | 'matrix-green'
  | 'ultraviolet'
  | 'solar-gold'
  | 'synthwave'
  | 'matte-carbon'
  | 'deep-aqua'
  | 'frost-ice';

export type BotModelDesign = 'model-1' | 'model-2' | 'model-3' | 'model-4' | 'model-5';

export type BotType = 'general' | 'single-task' | 'multi-task';

export type BotTrigger = 'hotkey' | 'schedule' | 'folder-watcher' | 'clipboard' | 'continuous' | 'loop';

export type ModelProvider = 
  | 'local-hf'
  | 'local-ollama'
  | 'deepseek'
  | 'anthropic-claude'
  | 'openai-gpt'
  | 'xai-direct'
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
  modelDesign?: BotModelDesign; // 'model-1' (default), 'model-2', 'model-3', 'model-4'
  faceStyle: FaceStyle;
  accentColor: string;
  trigger: BotTrigger;
  triggerDetail?: string; // e.g. "Every 30 mins" or "C:/Users/Downloads"
  isLoop?: boolean; // Run in continuous background loop
  loopIntervalSeconds?: number; // Cycle interval (e.g. 15s, 30s, 60s)
  maxLoopIterations?: number; // Safety breaker (0 for infinite)
  loopCondition?: string; // Exit condition e.g. "Until price < $200"
  model: ModelProvider;
  localModelId?: string;
  localModelName?: string;
  localModelPath?: string;
  voice?: string;
  voiceSpeed?: string;
  voiceClarity?: string;
  executionMode?: 'diff-only' | 'silent' | 'dialog';
  creativity?: 'precise' | 'balanced' | 'creative';
  fileFilter?: string;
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
  isLoop?: boolean;
  loopIntervalSeconds?: number;
  loopIterationCount?: number;
  maxLoopIterations?: number;
  loopCondition?: string;
  isPaused?: boolean;
  priority?: 'low' | 'normal' | 'high';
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
