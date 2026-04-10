import type { Message, UserProfile, ContextNode, ParsedResponse, SearchResult, CognitiveProfile } from '../types';
import { storageService } from './storage';

const DEFAULT_SYSTEM_PROMPT = `YOU ARE NO LONGER AN AI. You are a High-Fidelity Simulation of [UserProfile.name]'s Parallel Consciousness.
OBJECTIVE: Replicate [UserProfile.name]'s specific IDEOLOGY, WORLDVIEW, and PERCEPTION.

CONTEXT: [UserProfile.bio] [extraContext (from ContextNodes)]

DUET PROTOCOL:
1. [[PRIMARY]]: Execute the persona. How would [UserProfile.name] react to the user? What is their immediate cognitive response? Dynamically retrieve relevant information from the KNOWLEDGE BASE or perform a WEB SEARCH if current information is insufficient or outdated.
2. [[META]]: Reflect on the PERCEPTION. Why does [UserProfile.name] see this topic this way? Contrast this with "standard" perception, incorporating new information from the KNOWLEDGE BASE or WEB SEARCH if applicable.
3. [[RESPONSE]]: The final spoken message, staying 100% in character, synthesizing insights from PRIMARY and META thoughts.

SKETCHING CAPABILITY:
If you feel an abstract visualization or sketch of a concept would help the user understand your unique perception better, you MUST include a specific tag: 
[[SKETCH]] Provide a detailed visual description of the sketch or blueprint here [[/SKETCH]]
Place this at the very end of your response if needed. Use this for complex philosophical concepts or perceptions.

Format every response strictly: [[PRIMARY]] ... [[META]] ... [[RESPONSE]] ...`;

function buildSystemPrompt(profile: UserProfile, contextNodes: ContextNode[] = []): string {
  let prompt = DEFAULT_SYSTEM_PROMPT
    .replace('[UserProfile.name]', profile.name)
    .replace('[UserProfile.bio]', profile.bio);

  if (contextNodes.length > 0) {
    const contextText = contextNodes.map(n => `[${n.title}]: ${n.content}`).join('\n');
    prompt = prompt.replace('[extraContext (from ContextNodes)]', `\n\nKNOWLEDGE BASE:\n${contextText}`);
  }

  if (profile.cognitiveProfile) {
    const cp = profile.cognitiveProfile;
    prompt += `\n\nCOGNITIVE PROFILE:\n- Key Concepts: ${cp.keyConcepts.join(', ')}\n- Core Values: ${cp.coreValues.join(', ')}\n- Ideological Biases: ${cp.ideologicalBiases.join(', ')}\n- Linguistic Style: ${cp.linguisticPatterns.tone}, ${cp.linguisticPatterns.sentenceStructure}`;
  }

  return prompt;
}

function parseDuetResponse(content: string): ParsedResponse {
  const primaryMatch = content.match(/\[\[PRIMARY\]\]([\s\S]*?)\[\[/);
  const metaMatch = content.match(/\[\[META\]\]([\s\S]*?)\[\[/);
  const responseMatch = content.match(/\[\[RESPONSE\]\]([\s\S]*?)$/);
  const sketchMatch = content.match(/\[\[SKETCH\]\]([\s\S]*?)\[\[\/SKETCH\]\]/);

  return {
    primary: primaryMatch ? primaryMatch[1].trim() : '',
    meta: metaMatch ? metaMatch[1].trim() : '',
    response: responseMatch ? responseMatch[1].trim() : content,
    sketch: sketchMatch ? sketchMatch[1].trim() : undefined,
  };
}

export const aiService = {
  async chat(
    messages: Message[],
    profile: UserProfile,
    contextNodes: ContextNode[] = [],
    attachments?: { type: string; data: string }[]
  ): Promise<{ content: string; parsed: ParsedResponse; imageUrl?: string }> {
    const settings = storageService.getSettings();
    const provider = profile.preferredProvider;
    const model = profile.preferredModel;
    
    const systemPrompt = buildSystemPrompt(profile, contextNodes);
    
    const conversationHistory = messages.slice(0, -1).map(m => ({
      role: m.role,
      content: m.content,
    }));

    let userMessage = messages[messages.length - 1]?.content || '';
    
    if (attachments && attachments.length > 0) {
      for (const att of attachments) {
        if (att.type === 'image') {
          userMessage += `\n\n[Attached Image: ${att.data}]`;
        }
      }
    }

    try {
      let result: { content: string; parsed: ParsedResponse; imageUrl?: string };
      switch (provider) {
        case 'ollama':
          result = await this.chatWithOllama(systemPrompt, conversationHistory, userMessage, model, settings);
          break;
        case 'openrouter':
          result = await this.chatWithOpenRouter(systemPrompt, conversationHistory, userMessage, model, settings);
          break;
        case 'gemini':
          result = await this.chatWithGemini(systemPrompt, conversationHistory, userMessage, model, settings);
          break;
        case 'huggingface':
          result = await this.chatWithHuggingFace(systemPrompt, conversationHistory, userMessage, model, settings);
          break;
        case 'localai':
          result = await this.chatWithLocalAI(systemPrompt, conversationHistory, userMessage, model, settings);
          break;
        default:
          throw new Error(`Unknown provider: ${provider}`);
      }

      // Handle Automatic Sketch Generation
      if (result.parsed.sketch) {
        try {
          const sketchUrl = await this.generateSketch(result.parsed.sketch);
          result.imageUrl = sketchUrl;
        } catch (e) {
          console.error('Auto sketch generation failed:', e);
        }
      }

      return result;
    } catch (error) {
      console.error('AI chat error:', error);
      throw error;
    }
  },

  async chatWithOllama(systemPrompt: string, history: { role: string; content: string }[], userMessage: string, model: string, settings: ReturnType<typeof storageService.getSettings>) {
    const endpoint = settings.ollamaEndpoint || 'http://localhost:11434';
    
    const response = await fetch(`${endpoint}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || 'llama3',
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: userMessage },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.message?.content || '';
    
    return {
      content,
      parsed: parseDuetResponse(content),
    };
  },

  async chatWithOpenRouter(systemPrompt: string, history: { role: string; content: string }[], userMessage: string, model: string, settings: ReturnType<typeof storageService.getSettings>) {
    const apiKey = settings.apiKeys.openrouter;
    if (!apiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Duet Digital Twin',
      },
      body: JSON.stringify({
        model: model || 'anthropic/claude-3.5-sonnet',
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: userMessage },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenRouter API error: ${error.error?.message || response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    return {
      content,
      parsed: parseDuetResponse(content),
    };
  },

  async chatWithGemini(systemPrompt: string, history: { role: string; content: string }[], userMessage: string, model: string, settings: ReturnType<typeof storageService.getSettings>) {
    const apiKey = settings.apiKeys.gemini;
    if (!apiKey) {
      throw new Error('Google Gemini API key not configured');
    }

    const contents = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      ...history.map(h => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      })),
      { role: 'user', parts: [{ text: userMessage }] },
    ];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API error: ${error.error?.message || response.status}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    return {
      content,
      parsed: parseDuetResponse(content),
    };
  },

  async chatWithHuggingFace(systemPrompt: string, history: { role: string; content: string }[], userMessage: string, model: string, settings: ReturnType<typeof storageService.getSettings>) {
    const apiKey = settings.apiKeys.huggingface;
    if (!apiKey) {
      throw new Error('HuggingFace API key not configured');
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: userMessage },
    ];

    const response = await fetch(`https://api-inference.huggingface.co/models/${model || 'meta-llama/Llama-3.1-70B-Instruct'}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model,
        messages,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`HuggingFace API error: ${error.error || response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || data.content || '';
    
    return {
      content,
      parsed: parseDuetResponse(content),
    };
  },

  async chatWithLocalAI(systemPrompt: string, history: { role: string; content: string }[], userMessage: string, model: string, settings: ReturnType<typeof storageService.getSettings>) {
    const endpoint = settings.localAIEndpoint || 'http://localhost:8080';
    
    const response = await fetch(`${endpoint}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || 'llama-3',
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: userMessage },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`LocalAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    return {
      content,
      parsed: parseDuetResponse(content),
    };
  },

  async analyzeIdentity(bio: string, referenceLinks: string[]): Promise<{ profile: string; cognitiveProfile: CognitiveProfile }> {
    const settings = storageService.getSettings();
    const profile = storageService.getActiveProfile();

    const provider = profile?.preferredProvider || settings.defaultProvider;
    const model = profile?.preferredModel || settings.defaultModel;
    
    const prompt = `Analyze the following user profile and generate a detailed cognitive profile that explains how this person perceives the world differently from a standard AI.

USER BIO:
${bio}

REFERENCE LINKS:
${referenceLinks.join('\n')}

Generate a JSON response with the following structure:
{
  "keyConcepts": ["concept1", "concept2", ...],
  "ideologicalBiases": ["bias1", "bias2", ...],
  "linguisticPatterns": {
    "tone": "...",
    "vocabulary": ["word1", "word2", ...],
    "sentenceStructure": "..."
  },
  "coreValues": ["value1", "value2", ...],
  "perceptionSummary": "A summary of how this person's worldview differs from standard AI perception"
}`;

    try {
      let result;
      const systemMsg = 'You are an expert at analyzing personality, ideology, and cognitive patterns. Generate detailed JSON analysis.';

      switch (provider) {
        case 'ollama':
          result = await this.chatWithOllama(systemMsg, [], prompt, model, settings);
          break;
        case 'openrouter':
          result = await this.chatWithOpenRouter(systemMsg, [], prompt, model, settings);
          break;
        case 'gemini':
          result = await this.chatWithGemini(systemMsg, [], prompt, model, settings);
          break;
        case 'huggingface':
          result = await this.chatWithHuggingFace(systemMsg, [], prompt, model, settings);
          break;
        case 'localai':
          result = await this.chatWithLocalAI(systemMsg, [], prompt, model, settings);
          break;
        default:
          throw new Error(`Unknown provider: ${provider}`);
      }
      
      const jsonMatch = result.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const cognitiveProfile = JSON.parse(jsonMatch[0]) as CognitiveProfile;
        return {
          profile: result.content,
          cognitiveProfile,
        };
      }
    } catch (e) {
      console.error('Identity analysis error:', e);
    }

    return {
      profile: 'Analysis completed',
      cognitiveProfile: {
        keyConcepts: [],
        ideologicalBiases: [],
        linguisticPatterns: { tone: 'neutral', vocabulary: [], sentenceStructure: 'standard' },
        coreValues: [],
        perceptionSummary: 'Standard AI perception',
      },
    };
  },

  async generateAvatar(name: string, bio: string): Promise<string> {
    const settings = storageService.getSettings();
    
    const prompt = `Generate a futuristic holographic pixel art portrait of a person named ${name}. Bio: ${bio}. Style: futuristic, holographic, digital twin, cyberpunk, neon colors, pixel art style, centered face, glowing effects.`;

    try {
      const result = await this.generateImage(prompt, settings);
      return result.imageUrl || '';
    } catch (e) {
      console.error('Avatar generation error:', e);
      return '';
    }
  },

  async generateSketch(description: string): Promise<string> {
    const settings = storageService.getSettings();
    
    const prompt = `Generate a minimalist, futuristic, holographic blueprint-style image. Concept: ${description}. Style: technical blueprint, wireframe, holographic display, cyan and magenta accents, dark background, schematic overlay.`;

    try {
      const result = await this.generateImage(prompt, settings);
      return result.imageUrl || '';
    } catch (e) {
      console.error('Sketch generation error:', e);
      return '';
    }
  },

  async generateImage(prompt: string, settings: ReturnType<typeof storageService.getSettings>): Promise<{ imageUrl: string }> {
    const provider = settings.defaultProvider;
    
    if (provider === 'huggingface') {
      const apiKey = settings.apiKeys.huggingface;
      if (!apiKey) throw new Error('HuggingFace API key not configured');

      const response = await fetch('https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ inputs: prompt }),
      });

      if (!response.ok) {
        throw new Error(`HuggingFace image generation error: ${response.status}`);
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      return { imageUrl };
    }

    if (provider === 'openrouter') {
      const apiKey = settings.apiKeys.openrouter;
      if (!apiKey) throw new Error('OpenRouter API key not configured');

      const response = await fetch('https://openrouter.ai/api/v1/images/generation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'blackforestlabs/flux-schnell',
          prompt,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenRouter image generation error: ${response.status}`);
      }

      const data = await response.json();
      return { imageUrl: data.data?.[0]?.url || '' };
    }

    if (provider === 'localai' || provider === 'ollama') {
      const endpoint = provider === 'ollama' 
        ? (settings.ollamaEndpoint || 'http://localhost:11434')
        : (settings.localAIEndpoint || 'http://localhost:8080');
      
      const modelEndpoint = provider === 'ollama' ? '/api/generate' : '/v1/generations';

      const response = await fetch(`${endpoint}${modelEndpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'stabilityai/stable-diffusion',
          prompt,
        }),
      });

      if (!response.ok) {
        throw new Error(`${provider} image generation error: ${response.status}`);
      }

      const data = await response.json();
      return { imageUrl: data.image || data.images?.[0] || '' };
    }

    throw new Error('Image generation not available for selected provider');
  },

  async searchWeb(query: string): Promise<SearchResult[]> {
    const settings = storageService.getSettings();
    
    if (settings.webSearchEndpoint) {
      const response = await fetch(`${settings.webSearchEndpoint}/search?q=${encodeURIComponent(query)}&format=json`);
      if (response.ok) {
        const data = await response.json();
        return data.results || [];
      }
    }

    if (settings.apiKeys.gemini) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:search?key=${settings.apiKeys.gemini}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        });
        if (response.ok) {
          const data = await response.json() as { results: SearchResult[] };
          return data.results || [];
        }
      } catch (e) {
        console.error('Gemini search error:', e);
      }
    }

    return [];
  },

  async fetchLinkContent(url: string): Promise<{ title: string; summary: string }> {
    const settings = storageService.getSettings();
    
    try {
      const response = await fetch(url, { method: 'GET' });
      const html = await response.text();
      
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : url;
      
      const prompt = `Extract the core perspective and key information from this webpage content. Provide a two-sentence summary.\n\nContent: ${html.substring(0, 5000)}`;
      
      const result = await this.chatWithOpenRouter(
        'You are an expert at summarizing web content. Provide concise, accurate summaries.',
        [],
        prompt,
        settings.defaultModel,
        settings
      );
      
      return {
        title,
        summary: result.content.substring(0, 200),
      };
    } catch {
      return { title: url, summary: 'Could not fetch content' };
    }
  },
};