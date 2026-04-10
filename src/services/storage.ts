import { v4 as uuidv4 } from 'uuid';
import type { UserProfile, Chat, Settings, ContextNode, Message, CognitiveProfile, AIProvider } from '../types';

const STORAGE_KEYS = {
  PROFILES: 'duet_profiles',
  CHATS: 'duet_chats',
  SETTINGS: 'duet_settings',
  ACTIVE_PROFILE: 'duet_active_profile',
};

function getItem<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

export const storageService = {
  getProfiles(): UserProfile[] {
    return getItem<UserProfile[]>(STORAGE_KEYS.PROFILES) || [];
  },

  saveProfile(profile: UserProfile): void {
    const profiles = this.getProfiles();
    const existingIndex = profiles.findIndex(p => p.id === profile.id);
    if (existingIndex >= 0) {
      profiles[existingIndex] = profile;
    } else {
      profiles.push(profile);
    }
    setItem(STORAGE_KEYS.PROFILES, profiles);
  },

  getProfile(id: string): UserProfile | null {
    const profiles = this.getProfiles();
    return profiles.find(p => p.id === id) || null;
  },

  deleteProfile(id: string): void {
    const profiles = this.getProfiles().filter(p => p.id !== id);
    setItem(STORAGE_KEYS.PROFILES, profiles);
  },

  createProfile(data: { name: string; bio: string; referenceLinks: string[]; preferredProvider: AIProvider; preferredModel: string }): UserProfile {
    const profile: UserProfile = {
      id: uuidv4(),
      name: data.name,
      bio: data.bio,
      referenceLinks: data.referenceLinks,
      preferredProvider: data.preferredProvider,
      preferredModel: data.preferredModel,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.saveProfile(profile);
    setItem(STORAGE_KEYS.ACTIVE_PROFILE, profile.id);
    return profile;
  },

  updateProfileCognitiveProfile(profileId: string, cognitiveProfile: CognitiveProfile): void {
    const profile = this.getProfile(profileId);
    if (profile) {
      profile.cognitiveProfile = cognitiveProfile;
      profile.updatedAt = new Date().toISOString();
      this.saveProfile(profile);
    }
  },

  updateProfileAvatar(profileId: string, avatarUrl: string): void {
    const profile = this.getProfile(profileId);
    if (profile) {
      profile.avatarUrl = avatarUrl;
      profile.updatedAt = new Date().toISOString();
      this.saveProfile(profile);
    }
  },

  getActiveProfile(): UserProfile | null {
    const activeId = getItem<string>(STORAGE_KEYS.ACTIVE_PROFILE);
    if (!activeId) return null;
    return this.getProfile(activeId);
  },

  setActiveProfile(profileId: string): void {
    setItem(STORAGE_KEYS.ACTIVE_PROFILE, profileId);
  },

  getChats(): Chat[] {
    return getItem<Chat[]>(STORAGE_KEYS.CHATS) || [];
  },

  saveChat(chat: Chat): void {
    const chats = this.getChats();
    const existingIndex = chats.findIndex(c => c.id === chat.id);
    if (existingIndex >= 0) {
      chats[existingIndex] = chat;
    } else {
      chats.push(chat);
    }
    setItem(STORAGE_KEYS.CHATS, chats);
  },

  getChat(id: string): Chat | null {
    return this.getChats().find(c => c.id === id) || null;
  },

  deleteChat(id: string): void {
    const chats = this.getChats().filter(c => c.id !== id);
    setItem(STORAGE_KEYS.CHATS, chats);
  },

  createChat(userId: string, title: string = 'New Conversation'): Chat {
    const chat: Chat = {
      id: uuidv4(),
      userId,
      title,
      messages: [],
      contextNodes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.saveChat(chat);
    return chat;
  },

  addMessageToChat(chatId: string, message: Message): void {
    const chat = this.getChat(chatId);
    if (chat) {
      chat.messages.push(message);
      chat.updatedAt = new Date().toISOString();
      this.saveChat(chat);
    }
  },

  addContextNode(chatId: string, node: ContextNode): void {
    const chat = this.getChat(chatId);
    if (chat) {
      chat.contextNodes.push(node);
      chat.updatedAt = new Date().toISOString();
      this.saveChat(chat);
    }
  },

  getSettings(): Settings {
    return getItem<Settings>(STORAGE_KEYS.SETTINGS) || {
      apiKeys: {},
      defaultProvider: 'openrouter',
      defaultModel: 'anthropic/claude-3.5-sonnet',
    };
  },

  saveSettings(settings: Settings): void {
    setItem(STORAGE_KEYS.SETTINGS, settings);
  },

  updateApiKey(provider: string, key: string): void {
    const settings = this.getSettings();
    (settings.apiKeys as Record<string, string>)[provider] = key;
    this.saveSettings(settings);
  },
};