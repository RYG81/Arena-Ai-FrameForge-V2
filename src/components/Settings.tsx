/**
 * Settings Panel — Configure AI providers, API keys, defaults
 */

import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Plus, Trash2, Save, RefreshCw, Check, X, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { useStore } from '../store/useStore';
import type { LLMProvider } from '../types';

export const SettingsPanel: React.FC = () => {
  const { settings, updateSettings, ollamaModels, ollamaConnected, ollamaLoading, fetchOllamaModels } = useStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<Record<string, 'success' | 'error' | null>>({});

  useEffect(() => { setLocalSettings(settings); }, [settings]);

  const update = (field: string, value: unknown) => {
    setLocalSettings(prev => prev ? { ...prev, [field]: value } : prev);
  };

  const updateProvider = (id: string, field: keyof LLMProvider, value: unknown) => {
    setLocalSettings(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        llmProviders: prev.llmProviders.map(p => p.id === id ? { ...p, [field]: value } : p),
      };
    });
  };

  const addProvider = () => {
    if (!localSettings) return;
    const newProvider: LLMProvider = {
      id: uuidv4(),
      name: 'New Provider',
      type: 'custom',
      baseUrl: '',
      isActive: false,
      isDefault: false,
    };
    setLocalSettings(prev => prev ? { ...prev, llmProviders: [...prev.llmProviders, newProvider] } : prev);
  };

  const removeProvider = (id: string) => {
    setLocalSettings(prev => prev ? { ...prev, llmProviders: prev.llmProviders.filter(p => p.id !== id) } : prev);
  };

  const setDefault = (id: string) => {
    setLocalSettings(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        defaultProviderId: id,
        llmProviders: prev.llmProviders.map(p => ({ ...p, isDefault: p.id === id })),
      };
    });
  };

  const testConnection = async (provider: LLMProvider) => {
    setTestingProvider(provider.id);
    try {
      if (provider.type === 'ollama') {
        await fetchOllamaModels(provider.baseUrl);
        setConnectionStatus(prev => ({ ...prev, [provider.id]: 'success' }));
        toast.success('Ollama connected!');
      } else {
        // Test OpenAI-compatible API
        const res = await fetch(`${provider.baseUrl}/models`, {
          headers: { Authorization: `Bearer ${provider.apiKey}` },
          signal: AbortSignal.timeout(5000),
        });
        if (res.ok) {
          setConnectionStatus(prev => ({ ...prev, [provider.id]: 'success' }));
          toast.success('API connected!');
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
      }
    } catch {
      setConnectionStatus(prev => ({ ...prev, [provider.id]: 'error' }));
      toast.error('Connection failed');
    } finally {
      setTestingProvider(null);
    }
  };

  const handleSave = async () => {
    if (!localSettings) return;
    await updateSettings(localSettings);
    toast.success('Settings saved!');
  };

  const handleOllamaRefresh = async () => {
    const url = localSettings?.ollamaBaseUrl || 'http://localhost:11434';
    await fetchOllamaModels(url);
    if (ollamaConnected) toast.success(`Connected! ${ollamaModels.length} models found.`);
    else toast.error('Could not connect to Ollama');
  };

  if (!localSettings) return <div className="p-6 text-slate-400">Loading settings...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><SettingsIcon className="w-6 h-6 text-slate-400" />Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Configure AI providers, defaults, and preferences</p>
      </div>

      {/* Ollama Section */}
      <div className="bg-slate-800/50 border border-white/5 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">Ollama Local AI</h2>
            {ollamaConnected ? (
              <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                <Wifi className="w-3 h-3" /> Connected ({ollamaModels.length} models)
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full">
                <WifiOff className="w-3 h-3" /> Not connected
              </span>
            )}
          </div>
          <button onClick={handleOllamaRefresh} disabled={ollamaLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-xs rounded-lg">
            <RefreshCw className={`w-3.5 h-3.5 ${ollamaLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs text-slate-400">Ollama Base URL</label>
            <input
              value={localSettings.ollamaBaseUrl}
              onChange={e => update('ollamaBaseUrl', e.target.value)}
              placeholder="http://localhost:11434"
              className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          {ollamaModels.length > 0 && (
            <div>
              <label className="text-xs text-slate-400 mb-2 block">Available Models ({ollamaModels.length})</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                {ollamaModels.map(m => (
                  <div key={m.name} className="flex items-center gap-2 p-2 bg-slate-700/30 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-white truncate">{m.name}</div>
                      <div className="text-xs text-slate-600">{m.details?.parameter_size}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!ollamaConnected && (
            <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-300">
                <strong>Ollama not detected.</strong> Make sure Ollama is installed and running (<code>ollama serve</code>). Download from{' '}
                <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className="underline">ollama.ai</a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Providers */}
      <div className="bg-slate-800/50 border border-white/5 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">AI LLM Providers</h2>
          <button onClick={addProvider} className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs rounded-lg"><Plus className="w-3.5 h-3.5" />Add Provider</button>
        </div>

        <div className="space-y-3">
          {localSettings.llmProviders.map(provider => (
            <div key={provider.id} className={`border rounded-xl p-4 ${provider.isDefault ? 'border-violet-500/40' : 'border-white/5'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <input
                    value={provider.name}
                    onChange={e => updateProvider(provider.id, 'name', e.target.value)}
                    className="bg-transparent text-sm font-medium text-white focus:outline-none border-b border-transparent focus:border-violet-500"
                  />
                  {provider.isDefault && <span className="text-xs px-2 py-0.5 bg-violet-500/20 text-violet-400 rounded-full">Default</span>}
                  {connectionStatus[provider.id] === 'success' && <Check className="w-4 h-4 text-green-400" />}
                  {connectionStatus[provider.id] === 'error' && <X className="w-4 h-4 text-red-400" />}
                </div>
                <div className="flex gap-1">
                  {!provider.isDefault && (
                    <button onClick={() => setDefault(provider.id)} className="px-2 py-1 text-xs text-slate-400 hover:text-white rounded">Set Default</button>
                  )}
                  <button onClick={() => testConnection(provider)} disabled={testingProvider === provider.id} className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-white rounded">
                    {testingProvider === provider.id ? 'Testing...' : 'Test'}
                  </button>
                  <button onClick={() => removeProvider(provider.id)} className="p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-500">Type</label>
                  <select value={provider.type} onChange={e => updateProvider(provider.id, 'type', e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none">
                    {['ollama', 'openai', 'anthropic', 'google', 'mistral', 'custom'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-500">Base URL</label>
                  <input value={provider.baseUrl} onChange={e => updateProvider(provider.id, 'baseUrl', e.target.value)} placeholder="https://api.openai.com/v1" className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500" />
                </div>
                {provider.type !== 'ollama' && (
                  <div className="space-y-1 col-span-2">
                    <label className="text-xs text-slate-500">API Key</label>
                    <input type="password" value={provider.apiKey || ''} onChange={e => updateProvider(provider.id, 'apiKey', e.target.value)} placeholder="sk-..." className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500" />
                  </div>
                )}
                {provider.type === 'ollama' && ollamaModels.length > 0 && (
                  <div className="space-y-1 col-span-2">
                    <label className="text-xs text-slate-500">Selected Model</label>
                    <select value={provider.selectedModel || ''} onChange={e => updateProvider(provider.id, 'selectedModel', e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none">
                      <option value="">Auto (first available)</option>
                      {ollamaModels.map(m => <option key={m.name} value={m.name}>{m.name} ({m.details?.parameter_size})</option>)}
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Default Prompt Settings */}
      <div className="bg-slate-800/50 border border-white/5 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Default Prompt Settings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-slate-400">Default Aspect Ratio</label>
            <select value={localSettings.defaultAspectRatio} onChange={e => update('defaultAspectRatio', e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
              {['1:1', '4:5', '3:4', '2:3', '9:16', '16:9'].map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-400">Default Image Size</label>
            <select value={localSettings.defaultImageSize} onChange={e => update('defaultImageSize', e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
              {['1024x1024', '1024x1366', '1024x1536', '768x1024', '512x512'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 space-y-1">
          <label className="text-xs text-slate-400">Default Negative Prompt (for SD models)</label>
          <textarea
            value={localSettings.defaultNegativePrompt}
            onChange={e => update('defaultNegativePrompt', e.target.value)}
            rows={3}
            className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg font-medium transition-colors">
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>
    </div>
  );
};
