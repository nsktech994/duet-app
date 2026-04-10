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

  const [testingConnection, setTestingConnection] = useState<string | null>(null);

  const handleTestConnection = async (provider: string) => {
    setTestingConnection(provider);
    try {
      let success = false;
      if (provider === 'ollama') {
        const models = await modelService.fetchOllamaModels();
        success = models.length > 0;
      } else if (provider === 'localai') {
        const models = await modelService.fetchLocalAIModels();
        success = models.length > 0;
      } else if (provider === 'openrouter') {
        const models = await modelService.fetchOpenRouterModels();
        success = models.length > 0;
      } else if (provider === 'gemini') {
        const models = await modelService.fetchGeminiModels();
        success = models.length > 0;
      } else if (provider === 'huggingface') {
        const models = await modelService.fetchHuggingFaceModels();
        success = models.length > 0;
      }

      if (success) {
        alert(`${provider} connection successful!`);
      } else {
        alert(`${provider} connection failed. Please check your settings.`);
      }
    } catch (e) {
      alert(`Error testing ${provider}: ${String(e)}`);
    } finally {
      setTestingConnection(null);
    }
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
    // Toast is handled by AppContext now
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
        <Card className="border-accent-primary/20 bg-bg-secondary/60 backdrop-blur-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-heading text-text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse"></span>
              API Integration
            </h2>
            <div className="text-[10px] font-mono text-text-secondary uppercase tracking-tighter">Status: Authenticated</div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="relative group">
                  <Input
                    label="OpenRouter API Key"
                    type="password"
                    placeholder="sk-or-..."
                    value={apiKeys.openrouter}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, openrouter: e.target.value }))}
                  />
                  <Button
                    variant="ghost" size="sm"
                    className="absolute bottom-1.5 right-1 text-[10px] h-7 px-2"
                    onClick={() => handleTestConnection('openrouter')}
                    isLoading={testingConnection === 'openrouter'}
                  >Test</Button>
                </div>
                <div className="relative group">
                  <Input
                    label="Google Gemini API Key"
                    type="password"
                    placeholder="AIza..."
                    value={apiKeys.gemini}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, gemini: e.target.value }))}
                  />
                  <Button
                    variant="ghost" size="sm"
                    className="absolute bottom-1.5 right-1 text-[10px] h-7 px-2"
                    onClick={() => handleTestConnection('gemini')}
                    isLoading={testingConnection === 'gemini'}
                  >Test</Button>
                </div>
              </div>
              <div className="space-y-4">
                <div className="relative group">
                  <Input
                    label="Hugging Face API Token"
                    type="password"
                    placeholder="hf_..."
                    value={apiKeys.huggingface}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, huggingface: e.target.value }))}
                  />
                  <Button
                    variant="ghost" size="sm"
                    className="absolute bottom-1.5 right-1 text-[10px] h-7 px-2"
                    onClick={() => handleTestConnection('huggingface')}
                    isLoading={testingConnection === 'huggingface'}
                  >Test</Button>
                </div>
                <div className="relative group">
                  <Input
                    label="LocalAI API Key"
                    type="password"
                    placeholder="optional"
                    value={apiKeys.localai}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setApiKeys(prev => ({ ...prev, localai: e.target.value }))}
                  />
                  <Button
                    variant="ghost" size="sm"
                    className="absolute bottom-1.5 right-1 text-[10px] h-7 px-2"
                    onClick={() => handleTestConnection('localai')}
                    isLoading={testingConnection === 'localai'}
                  >Test</Button>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-border/50">
              <h3 className="text-sm font-heading text-text-secondary uppercase tracking-widest mb-4">Network Endpoints</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <Input
                    label="LocalAI Endpoint"
                    placeholder="http://localhost:8080"
                    value={endpoints.localAI}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setEndpoints(prev => ({ ...prev, localAI: e.target.value }))}
                  />
                  <Button
                    variant="ghost" size="sm"
                    className="absolute bottom-1.5 right-1 text-[10px] h-7 px-2"
                    onClick={() => handleTestConnection('localai')}
                    isLoading={testingConnection === 'localai'}
                  >Ping</Button>
                </div>
                <div className="relative">
                  <Input
                    label="Ollama Endpoint"
                    placeholder="http://localhost:11434"
                    value={endpoints.ollama}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setEndpoints(prev => ({ ...prev, ollama: e.target.value }))}
                  />
                  <Button
                    variant="ghost" size="sm"
                    className="absolute bottom-1.5 right-1 text-[10px] h-7 px-2"
                    onClick={() => handleTestConnection('ollama')}
                    isLoading={testingConnection === 'ollama'}
                  >Ping</Button>
                </div>
              </div>
              <div className="mt-4">
                <Input
                  label="Web Search Endpoint (SearXNG / DDG)"
                  placeholder="http://localhost:8080"
                  value={endpoints.webSearch}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEndpoints(prev => ({ ...prev, webSearch: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <Button onClick={handleSaveApiKeys} className="w-full mt-8 bg-accent-primary/10 border border-accent-primary/30 hover:bg-accent-primary/20 text-accent-primary">
            Sync Integration Settings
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