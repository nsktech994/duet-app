import { useState, useEffect, useCallback, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input, Textarea } from '../ui';
import { useApp } from '../../stores/AppContext';
import { modelService } from '../../services/models';
import type { AIProvider, AIModel } from '../../types';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { analyzeAndCreateProfile, generateAvatar, isLoading } = useApp();
  
  const [step, setStep] = useState(1);
  const [analysisStep, setAnalysisStep] = useState(0);
  const analysisMessages = [
    "Scanning user bio and reference links...",
    "Extracting key concepts and ideological patterns...",
    "Building cognitive perception matrix...",
    "Generating linguistic style profile...",
    "Synthesizing digital twin consciousness...",
    "Initializing DUET protocol..."
  ];

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isLoading && step === 4) {
      interval = setInterval(() => {
        setAnalysisStep(prev => (prev < analysisMessages.length - 1 ? prev + 1 : prev));
      }, 3000);
    }
    return () => clearInterval(interval!);
  }, [isLoading, step, analysisMessages.length]);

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

  const loadModels = useCallback(async (provider: AIProvider) => {
    setLoadingModels(true);
    const fetchedModels = await modelService.getModelsForProvider(provider);
    setModels(fetchedModels);
    if (fetchedModels.length > 0 && !formData.model) {
      setFormData(prev => ({ ...prev, model: fetchedModels[0].id }));
    }
    setLoadingModels(false);
  }, [formData.model]);

  useEffect(() => {
    let mounted = true;
    const fetch = async () => {
      await loadModels(formData.provider);
    };
    if (mounted) {
      void fetch();
    }
    return () => { mounted = false; };
  }, [formData.provider, loadModels]);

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
          <p className="text-text-secondary font-mono tracking-widest text-xs uppercase">Digital Twin Technology Application</p>
        </div>

        <div className="flex justify-center gap-3 mb-8">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className={`h-1 rounded-full transition-all duration-500 ${
                step === s ? 'w-8 bg-accent-primary' : step > s ? 'w-4 bg-accent-primary/40' : 'w-4 bg-bg-tertiary'
              }`}
            />
          ))}
        </div>

        <Card className="space-y-6 relative overflow-hidden border-accent-primary/20 shadow-2xl bg-bg-secondary/80 backdrop-blur-xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-primary via-accent-secondary to-accent-tertiary"></div>

          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-heading text-text-primary mb-6 flex items-center gap-3">
                <span className="text-accent-primary opacity-50">01</span>
                Identity Matrix
              </h2>
              <div className="space-y-5">
                <Input
                  label="Entity Designation (Name)"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
                <Textarea
                  label="Consciousness Data (Bio)"
                  placeholder="Describe your worldview, beliefs, and core values..."
                  rows={6}
                  value={formData.bio}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                />
                <Textarea
                  label="External Synapse Links (optional)"
                  placeholder="One URL per line - represent your digital footprint..."
                  rows={3}
                  value={formData.referenceLinks}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, referenceLinks: e.target.value }))}
                />
                <Button onClick={() => setStep(2)} className="w-full group">
                  Initialize Neural Link
                  <svg className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-heading text-text-primary mb-6 flex items-center gap-3">
                <span className="text-accent-primary opacity-50">02</span>
                Compute Provider
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providerOptions.map(opt => (
                  <div
                    key={opt.value}
                    onClick={() => handleProviderChange(opt.value as AIProvider)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                      formData.provider === opt.value
                        ? 'bg-accent-primary/10 border-accent-primary shadow-[0_0_20px_rgba(0,240,255,0.1)]'
                        : 'bg-bg-tertiary/20 border-border hover:border-accent-primary/40'
                    }`}
                  >
                    <h3 className={`text-lg font-semibold transition-colors ${formData.provider === opt.value ? 'text-accent-primary' : 'text-text-primary'}`}>
                      {opt.label}
                    </h3>
                    <p className="text-xs text-text-secondary mt-1 group-hover:text-text-primary transition-colors">{opt.desc}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-8">
                <Button variant="ghost" onClick={() => setStep(1)} className="flex-1">Back</Button>
                <Button onClick={() => setStep(3)} className="flex-[2]">Select Hardware</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-heading text-text-primary mb-6 flex items-center gap-3">
                <span className="text-accent-primary opacity-50">03</span>
                Intelligence Model
              </h2>
              {loadingModels ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-10 h-10 border-2 border-accent-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-text-secondary font-mono text-xs uppercase tracking-widest">Accessing model registry...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {models.map(model => (
                    <div
                      key={model.id}
                      onClick={() => setFormData(prev => ({ ...prev, model: model.id }))}
                      className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                        formData.model === model.id
                          ? 'bg-accent-tertiary/10 border-accent-tertiary shadow-[0_0_20px_rgba(123,44,191,0.1)]'
                          : 'bg-bg-tertiary/20 border-border hover:border-accent-tertiary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className={`text-sm font-semibold transition-colors ${formData.model === model.id ? 'text-accent-tertiary' : 'text-text-primary'}`}>
                            {model.name}
                          </h3>
                          <p className="text-[10px] text-text-secondary font-mono mt-1">
                            CTX_LEN: {model.contextLength ? `${Math.round(model.contextLength / 1000)}K` : 'AUTO'}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          {model.capabilities.map(cap => (
                            <span
                              key={cap}
                              className="px-1.5 py-0.5 text-[9px] uppercase font-bold rounded bg-bg-primary/50 text-text-secondary border border-border"
                            >
                              {cap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {models.length === 0 && !loadingModels && (
                <div className="text-center py-8 bg-error/5 border border-error/20 rounded-xl">
                  <p className="text-error text-sm font-mono uppercase tracking-tighter">No models detected. Verify API keys in Settings.</p>
                </div>
              )}
              
              <div className="flex gap-3 mt-8">
                <Button variant="ghost" onClick={() => setStep(2)} className="flex-1">Back</Button>
                <Button onClick={() => setStep(4)} className="flex-[2]" disabled={!formData.model}>Review Protocol</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-heading text-text-primary mb-6 flex items-center gap-3">
                <span className="text-accent-primary opacity-50">04</span>
                Simulation Ready
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-bg-tertiary/30 border border-border/50 rounded-xl">
                  <h3 className="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1">Identity</h3>
                  <p className="text-text-primary font-semibold">{formData.name}</p>
                </div>
                <div className="p-4 bg-bg-tertiary/30 border border-border/50 rounded-xl">
                  <h3 className="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1">Core Bio</h3>
                  <p className="text-text-secondary text-sm line-clamp-2">{formData.bio}</p>
                </div>
                <div className="p-4 bg-bg-tertiary/30 border border-border/50 rounded-xl">
                  <h3 className="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1">Logic Configuration</h3>
                  <p className="text-text-primary text-sm">
                    {providerOptions.find(p => p.value === formData.provider)?.label} <span className="text-text-secondary mx-1">/</span> {models.find(m => m.id === formData.model)?.name || formData.model}
                  </p>
                </div>
              </div>
              
              {error && <p className="text-error text-sm mt-4 font-mono">&gt; ERROR: {error}</p>}
              
              <div className="mt-8 space-y-4">
                <Button onClick={handleSubmit} isLoading={isLoading} className="w-full py-4 text-lg bg-gradient-to-r from-accent-primary to-accent-tertiary text-bg-primary hover:shadow-[0_0_30px_rgba(0,240,255,0.3)]">
                  {isLoading ? "Generating Consciousness..." : "Begin Simulation"}
                </Button>

                {isLoading && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1 bg-bg-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-primary transition-all duration-500"
                          style={{ width: `${((analysisStep + 1) / analysisMessages.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-text-secondary font-mono">
                        {Math.round(((analysisStep + 1) / analysisMessages.length) * 100)}%
                      </span>
                    </div>
                    <p className="text-center text-xs text-accent-primary font-mono animate-pulse">
                      &gt; {analysisMessages[analysisStep]}
                    </p>
                  </div>
                )}

                {!isLoading && (
                  <Button variant="ghost" onClick={() => setStep(1)} className="w-full">
                    Re-calibrate Entity Data
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
