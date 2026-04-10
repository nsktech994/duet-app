import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { UserProfile, Chat, Message, Settings, AIProvider, AIModel } from '../types';
import { storageService } from '../services/storage';
import { aiService } from '../services/ai';
import { modelService } from '../services/models';

interface AppState {
  profile: UserProfile | null;
  chats: Chat[];
  activeChat: Chat | null;
  settings: Settings;
  availableModels: Record<AIProvider, AIModel[]>;
  isLoading: boolean;
  error: string | null;
}

interface AppContextType extends AppState {
  createProfile: (data: { name: string; bio: string; referenceLinks: string[]; provider: AIProvider; model: string }) => Promise<void>;
  updateProfile: (profile: UserProfile) => void;
  setActiveChat: (chatId: string | null) => void;
  sendMessage: (content: string, attachments?: { type: string; data: string }[]) => Promise<void>;
  createNewChat: () => void;
  deleteChat: (chatId: string) => void;
  updateSettings: (settings: Settings) => void;
  analyzeAndCreateProfile: (name: string, bio: string, referenceLinks: string[], provider: AIProvider, model: string) => Promise<void>;
  generateAvatar: () => Promise<void>;
  fetchModels: (provider: AIProvider) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    profile: null,
    chats: [],
    activeChat: null,
    settings: storageService.getSettings(),
    availableModels: {} as Record<AIProvider, AIModel[]>,
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    const profile = storageService.getActiveProfile();
    const chats = storageService.getChats();
    setState(s => ({ ...s, profile, chats }));
  }, []);

  const fetchModels = async (provider: AIProvider) => {
    const models = await modelService.getModelsForProvider(provider);
    setState(s => ({
      ...s,
      availableModels: { ...s.availableModels, [provider]: models },
    }));
  };

  const createProfile = async (data: { name: string; bio: string; referenceLinks: string[]; provider: AIProvider; model: string }) => {
    setState(s => ({ ...s, isLoading: true }));
    try {
      const profile = storageService.createProfile({
        name: data.name,
        bio: data.bio,
        referenceLinks: data.referenceLinks,
        preferredProvider: data.provider,
        preferredModel: data.model,
      });
      setState(s => ({ ...s, profile, isLoading: false }));
    } catch (e) {
      setState(s => ({ ...s, error: String(e), isLoading: false }));
    }
  };

  const analyzeAndCreateProfile = async (name: string, bio: string, referenceLinks: string[], provider: AIProvider, model: string) => {
    setState(s => ({ ...s, isLoading: true, error: null }));
    try {
      const profile = storageService.createProfile({
        name,
        bio,
        referenceLinks,
        preferredProvider: provider,
        preferredModel: model,
      });

      const { cognitiveProfile } = await aiService.analyzeIdentity(bio, referenceLinks);
      storageService.updateProfileCognitiveProfile(profile.id, cognitiveProfile);
      
      const updatedProfile = storageService.getProfile(profile.id);
      if (updatedProfile) {
        setState(s => ({ ...s, profile: updatedProfile, isLoading: false }));
      }
    } catch (e) {
      setState(s => ({ ...s, error: String(e), isLoading: false }));
    }
  };

  const generateAvatar = async () => {
    if (!state.profile) return;
    setState(s => ({ ...s, isLoading: true }));
    try {
      const avatarUrl = await aiService.generateAvatar(state.profile.name, state.profile.bio);
      storageService.updateProfileAvatar(state.profile.id, avatarUrl);
      const updatedProfile = storageService.getProfile(state.profile.id);
      setState(s => ({ ...s, profile: updatedProfile, isLoading: false }));
    } catch (e) {
      setState(s => ({ ...s, error: String(e), isLoading: false }));
    }
  };

  const updateProfile = (profile: UserProfile) => {
    storageService.saveProfile(profile);
    setState(s => ({ ...s, profile }));
  };

  const setActiveChat = (chatId: string | null) => {
    if (!chatId) {
      setState(s => ({ ...s, activeChat: null }));
      return;
    }
    const chat = storageService.getChat(chatId);
    setState(s => ({ ...s, activeChat: chat }));
  };

  const createNewChat = () => {
    if (!state.profile) return;
    const chat = storageService.createChat(state.profile.id);
    setState(s => ({ ...s, chats: [...s.chats, chat], activeChat: chat }));
  };

  const deleteChat = (chatId: string) => {
    storageService.deleteChat(chatId);
    setState(s => ({
      ...s,
      chats: s.chats.filter(c => c.id !== chatId),
      activeChat: s.activeChat?.id === chatId ? null : s.activeChat,
    }));
  };

  const sendMessage = async (content: string, attachments?: { type: string; data: string }[]) => {
    if (!state.profile || !state.activeChat) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      attachments: attachments?.map((a, i) => ({
        id: `att-${i}`,
        type: a.type as 'image' | 'document',
        name: a.type,
        url: a.data,
      })),
    };

    const updatedChat = storageService.getChat(state.activeChat.id);
    if (!updatedChat) return;
    
    updatedChat.messages.push(userMessage);
    storageService.saveChat(updatedChat);
    
    setState(s => ({
      ...s,
      activeChat: updatedChat,
      chats: s.chats.map(c => c.id === updatedChat.id ? updatedChat : c),
    }));

    setState(s => ({ ...s, isLoading: true }));
    
    try {
      const result = await aiService.chat(
        updatedChat.messages,
        state.profile,
        updatedChat.contextNodes,
        attachments
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.content,
        timestamp: new Date().toISOString(),
        parsedResponse: result.parsed,
        imageUrl: result.imageUrl,
      };

      const finalChat = storageService.getChat(state.activeChat.id);
      if (finalChat) {
        finalChat.messages.push(assistantMessage);
        storageService.saveChat(finalChat);
        setState(s => ({
          ...s,
          activeChat: finalChat,
          chats: s.chats.map(c => c.id === finalChat.id ? finalChat : c),
          isLoading: false,
        }));
      }
    } catch (e) {
      setState(s => ({ ...s, error: String(e), isLoading: false }));
    }
  };

  const updateSettings = (settings: Settings) => {
    storageService.saveSettings(settings);
    setState(s => ({ ...s, settings }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        createProfile,
        updateProfile,
        setActiveChat,
        sendMessage,
        createNewChat,
        deleteChat,
        updateSettings,
        analyzeAndCreateProfile,
        generateAvatar,
        fetchModels,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}