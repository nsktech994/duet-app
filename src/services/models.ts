import { storageService } from './storage';
import type { AIModel, AIProvider } from '../types';

const MODEL_CACHE_KEY = 'duet_model_cache';
const CACHE_DURATION = 60 * 60 * 1000;

function getCachedModels(provider: AIProvider): AIModel[] | null {
  try {
    const cache = JSON.parse(localStorage.getItem(MODEL_CACHE_KEY) || '{}');
    const providerCache = cache[provider];
    if (providerCache && Date.now() - providerCache.timestamp < CACHE_DURATION) {
      return providerCache.models;
    }
  } catch {
    return null;
  }
  return null;
}

function setCachedModels(provider: AIProvider, models: AIModel[]) {
  try {
    const cache = JSON.parse(localStorage.getItem(MODEL_CACHE_KEY) || '{}');
    cache[provider] = { models, timestamp: Date.now() };
    localStorage.setItem(MODEL_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore cache errors
  }
}

function hasCapability(modelId: string, cap: string): boolean {
  return modelId.toLowerCase().includes(cap) || 
         modelId.includes('claude') || 
         modelId.includes('gemini') ||
         modelId.includes('vision');
}

export const modelService = {
  async fetchOpenRouterModels(): Promise<AIModel[]> {
    const settings = storageService.getSettings();
    const apiKey = settings.apiKeys.openrouter;
    
    if (!apiKey) return [];
    
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models', {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      
      if (!response.ok) return [];
      
      const data = await response.json();
      const models: AIModel[] = (data.data || []).map((m: { id: string; name?: string; context_length?: number }) => ({
        id: m.id,
        name: m.name || m.id,
        provider: 'openrouter' as AIProvider,
        capabilities: (['text', 'vision'] as const).filter(cap => hasCapability(m.id, cap)),
        contextLength: m.context_length || 128000,
      }));
      
      setCachedModels('openrouter', models);
      return models;
    } catch {
      return [];
    }
  },

  async fetchGeminiModels(): Promise<AIModel[]> {
    const settings = storageService.getSettings();
    const apiKey = settings.apiKeys.gemini;
    
    if (!apiKey) return [];
    
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);
      
      if (!response.ok) return [];
      
      const data = await response.json();
      const models: AIModel[] = (data.models || [])
        .filter((m: { name?: string; supported_generation_methods?: string[] }) => 
          m.name?.includes('gemini') && m.supported_generation_methods?.includes('generateContent')
        )
        .map((m: { name?: string }) => ({
          id: m.name?.replace('models/', '') || '',
          name: (m.name?.replace('models/', '').replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) || ''),
          provider: 'gemini' as AIProvider,
          capabilities: ['text', 'vision'] as const,
          contextLength: 2000000,
        }));
      
      setCachedModels('gemini', models);
      return models;
    } catch {
      return [];
    }
  },

  async fetchHuggingFaceModels(task: string = 'text-generation'): Promise<AIModel[]> {
    const settings = storageService.getSettings();
    const apiKey = settings.apiKeys.huggingface;
    
    if (!apiKey) return [];
    
    try {
      const response = await fetch(`https://huggingface.co/api/models?task=${task}&sort=downloads&direction=-1&limit=20`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      
      if (!response.ok) return [];
      
      const data = await response.json();
      const models: AIModel[] = data.map((m: { model_id: string }) => ({
        id: m.model_id,
        name: m.model_id,
        provider: 'huggingface' as AIProvider,
        capabilities: task === 'text-generation' ? ['text'] : ['image-generation'],
        contextLength: 4096,
      }));
      
      setCachedModels('huggingface', models);
      return models;
    } catch {
      return [];
    }
  },

  async fetchOllamaModels(): Promise<AIModel[]> {
    const settings = storageService.getSettings();
    const endpoint = settings.ollamaEndpoint || 'http://localhost:11434';
    
    try {
      const response = await fetch(`${endpoint}/api/tags`);
      
      if (!response.ok) return [];
      
      const data = await response.json();
      const models: AIModel[] = (data.models || []).map((m: { name: string; size?: number }) => ({
        id: m.name,
        name: m.name.charAt(0).toUpperCase() + m.name.slice(1),
        provider: 'ollama' as AIProvider,
        capabilities: ['text'] as const,
        contextLength: m.size ? Math.floor(m.size / 1000000000) * 8 : 8192,
      }));
      
      setCachedModels('ollama', models);
      return models;
    } catch {
      return [];
    }
  },

  async fetchLocalAIModels(): Promise<AIModel[]> {
    const settings = storageService.getSettings();
    const endpoint = settings.localAIEndpoint || 'http://localhost:8080';
    
    try {
      const response = await fetch(`${endpoint}/v1/models`);
      
      if (!response.ok) return [];
      
      const data = await response.json();
      const models: AIModel[] = (data.data || []).map((m: { id: string }) => ({
        id: m.id,
        name: m.id.charAt(0).toUpperCase() + m.id.slice(1),
        provider: 'localai' as AIProvider,
        capabilities: m.id.includes('sd') || m.id.includes('diffusion') ? ['image-generation'] : ['text'],
        contextLength: 8192,
      }));
      
      setCachedModels('localai', models);
      return models;
    } catch {
      return [];
    }
  },

  async fetchModelsForProvider(provider: AIProvider): Promise<AIModel[]> {
    const cached = getCachedModels(provider);
    if (cached) return cached;
    
    switch (provider) {
      case 'openrouter':
        return this.fetchOpenRouterModels();
      case 'gemini':
        return this.fetchGeminiModels();
      case 'huggingface':
        return this.fetchHuggingFaceModels();
      case 'ollama':
        return this.fetchOllamaModels();
      case 'localai':
        return this.fetchLocalAIModels();
      default:
        return [];
    }
  },

  getFallbackModels(provider: AIProvider): AIModel[] {
    const fallbackData: Record<AIProvider, AIModel[]> = {
      openrouter: [
        { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'openrouter', capabilities: ['text', 'vision'], contextLength: 200000 },
        { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5', provider: 'openrouter', capabilities: ['text', 'vision'], contextLength: 200000 },
        { id: 'meta-llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'openrouter', capabilities: ['text'], contextLength: 128000 },
        { id: 'mistralai/mixtral-8x7b-instruct', name: 'Mixtral 8x7B', provider: 'openrouter', capabilities: ['text'], contextLength: 32000 },
        { id: 'qwen/qwen-2-72b-instruct', name: 'Qwen 2 72B', provider: 'openrouter', capabilities: ['text'], contextLength: 32768 },
        { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', provider: 'openrouter', capabilities: ['text'], contextLength: 64000 },
        { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus', provider: 'openrouter', capabilities: ['text', 'vision'], contextLength: 200000 },
      ],
      gemini: [
        { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash Experimental', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 1000000 },
        { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 1000000 },
        { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 200000 },
        { id: 'gemini-1.5-flash-8b', name: 'Gemini 1.5 Flash 8B', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 1000000 },
        { id: 'gemini-pro', name: 'Gemini Pro', provider: 'gemini', capabilities: ['text', 'vision'], contextLength: 32000 },
      ],
      huggingface: [
        { id: 'meta-llama/Llama-3.3-70B-Instruct', name: 'Llama 3.3 70B', provider: 'huggingface', capabilities: ['text'], contextLength: 128000 },
        { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen 2.5 72B', provider: 'huggingface', capabilities: ['text'], contextLength: 32768 },
        { id: 'microsoft/Phi-4', name: 'Phi-4', provider: 'huggingface', capabilities: ['text'], contextLength: 16000 },
        { id: 'stabilityai/stable-diffusion-xl-base-1.0', name: 'Stable Diffusion XL', provider: 'huggingface', capabilities: ['image-generation'] },
        { id: 'black-forest-labs/FLUX.1-dev', name: 'FLUX.1 Dev', provider: 'huggingface', capabilities: ['image-generation'] },
        { id: 'meta-llama/Llama-3.1-405B-Instruct', name: 'Llama 3.1 405B', provider: 'huggingface', capabilities: ['text'], contextLength: 128000 },
      ],
      ollama: [
        { id: 'llama3.3', name: 'Llama 3.3', provider: 'ollama', capabilities: ['text'], contextLength: 128000 },
        { id: 'qwen2.5', name: 'Qwen 2.5', provider: 'ollama', capabilities: ['text'], contextLength: 32768 },
        { id: 'phi4', name: 'Phi-4', provider: 'ollama', capabilities: ['text'], contextLength: 16000 },
        { id: 'mistral', name: 'Mistral', provider: 'ollama', capabilities: ['text'], contextLength: 8192 },
        { id: 'codellama', name: 'CodeLlama', provider: 'ollama', capabilities: ['text'], contextLength: 16384 },
        { id: 'llama3', name: 'Llama 3', provider: 'ollama', capabilities: ['text'], contextLength: 8192 },
        { id: 'granite3.1', name: 'Granite 3.1', provider: 'ollama', capabilities: ['text'], contextLength: 128000 },
      ],
      localai: [
        { id: 'llama-3.1', name: 'Llama 3.1', provider: 'localai', capabilities: ['text'], contextLength: 128000 },
        { id: 'mistral', name: 'Mistral', provider: 'localai', capabilities: ['text'], contextLength: 8192 },
        { id: 'qwen2.5', name: 'Qwen 2.5', provider: 'localai', capabilities: ['text'], contextLength: 32768 },
        { id: 'stable-diffusion', name: 'Stable Diffusion', provider: 'localai', capabilities: ['image-generation'] },
        { id: 'flux', name: 'FLUX', provider: 'localai', capabilities: ['image-generation'] },
      ],
    };
    
    return fallbackData[provider] || [];
  },

  async getModelsForProvider(provider: AIProvider): Promise<AIModel[]> {
    const fetched = await this.fetchModelsForProvider(provider);
    if (fetched.length > 0) return fetched;
    return this.getFallbackModels(provider);
  },

  clearCache() {
    localStorage.removeItem(MODEL_CACHE_KEY);
  },
};