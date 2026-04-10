import { useState, useEffect, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input, Textarea } from '../ui';
import { useApp } from '../../stores/AppContext';
import { modelService } from '../../services/models';
import type { AIProvider, AIModel } from '../../types';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { analyzeAndCreateProfile, generateAvatar, isLoading } = useApp();
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    referenceLinks: '',
    provider: 'openrouter' as AIProvider,
    model: '',
  });
  const [models, setModels] = useState<AIModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadModels(formData.provider);
  }, [formData.provider]);

  const loadModels = async (provider: AIProvider) => {
    setLoadingModels(true);
    const fetchedModels = await modelService.getModelsForProvider(provider);
    setModels(fetchedModels);
    if (fetchedModels.length > 0 && !formData.model) {
      setFormData(prev => ({ ...prev, model: fetchedModels[0].id }));
    }
    setLoadingModels(false);
  };

  const handleProviderChange = (provider: AIProvider) => {
    setFormData(prev => ({
      ...prev,
      provider,
      model: '',
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!formData.bio.trim()) {
      setError('Please write a short bio');
      return;
    }

    setError('');
    const links = formData.referenceLinks
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    await analyzeAndCreateProfile(
      formData.name,
      formData.bio,
      links,
      formData.provider,
      formData.model
    );

    await generateAvatar();
    navigate('/simulation');
  };

  const providerOptions = [
    { value: 'localai', label: 'LocalAI', desc: 'Local open-source models' },
    { value: 'ollama', label: 'Ollama', desc: 'Run models locally on your machine' },
    { value: 'openrouter', label: 'OpenRouter', desc: 'Access diverse models via API' },
    { value: 'gemini', label: 'Google Gemini', desc: 'Google\'s advanced multimodal AI' },
    { value: 'huggingface', label: 'Hugging Face', desc: 'Extensive model hub & inference API' },
  ];

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-heading text-accent-primary mb-2">DUET</h1>
          <p className="text-text-secondary">Digital Twin Technology</p>
        </div>

        <div className="flex justify-center gap-2 mb-8">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className={`w-3 h-3 rounded-full transition-all ${
                step >= s ? 'bg-accent-primary' : 'bg-bg-tertiary'
              }`}
            />
          ))}
        </div>

        <Card className="space-y-6">
          {step === 1 && (
            <>
              <h2 className="text-xl font-heading text-text-primary mb-4">Create Your Digital Twin</h2>
              <Input
                label="Your Name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
              <Textarea
                label="Your Bio"
                placeholder="Write a short bio describing yourself, your beliefs, interests, and how you see the world..."
                rows={6}
                value={formData.bio}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              />
              <Textarea
                label="Reference Links (optional)"
                placeholder="Enter one URL per line - articles, social profiles, websites that represent your worldview..."
                rows={3}
                value={formData.referenceLinks}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, referenceLinks: e.target.value }))}
              />
              <Button onClick={() => setStep(2)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-heading text-text-primary mb-4">Select AI Provider</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providerOptions.map(opt => (
                  <Card
                    key={opt.value}
                    glow={formData.provider === opt.value}
                    onClick={() => handleProviderChange(opt.value as AIProvider)}
                    className={formData.provider === opt.value ? 'border-accent-primary' : ''}
                  >
                    <h3 className="text-lg font-semibold text-text-primary">{opt.label}</h3>
                    <p className="text-sm text-text-secondary mt-1">{opt.desc}</p>
                  </Card>
                ))}
              </div>
              <Button onClick={() => setStep(3)} className="w-full mt-4">
                Continue
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-heading text-text-primary mb-4">Select Model</h2>
              {loadingModels ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-text-secondary">Loading available models...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
                  {models.map(model => (
                    <Card
                      key={model.id}
                      glow={formData.model === model.id}
                      onClick={() => setFormData(prev => ({ ...prev, model: model.id }))}
                      className={formData.model === model.id ? 'border-accent-primary' : ''}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-text-primary">{model.name}</h3>
                          <p className="text-sm text-text-secondary">
                            Context: {model.contextLength ? `${Math.round(model.contextLength / 1000)}K` : 'N/A'} tokens
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {model.capabilities.map(cap => (
                            <span
                              key={cap}
                              className="px-2 py-1 text-xs rounded bg-accent-tertiary/20 text-accent-primary"
                            >
                              {cap === 'text' ? 'Text' : cap === 'vision' ? 'Vision' : 'Image'}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              
              {models.length === 0 && !loadingModels && (
                <p className="text-center text-text-secondary py-4">
                  No models available. Configure API key in Settings.
                </p>
              )}
              
              <Button onClick={() => setStep(4)} className="w-full mt-4" disabled={!formData.model}>
                Continue
              </Button>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-heading text-text-primary mb-4">Review & Create</h2>
              <div className="space-y-4">
                <div className="p-4 bg-bg-tertiary rounded-lg">
                  <h3 className="text-sm text-text-secondary mb-1">Name</h3>
                  <p className="text-text-primary">{formData.name}</p>
                </div>
                <div className="p-4 bg-bg-tertiary rounded-lg">
                  <h3 className="text-sm text-text-secondary mb-1">Bio</h3>
                  <p className="text-text-primary text-sm">{formData.bio.substring(0, 200)}...</p>
                </div>
                <div className="p-4 bg-bg-tertiary rounded-lg">
                  <h3 className="text-sm text-text-secondary mb-1">Provider & Model</h3>
                  <p className="text-text-primary">
                    {providerOptions.find(p => p.value === formData.provider)?.label} - {models.find(m => m.id === formData.model)?.name || formData.model}
                  </p>
                </div>
              </div>
              
              {error && <p className="text-error text-sm mt-2">{error}</p>}
              
              <Button onClick={handleSubmit} isLoading={isLoading} className="w-full mt-4">
                Create Digital Twin
              </Button>
              <Button variant="ghost" onClick={() => setStep(1)} className="w-full mt-2">
                Back
              </Button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}