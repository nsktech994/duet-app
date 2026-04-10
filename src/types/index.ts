export type AIProvider = 'localai' | 'ollama' | 'openrouter' | 'gemini' | 'huggingface';

export interface AIModel {
  id: string;
  name: string;
  provider: AIProvider;
  capabilities: ('text' | 'vision' | 'image-generation')[];
  contextLength?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  bio: string;
  referenceLinks: string[];
  avatarUrl?: string;
  cognitiveProfile?: CognitiveProfile;
  preferredProvider: AIProvider;
  preferredModel: string;
  createdAt: string;
  updatedAt: string;
}

export interface CognitiveProfile {
  keyConcepts: string[];
  ideologicalBiases: string[];
  linguisticPatterns: {
    tone: string;
    vocabulary: string[];
    sentenceStructure: string;
  };
  coreValues: string[];
  perceptionSummary: string;
}

export interface ContextNode {
  id: string;
  type: 'link' | 'document' | 'note';
  title: string;
  content: string;
  source?: string;
  addedAt: string;
}

export interface Attachment {
  id: string;
  type: 'image' | 'document' | 'link';
  name: string;
  url: string;
  mimeType?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachments?: Attachment[];
  parsedResponse?: ParsedResponse;
  imageUrl?: string;
}

export interface ParsedResponse {
  primary: string;
  meta: string;
  response: string;
  sketch?: string;
}

export interface Chat {
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  contextNodes: ContextNode[];
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface GroundingSource {
  title: string;
  url: string;
  content?: string;
}

export interface AgentMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface Settings {
  apiKeys: {
    openrouter?: string;
    gemini?: string;
    huggingface?: string;
    localai?: string;
  };
  localAIEndpoint?: string;
  ollamaEndpoint?: string;
  webSearchEndpoint?: string;
  defaultProvider: AIProvider;
  defaultModel: string;
}

export const PROVIDER_MODELS: Record<AIProvider, AIModel[]> = {
  localai: [
    { id: 'llama-3', name: 'Llama 3', provider: 'localai', capabilities: ['text'], contextLength: 8192 },
    { id: 'mistral', name: 'Mistral', provider: 'localai', capabilities: ['text'], contextLength: 8192 },
    { id: 'qwen', name: 'Qwen', provider: 'localai', capabilities: ['text'], contextLength: 8192 },
    { id: 'stable-diffusion', name: 'Stable Diffusion', provider: 'localai', capabilities: ['image-generation'] },
  ],
  ollama: [
    { id: 'llama3', name: 'Llama 3', provider: 'ollama', capabilities: ['text'], contextLength: 8192 },
    { id: 'mistral', name: 'Mistral', provider: 'ollama', capabilities: ['text'], contextLength: 8192 },
    { id: 'phi3', name: 'Phi-3', provider: 'ollama', capabilities: ['text'], contextLength: 4096 },
    { id: 'codellama', name: 'CodeLlama', provider: 'ollama', capabilities: ['text'], contextLength: 16384 },
  ],
  openrouter: [
    { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'openrouter', capabilities: ['text', 'vision'], contextLength: 200000 },
    { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5', provider: 'openrouter', capabilities: ['text', 'vision'], contextLength: 200000 },
    { id: 'meta-llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'openrouter', capabilities: ['text'], contextLength: 128000 },
    { id: 'mistralai/mixtral-8x7b-instruct', name: 'Mixtral 8x7B', provider: 'openrouter', capabilities: ['text'], contextLength: 32000 },
  ],
  gemini: [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 1000000 },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 200000 },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 1000000 },
  ],
  huggingface: [
    { id: 'meta-llama/Llama-3.1-70B-Instruct', name: 'Llama 3.1 70B', provider: 'huggingface', capabilities: ['text'], contextLength: 128000 },
    { id: 'microsoft/Phi-3-mini-128k-instruct', name: 'Phi-3 Mini', provider: 'huggingface', capabilities: ['text'], contextLength: 128000 },
    { id: 'stabilityai/stable-diffusion-xl-base-1.0', name: 'Stable Diffusion XL', provider: 'huggingface', capabilities: ['image-generation'] },
  ],
};