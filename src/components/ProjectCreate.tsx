/**
 * Project Creation Component
 * Full wizard for creating a new photoset project.
 * Sets up phases, anchors, selects model/outfit/location, configures gen model.
 */

import React, { useState, useEffect } from 'react';
import { Plus, Sparkles, ChevronRight, ChevronLeft, Save, Lock, Unlock, RefreshCw } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { FASHION_THEMES, getThemeCategories } from '../data/fashionThemes';
import { MODEL_PROFILES, generateModelDescription } from '../data/modelProfiles';
import { DEFAULT_PHASES, calculatePhaseDistribution } from '../data/phaseSystem';
import { saveProject } from '../lib/db';
import { getAllModelProfiles, getAllOutfits, getAllLocations } from '../lib/db';
import { useStore } from '../store/useStore';
import { MODEL_PROMPT_GUIDES } from '../data/promptTemplates';
import type { Project, Phase, AnchorToken, ImageGenModel, ProjectStatus, PhaseKey } from '../types';

const IMAGE_GEN_MODELS: ImageGenModel[] = [
  'Flux-Klein-9B', 'Flux-Klein-9B-KV', 'Flux-Klein-4B', 'Flux', 'Z-Image',
  'SDXL', 'SD3.5', 'Midjourney', 'ChatGPT-Image', 'Ernie', 'Qwen-Image', 'Nano-Banana', 'Custom'
];

const ASPECT_RATIOS = ['1:1', '4:5', '3:4', '2:3', '9:16', '16:9', '3:2', '4:3'];
const STATUS_OPTIONS: ProjectStatus[] = ['Draft', 'In Progress', 'Complete', 'Paused', 'Archived'];

const PHASE_COLORS: Record<PhaseKey, string> = {
  arrival: 'from-rose-500 to-pink-500',
  build: 'from-orange-500 to-amber-500',
  peak: 'from-amber-500 to-yellow-500',
  intimate: 'from-pink-500 to-rose-500',
  playful: 'from-yellow-500 to-lime-500',
  windDown: 'from-purple-500 to-violet-500',
  closing: 'from-slate-500 to-slate-400',
};

interface WizardStep {
  id: number;
  title: string;
  description: string;
}

const STEPS: WizardStep[] = [
  { id: 1, title: 'Basic Info', description: 'Project name, theme, and target model' },
  { id: 2, title: 'Resources', description: 'Select model, outfit, and location' },
  { id: 3, title: 'Phase Setup', description: 'Configure the 7-phase story arc' },
  { id: 4, title: 'Anchor Tokens', description: 'Lock consistent elements' },
  { id: 5, title: 'Review', description: 'Review and create project' },
];

export const ProjectCreate: React.FC = () => {
  const { setView } = useStore();
  const [step, setStep] = useState(1);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [concept, setConcept] = useState('');
  const [selectedThemeId, setSelectedThemeId] = useState('');
  const [themeFilter, setThemeFilter] = useState('all');
  const [targetModel, setTargetModel] = useState<ImageGenModel>('Flux-Klein-9B');
  const [status, setStatus] = useState<ProjectStatus>('Draft');
  const [imageCount, setImageCount] = useState(50);
  const [aspectRatio, setAspectRatio] = useState('3:4');
  const [seed, setSeed] = useState<number | undefined>();

  // Resources
  const [availableModels, setAvailableModels] = useState(MODEL_PROFILES);
  const [availableOutfits, setAvailableOutfits] = useState<any[]>([]);
  const [availableLocations, setAvailableLocations] = useState<any[]>([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [selectedOutfitId, setSelectedOutfitId] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState('');

  // Phases
  const [phases, setPhases] = useState<Phase[]>([]);

  // Anchor tokens
  const [anchorTokens, setAnchorTokens] = useState<AnchorToken[]>([]);

  useEffect(() => {
    loadResources();
  }, []);

  useEffect(() => {
    if (imageCount > 0) {
      const dist = calculatePhaseDistribution(imageCount);
      setPhases(dist);
    }
  }, [imageCount]);

  useEffect(() => {
    if (selectedModelId && selectedLocationId) {
      generateAnchorTokens();
    }
  }, [selectedModelId, selectedLocationId, selectedOutfitId]);

  const loadResources = async () => {
    const [customModels, outfits, locations] = await Promise.all([
      getAllModelProfiles(),
      getAllOutfits(),
      getAllLocations(),
    ]);
    setAvailableModels([...MODEL_PROFILES, ...customModels.filter(m => m.isCustom)]);
    setAvailableOutfits(outfits);
    setAvailableLocations(locations);
  };

  const generateAnchorTokens = () => {
    const model = availableModels.find(m => m.id === selectedModelId);
    const location = availableLocations.find(l => l.id === selectedLocationId);
    const outfit = availableOutfits.find(o => o.id === selectedOutfitId);

    const tokens: AnchorToken[] = [];

    if (model) {
      tokens.push(
        { id: uuidv4(), category: 'model', key: 'ethnicity', value: model.ethnicity, locked: true },
        { id: uuidv4(), category: 'model', key: 'skin_tone', value: model.skinTone, locked: true },
        { id: uuidv4(), category: 'model', key: 'eye_color', value: `${model.eyeShape} ${model.eyeColor} eyes`, locked: true },
        { id: uuidv4(), category: 'model', key: 'hair', value: `${model.hairColor} ${model.hairLength} ${model.hairTexture} hair`, locked: true },
        { id: uuidv4(), category: 'model', key: 'body_type', value: model.bodyType, locked: true },
        { id: uuidv4(), category: 'model', key: 'height', value: model.height, locked: true },
      );
    }

    if (location) {
      tokens.push(
        { id: uuidv4(), category: 'location', key: 'setting', value: location.name || location.category, locked: true },
        { id: uuidv4(), category: 'location', key: 'lighting_type', value: location.lightingType, locked: true },
        { id: uuidv4(), category: 'location', key: 'lighting_color', value: location.lightingColor, locked: true },
        { id: uuidv4(), category: 'location', key: 'atmosphere', value: location.atmosphere, locked: true },
      );
    }

    if (outfit) {
      tokens.push(
        { id: uuidv4(), category: 'clothing', key: 'outfit_identity', value: outfit.name || outfit.primaryItem?.style, locked: true },
      );
    }

    tokens.push(
      { id: uuidv4(), category: 'technical', key: 'consistency_note', value: 'same model, same session, same location, continuous photoset', locked: true },
      { id: uuidv4(), category: 'quality', key: 'quality', value: 'professional fashion photography, magazine quality, photorealistic', locked: true },
    );

    setAnchorTokens(tokens);
  };

  const handlePhaseCountChange = (phaseKey: PhaseKey, newCount: number) => {
    const updated = phases.map(p => p.key === phaseKey ? { ...p, imageCount: Math.max(0, newCount) } : p);
    const total = updated.reduce((s, p) => s + p.imageCount, 0);
    // Update total to reflect manual changes
    setPhases(updated);
    if (total !== imageCount) {
      // User has manually overridden — accept it
    }
  };

  const addAnchorToken = () => {
    setAnchorTokens(prev => [...prev, {
      id: uuidv4(),
      category: 'custom',
      key: 'custom',
      value: '',
      locked: true,
    }]);
  };

  const updateToken = (id: string, field: keyof AnchorToken, val: unknown) => {
    setAnchorTokens(prev => prev.map(t => t.id === id ? { ...t, [field]: val } : t));
  };

  const removeToken = (id: string) => {
    setAnchorTokens(prev => prev.filter(t => t.id !== id));
  };

  const handleCreate = async () => {
    if (!name.trim()) { toast.error('Please enter a project name'); return; }
    const theme = FASHION_THEMES.find(t => t.id === selectedThemeId);

    const project: Project = {
      id: uuidv4(),
      name: name.trim(),
      description: description.trim(),
      concept: concept.trim(),
      theme: theme?.name || '',
      status,
      targetModel,
      modelProfileId: selectedModelId || undefined,
      outfitId: selectedOutfitId || undefined,
      locationId: selectedLocationId || undefined,
      phases,
      totalImageCount: phases.reduce((s, p) => s + p.imageCount, 0),
      anchorTokens,
      prompts: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aspectRatio,
      imageSize: aspectRatio === '1:1' ? '1024x1024' : aspectRatio === '3:4' ? '1024x1366' : '1024x1536',
      seed,
      tags: [theme?.category || '', targetModel].filter(Boolean),
    };

    try {
      await saveProject(project);
      toast.success('Project created!');
      setView('project-detail', project.id);
    } catch {
      toast.error('Failed to create project');
    }
  };

  const themeCategories = ['all', ...getThemeCategories()];
  const filteredThemes = FASHION_THEMES.filter(t => themeFilter === 'all' || t.category === themeFilter);
  const selectedTheme = FASHION_THEMES.find(t => t.id === selectedThemeId);
  const selectedModel = availableModels.find(m => m.id === selectedModelId);
  const totalPhaseImages = phases.reduce((s, p) => s + p.imageCount, 0);

  const StepHeader: React.FC = () => (
    <div className="flex items-center gap-0 mb-6 overflow-x-auto pb-2">
      {STEPS.map((s, i) => (
        <React.Fragment key={s.id}>
          <button
            onClick={() => s.id <= step && setStep(s.id)}
            className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
              s.id === step ? 'text-violet-400' : s.id < step ? 'text-green-400 cursor-pointer' : 'text-slate-600'
            }`}
          >
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
              s.id === step ? 'border-violet-500 bg-violet-500/20' :
              s.id < step ? 'border-green-500 bg-green-500/20' : 'border-slate-600'
            }`}>
              {s.id < step ? '✓' : s.id}
            </div>
            <div className="text-xs font-medium hidden sm:block">{s.title}</div>
          </button>
          {i < STEPS.length - 1 && (
            <div className={`flex-1 h-0.5 mx-1 ${s.id < step ? 'bg-green-500/50' : 'bg-slate-700'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Plus className="w-6 h-6 text-violet-400" />
            New Photoset Project
          </h1>
          <p className="text-slate-400 text-sm mt-1">Configure your AI fashion photoset</p>
        </div>
        <button onClick={() => setView('projects')} className="text-sm text-slate-400 hover:text-white transition-colors">
          Cancel
        </button>
      </div>

      <StepHeader />

      <div className="bg-slate-800/50 border border-white/5 rounded-2xl overflow-hidden">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white">Project Details</h2>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Project Name *</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="e.g. Urban Bohemian Series — Summer 2025"
                className="w-full bg-slate-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                placeholder="Describe the overall vision of this photoset..."
                rows={2}
                className="w-full bg-slate-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Creative Concept / Brief</label>
              <textarea value={concept} onChange={e => setConcept(e.target.value)}
                placeholder="e.g. A story of a woman rediscovering her freedom through fashion, set in a sun-drenched Moroccan riad..."
                rows={3}
                className="w-full bg-slate-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none resize-none"
              />
            </div>

            {/* Theme Selection */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400">Fashion Theme (50+ options)</label>
              <div className="flex gap-2 flex-wrap mb-2">
                {themeCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setThemeFilter(cat)}
                    className={`px-3 py-1 text-xs rounded-full transition-colors capitalize ${
                      themeFilter === cat ? 'bg-violet-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {filteredThemes.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => { setSelectedThemeId(theme.id); if (!concept) setConcept(theme.description); }}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      selectedThemeId === theme.id
                        ? 'border-violet-500 bg-violet-500/10'
                        : 'border-white/5 hover:border-white/10 bg-slate-700/30'
                    }`}
                  >
                    <div className="text-sm font-medium text-white">{theme.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{theme.description}</div>
                    <span className="text-xs text-violet-400/70 mt-1 inline-block">{theme.category}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target model */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Target Image Generation Model</label>
                <select
                  value={targetModel}
                  onChange={e => setTargetModel(e.target.value as ImageGenModel)}
                  className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                >
                  {IMAGE_GEN_MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                {MODEL_PROMPT_GUIDES[targetModel] && (
                  <p className="text-xs text-slate-500 mt-1">{MODEL_PROMPT_GUIDES[targetModel].consistencyTechnique.slice(0, 80)}...</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as ProjectStatus)}
                  className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Technical */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Total Images</label>
                <input
                  type="number" min={7} max={500}
                  value={imageCount}
                  onChange={e => setImageCount(Math.max(7, parseInt(e.target.value) || 50))}
                  className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Aspect Ratio</label>
                <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)}
                  className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none">
                  {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="space-y-1 col-span-2">
                <label className="text-xs text-slate-400">Seed (optional, for consistency)</label>
                <div className="flex gap-2">
                  <input type="number" value={seed || ''} onChange={e => setSeed(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="Random seed"
                    className="flex-1 bg-slate-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                  />
                  <button onClick={() => setSeed(Math.floor(Math.random() * 999999))}
                    className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-400 rounded-lg border border-white/10">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Resources */}
        {step === 2 && (
          <div className="p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white">Select Resources</h2>

            {/* Model */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-400 font-medium">Model Profile</label>
                <button onClick={() => setView('model-builder')} className="text-xs text-violet-400 hover:text-violet-300">
                  Create new →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {availableModels.map(m => (
                  <button key={m.id} onClick={() => setSelectedModelId(m.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedModelId === m.id ? 'border-violet-500 bg-violet-500/10' : 'border-white/5 hover:border-white/10 bg-slate-700/30'
                    }`}
                  >
                    <div className="text-sm font-medium text-white truncate">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.ethnicity}</div>
                    <div className="text-xs text-slate-600">{m.skinTone}</div>
                  </button>
                ))}
              </div>
              {selectedModel && (
                <div className="text-xs text-slate-400 bg-slate-700/30 rounded-lg px-3 py-2">
                  ✓ Selected: <span className="text-white">{selectedModel.name}</span> — {generateModelDescription(selectedModel).slice(0, 100)}...
                </div>
              )}
            </div>

            {/* Outfit */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-400 font-medium">Outfit (optional)</label>
                <button onClick={() => setView('cloth-designer')} className="text-xs text-violet-400 hover:text-violet-300">
                  Create new →
                </button>
              </div>
              {availableOutfits.length === 0 ? (
                <div className="text-center py-6 bg-slate-700/30 rounded-xl border border-white/5">
                  <p className="text-slate-500 text-sm">No outfits yet</p>
                  <button onClick={() => setView('cloth-designer')} className="mt-2 text-xs text-violet-400 hover:text-violet-300">
                    Go to Cloth Designer →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                  {availableOutfits.map((o: any) => (
                    <button key={o.id} onClick={() => setSelectedOutfitId(o.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedOutfitId === o.id ? 'border-violet-500 bg-violet-500/10' : 'border-white/5 hover:border-white/10 bg-slate-700/30'
                      }`}
                    >
                      <div className="text-sm font-medium text-white truncate">{o.name}</div>
                      <div className="text-xs text-slate-500">{o.theme}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-400 font-medium">Location (optional)</label>
                <button onClick={() => setView('location-creator')} className="text-xs text-violet-400 hover:text-violet-300">
                  Create new →
                </button>
              </div>
              {availableLocations.length === 0 ? (
                <div className="text-center py-6 bg-slate-700/30 rounded-xl border border-white/5">
                  <p className="text-slate-500 text-sm">No locations yet</p>
                  <button onClick={() => setView('location-creator')} className="mt-2 text-xs text-violet-400 hover:text-violet-300">
                    Go to Location Creator →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                  {availableLocations.map((l: any) => (
                    <button key={l.id} onClick={() => setSelectedLocationId(l.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedLocationId === l.id ? 'border-violet-500 bg-violet-500/10' : 'border-white/5 hover:border-white/10 bg-slate-700/30'
                      }`}
                    >
                      <div className="text-sm font-medium text-white truncate">{l.name}</div>
                      <div className="text-xs text-slate-500 capitalize">{l.type} · {l.category}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Phase Setup */}
        {step === 3 && (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">7-Phase Story Arc</h2>
              <div className="text-sm text-slate-400">
                Total: <span className={totalPhaseImages === imageCount ? 'text-green-400' : 'text-orange-400'}>{totalPhaseImages}</span>/{imageCount}
              </div>
            </div>
            <p className="text-xs text-slate-400">
              The phase system creates a natural narrative arc. Adjust image counts as needed.
              Images distributed proportionally by default.
            </p>

            <div className="space-y-3">
              {phases.map(phase => (
                <div key={phase.id} className="bg-slate-700/30 rounded-xl border border-white/5 overflow-hidden">
                  <div className={`h-1 bg-gradient-to-r ${PHASE_COLORS[phase.key]}`} />
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{phase.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <div>
                            <h3 className="text-sm font-semibold text-white">{phase.name}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">{phase.description.slice(0, 100)}...</p>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => handlePhaseCountChange(phase.key, phase.imageCount - 1)}
                              className="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white text-sm flex items-center justify-center"
                            >−</button>
                            <input
                              type="number" min={0} max={200}
                              value={phase.imageCount}
                              onChange={e => handlePhaseCountChange(phase.key, parseInt(e.target.value) || 0)}
                              className="w-16 text-center bg-slate-800 border border-white/10 rounded px-2 py-1 text-sm text-white focus:border-violet-500 focus:outline-none"
                            />
                            <button
                              onClick={() => handlePhaseCountChange(phase.key, phase.imageCount + 1)}
                              className="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white text-sm flex items-center justify-center"
                            >+</button>
                          </div>
                        </div>
                        <div className="w-full h-1 bg-slate-700 rounded-full mt-2">
                          <div
                            className={`h-1 bg-gradient-to-r ${PHASE_COLORS[phase.key]} rounded-full`}
                            style={{ width: `${Math.min(100, (phase.imageCount / Math.max(1, imageCount)) * 100)}%` }}
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {phase.characteristics.slice(0, 3).map(c => (
                            <span key={c} className="text-xs px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full">{c}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPhaseImages !== imageCount && (
              <div className="flex items-center gap-2 p-3 bg-orange-500/10 border border-orange-500/30 rounded-xl text-xs text-orange-400">
                <span>⚠</span>
                <span>Phase total ({totalPhaseImages}) doesn't match target ({imageCount}). The final total will be {totalPhaseImages}.</span>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Anchor Tokens */}
        {step === 4 && (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Anchor Tokens</h2>
                <p className="text-xs text-slate-400 mt-1">
                  These locked elements appear in EVERY prompt. They create visual consistency across the entire photoset.
                </p>
              </div>
              <button onClick={addAnchorToken} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">
                <Plus className="w-4 h-4" />
                Add Token
              </button>
            </div>

            {anchorTokens.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-sm">
                <Lock className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                Select a model and location in Step 2 to auto-generate anchor tokens
              </div>
            )}

            <div className="space-y-2">
              {anchorTokens.map(token => (
                <div key={token.id} className="flex items-center gap-2 p-3 bg-slate-700/30 rounded-xl border border-white/5">
                  <button
                    onClick={() => updateToken(token.id, 'locked', !token.locked)}
                    className={`flex-shrink-0 ${token.locked ? 'text-violet-400' : 'text-slate-500'}`}
                    title={token.locked ? 'Locked (click to unlock)' : 'Unlocked (click to lock)'}
                  >
                    {token.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                  <select
                    value={token.category}
                    onChange={e => updateToken(token.id, 'category', e.target.value)}
                    className="w-24 bg-slate-800 border border-white/5 rounded px-2 py-1 text-xs text-slate-400 focus:outline-none"
                  >
                    {['model', 'location', 'lighting', 'clothing', 'accessories', 'technical', 'quality', 'custom'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    value={token.value}
                    onChange={e => updateToken(token.id, 'value', e.target.value)}
                    placeholder="Token value..."
                    className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none"
                  />
                  <button
                    onClick={() => removeToken(token.id)}
                    className="flex-shrink-0 text-slate-600 hover:text-red-400 transition-colors"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {anchorTokens.length > 0 && (
              <div className="bg-slate-900/50 rounded-xl p-4 text-xs text-slate-400 leading-relaxed font-mono">
                <div className="text-slate-600 mb-1">Generated anchor block for every prompt:</div>
                {anchorTokens.filter(t => t.locked && t.value).map(t => t.value).join(', ')}
              </div>
            )}
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div className="p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white">Review & Create</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-slate-300">Project Info</h3>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="text-white">{name || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Theme</span><span className="text-white">{selectedTheme?.name || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Target Model</span><span className="text-violet-400">{targetModel}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="text-white">{status}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Aspect Ratio</span><span className="text-white">{aspectRatio}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Seed</span><span className="text-white">{seed || 'Random'}</span></div>
                </div>
              </div>

              <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-slate-300">Resources</h3>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span className="text-slate-500">Model</span><span className="text-white truncate max-w-32">{selectedModel?.name || 'None selected'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Outfit</span><span className="text-white">{availableOutfits.find((o: any) => o.id === selectedOutfitId)?.name || 'None'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Location</span><span className="text-white">{availableLocations.find((l: any) => l.id === selectedLocationId)?.name || 'None'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Anchor Tokens</span><span className="text-white">{anchorTokens.filter(t => t.locked).length}</span></div>
                </div>
              </div>
            </div>

            <div className="bg-slate-700/30 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Phase Distribution</h3>
              <div className="space-y-2">
                {phases.map(phase => (
                  <div key={phase.key} className="flex items-center gap-3">
                    <span className="text-lg w-6">{phase.icon}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-slate-400">{phase.name}</span>
                        <span className="text-white">{phase.imageCount}</span>
                      </div>
                      <div className="w-full h-1 bg-slate-700 rounded-full">
                        <div
                          className={`h-1 bg-gradient-to-r ${PHASE_COLORS[phase.key]} rounded-full`}
                          style={{ width: `${(phase.imageCount / totalPhaseImages) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-center text-sm text-slate-400">
                Total: <span className="text-white font-semibold">{totalPhaseImages} prompts</span> to generate
              </div>
            </div>

            <div className="p-4 bg-violet-500/10 border border-violet-500/30 rounded-xl text-xs text-violet-300 leading-relaxed">
              <Sparkles className="w-4 h-4 inline mr-1" />
              After creating the project, go to <strong>Project Detail → Generate Prompts</strong> to create all {totalPhaseImages} prompts optimized for {targetModel}.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between px-6 py-4 border-t border-white/5">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          {step < STEPS.length ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && !name.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white text-sm rounded-lg font-medium transition-all"
            >
              <Save className="w-4 h-4" />
              Create Project
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
