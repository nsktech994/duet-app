import { useState, useEffect, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input, Textarea, Select } from '../ui';
import { useApp } from '../../stores/AppContext';
import { modelService } from '../../services/models';
import type { AIProvider, AIModel } from '../../types';

export function SettingsPage() {
  const navigate = useNavigate();
  const { profile, settings, updateSettings, updateProfile } = useApp();
  
  const [apiKeys, setApiKeys] = useState({
    openrouter: settings.apiKeys.openrouter || '',
    gemini: settings.apiKeys.gemini || '',
    huggingface: settings.apiKeys.huggingface || '',
    localai: settings.apiKeys.localai || '',
  });
  
  const [endpoints, setEndpoints] = useState({
    localAI: settings.localAIEndpoint || 'http://localhost:8080',
    ollama: settings.ollamaEndpoint || 'http://localhost:11434',
    webSearch: settings.webSearchEndpoint || '',
  });

  const [profileForm, setProfileForm] = useState({
    name: profile?.name || '',
    bio: profile?.bio || '',
    referenceLinks: profile?.referenceLinks.join('\n') || '',
    provider: profile?.preferredProvider || 'openrouter' as AIProvider,
    model: profile?.preferredModel || '',
  });

  const [models, setModels] = useState<AIModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    loadModels(profileForm.provider as AIProvider);
  }, [profileForm.provider]);

  const loadModels = async (provider: AIProvider) => {
    setLoadingModels(true);
    const fetchedModels = await modelService.getModelsForProvider(provider);
    setModels(fetchedModels);
    if (fetchedModels.length > 0 && !profileForm.model) {
      const currentModel = fetchedModels.find(m => m.id === profile?.preferredModel);
      if (currentModel) {
        setProfileForm(prev => ({ ...prev, model: currentModel.id }));
      } else {
        setProfileForm(prev => ({ ...prev, model: fetchedModels[0].id }));
      }
    }
    setLoadingModels(false);
  };

  const handleSaveApiKeys = () => {
    updateSettings({
      ...settings,
      apiKeys: {
        openrouter: apiKeys.openrouter || undefined,
        gemini: apiKeys.gemini || undefined,
        huggingface: apiKeys.huggingface || undefined,
        localai: apiKeys.localai || undefined,
      },
      localAIEndpoint: endpoints.localAI || undefined,
      ollamaEndpoint: endpoints.ollama || undefined,
      webSearchEndpoint: endpoints.webSearch || undefined,
    });
    modelService.clearCache();
    alert('API settings saved! Model cache cleared.');
  };

  const handleSaveProfile = () => {
    if (!profile) return;
    updateProfile({
      ...profile,
      name: profileForm.name,
      bio: profileForm.bio,
      referenceLinks: profileForm.referenceLinks.split('\n').filter(l => l.trim()),
      preferredProvider: profileForm.provider as AIProvider,
      preferredModel: profileForm.model,
    });
    alert('Profile saved!');
  };

  const handleRefreshModels = async () => {
    modelService.clearCache();
    await loadModels(profileForm.provider as AIProvider);
    alert('Models refreshed!');
  };

  const providerOptions = [
    { value: 'localai', label: 'LocalAI' },
    { value: 'ollama', label: 'Ollama' },
    { value: 'openrouter', label: 'OpenRouter' },
    { value: 'gemini', label: 'Google Gemini' },
    { value: 'huggingface', label: 'Hugging Face' },
  ];

  return (
    <div className="min-h-screen bg-bg-primary p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/simulation')}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Button>
          <h1 className="text-2xl font-heading text-accent-primary">Settings</h1>
        </div>

        {/* API Keys Section */}
        <Card>
          <h2 className="text-xl font-heading text-text-primary mb-4">API Keys</h2>
          <p className="text-text-secondary text-sm mb-6">
            Configure your API keys for cloud-based AI providers. Local providers (LocalAI, Ollama) don't require API keys but need running services.
          </p>
          
          <div className="space-y-4">
            <Input
              label="OpenRouter API Key"
              type="password"
              placeholder="sk-or-..."
              value={apiKeys.openrouter}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, openrouter: e.target.value }))}
            />
            <Input
              label="Google Gemini API Key"
              type="password"
              placeholder="AIza..."
              value={apiKeys.gemini}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, gemini: e.target.value }))}
            />
            <Input
              label="Hugging Face API Token"
              type="password"
              placeholder="hf_..."
              value={apiKeys.huggingface}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, huggingface: e.target.value }))}
            />
            <Input
              label="LocalAI API Key (optional)"
              type="password"
              placeholder="..."
              value={apiKeys.localai}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, localai: e.target.value }))}
            />
          </div>

          <h3 className="text-lg font-semibold text-text-primary mt-6 mb-4">Endpoints</h3>
          <div className="space-y-4">
            <Input
              label="LocalAI Endpoint"
              placeholder="http://localhost:8080"
              value={endpoints.localAI}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEndpoints(prev => ({ ...prev, localAI: e.target.value }))}
            />
            <Input
              label="Ollama Endpoint"
              placeholder="http://localhost:11434"
              value={endpoints.ollama}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEndpoints(prev => ({ ...prev, ollama: e.target.value }))}
            />
            <Input
              label="Web Search Endpoint (optional)"
              placeholder="http://localhost:8080"
              value={endpoints.webSearch}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEndpoints(prev => ({ ...prev, webSearch: e.target.value }))}
            />
          </div>

          <Button onClick={handleSaveApiKeys} className="w-full mt-6">
            Save API Settings
          </Button>
        </Card>

        {/* Profile Section */}
        {profile && (
          <Card>
            <h2 className="text-xl font-heading text-text-primary mb-4">Profile</h2>
            
            <div className="space-y-4">
              <Input
                label="Name"
                value={profileForm.name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
              />
              <Textarea
                label="Bio"
                rows={4}
                value={profileForm.bio}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
              />
              <Textarea
                label="Reference Links"
                rows={3}
                placeholder="One URL per line"
                value={profileForm.referenceLinks}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setProfileForm(prev => ({ ...prev, referenceLinks: e.target.value }))}
              />
              
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <Select
                    label="AI Provider"
                    options={providerOptions}
                    value={profileForm.provider}
                    onChange={(e: ChangeEvent<HTMLSelectElement>) => setProfileForm(prev => ({ ...prev, provider: e.target.value as AIProvider, model: '' }))}
                  />
                </div>
                <Button variant="secondary" onClick={handleRefreshModels} className="mb-0.5">
                  Refresh
                </Button>
              </div>
              
              {loadingModels ? (
                <div className="flex items-center gap-2 py-4">
                  <div className="animate-spin w-4 h-4 border-2 border-accent-primary border-t-transparent rounded-full" />
                  <span className="text-text-secondary">Loading models...</span>
                </div>
              ) : models.length > 0 ? (
                <Select
                  label="Model"
                  options={models.map(m => ({ value: m.id, label: m.name }))}
                  value={profileForm.model}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) => setProfileForm(prev => ({ ...prev, model: e.target.value }))}
                />
              ) : (
                <p className="text-text-secondary text-sm py-2">No models available. Check API keys or run local services.</p>
              )}
            </div>

            <Button onClick={handleSaveProfile} className="w-full mt-6">
              Save Profile
            </Button>
          </Card>
        )}

        {/* Cognitive Profile */}
        {profile?.cognitiveProfile && (
          <Card>
            <h2 className="text-xl font-heading text-text-primary mb-4">Cognitive Profile</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm text-text-secondary mb-2">Key Concepts</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.cognitiveProfile.keyConcepts.map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-accent-primary/20 text-accent-primary text-sm">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-sm text-text-secondary mb-2">Core Values</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.cognitiveProfile.coreValues.map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-accent-secondary/20 text-accent-secondary text-sm">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-sm text-text-secondary mb-2">Ideological Biases</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.cognitiveProfile.ideologicalBiases.map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-accent-tertiary/20 text-accent-tertiary text-sm">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-sm text-text-secondary mb-2">Perception Summary</h3>
                <p className="text-text-primary">{profile.cognitiveProfile.perceptionSummary}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}