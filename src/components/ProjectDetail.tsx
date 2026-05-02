/**
 * Project Detail — Full project view with prompt generation
 * Shows project overview, phases, anchor tokens, and generated prompts
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles, Download, Edit3, Lock, Unlock, Plus, Trash2,
  Copy, CheckCircle2, Circle, RefreshCw, ChevronDown, ChevronUp,
  ArrowLeft, Eye, EyeOff, FileText, Layers
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { getProject, saveProject, exportProjectAsJSON, getModelProfile, getLocation, getOutfit } from '../lib/db';
import { MODEL_PROFILES, generateModelDescription } from '../data/modelProfiles';
import { FULL_VOCAB_LIBRARY, getRandomVocab } from '../data/vocabLibrary';
import { PHASE_VOCAB_PREFERENCES } from '../data/phaseSystem';
import { buildPrompt, generateLLMSystemPrompt, MODEL_PROMPT_GUIDES } from '../data/promptTemplates';
import { useStore, generateWithOllama } from '../store/useStore';
import type { Project, GeneratedPrompt, Phase, PhaseKey, AnchorToken } from '../types';

const PHASE_ICONS: Record<PhaseKey, string> = {
  arrival: '🌅', build: '🔥', peak: '⚡', intimate: '🌸', playful: '✨', windDown: '🌙', closing: '🌠'
};

const PHASE_COLORS: Record<PhaseKey, string> = {
  arrival: 'from-rose-500 to-pink-500', build: 'from-orange-500 to-amber-500',
  peak: 'from-amber-500 to-yellow-500', intimate: 'from-pink-500 to-rose-500',
  playful: 'from-yellow-500 to-lime-500', windDown: 'from-purple-500 to-violet-500',
  closing: 'from-slate-500 to-slate-400',
};

interface PromptCardProps {
  prompt: GeneratedPrompt;
  index: number;
  onApprove: (id: string) => void;
  onDelete: (id: string) => void;
  onCopy: (text: string) => void;
  onRegenerate: (id: string) => void;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt, index, onApprove, onDelete, onCopy, onRegenerate }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${prompt.approved ? 'border-green-500/30 bg-green-500/5' : 'border-white/5 bg-slate-800/30'}`}>
      <div className="flex items-center gap-3 p-3">
        <span className="text-xs text-slate-600 w-8 text-right flex-shrink-0">#{index}</span>
        <button onClick={() => onApprove(prompt.id)} className="flex-shrink-0">
          {prompt.approved
            ? <CheckCircle2 className="w-4 h-4 text-green-400" />
            : <Circle className="w-4 h-4 text-slate-500 hover:text-slate-300" />}
        </button>
        <p className="flex-1 text-xs text-slate-300 line-clamp-2 font-mono">{prompt.prompt}</p>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={() => onCopy(prompt.prompt)} className="p-1.5 rounded hover:bg-white/10 text-slate-500 hover:text-slate-300" title="Copy">
            <Copy className="w-3 h-3" />
          </button>
          <button onClick={() => onRegenerate(prompt.id)} className="p-1.5 rounded hover:bg-white/10 text-slate-500 hover:text-slate-300" title="Regenerate">
            <RefreshCw className="w-3 h-3" />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded hover:bg-white/10 text-slate-500">
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          <button onClick={() => onDelete(prompt.id)} className="p-1.5 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400" title="Delete">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-3 border-t border-white/5">
          <div className="mt-2 text-xs font-mono text-slate-300 bg-slate-900/50 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
            {prompt.prompt}
          </div>
          {prompt.negativePrompt && (
            <div className="mt-2">
              <div className="text-xs text-slate-600 mb-1">Negative Prompt:</div>
              <div className="text-xs font-mono text-red-400/70 bg-slate-900/50 rounded-lg p-2">{prompt.negativePrompt}</div>
            </div>
          )}
          {prompt.parameters && (
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(prompt.parameters).map(([k, v]) => (
                <span key={k} className="text-xs px-2 py-0.5 bg-slate-700 text-slate-400 rounded-full">
                  {k}: {String(v)}
                </span>
              ))}
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-1">
            {[prompt.pose, prompt.expression, prompt.cameraAngle].filter(Boolean).map(v => (
              <span key={v} className="text-xs px-2 py-0.5 bg-violet-500/10 text-violet-400 rounded-full">{v}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ProjectDetail: React.FC = () => {
  const { activeProjectId, setView, settings, ollamaModels, fetchOllamaModels } = useStore();
  const [project, setProject] = useState<Project | null>(null);
  const [model, setModel] = useState<any>(null);
  const [location, setLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activePhase, setActivePhase] = useState<PhaseKey | 'all'>('all');
  const [showApprovedOnly, setShowApprovedOnly] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [useAI, setUseAI] = useState(false);

  useEffect(() => {
    if (ollamaModels.length === 0) fetchOllamaModels();
    loadProject();
  }, [activeProjectId]);

  const loadProject = async () => {
    if (!activeProjectId) return;
    setLoading(true);
    try {
      const p = await getProject(activeProjectId);
      if (p) {
        setProject(p);
        if (p.modelProfileId) {
          const m = await getModelProfile(p.modelProfileId);
          setModel(m || MODEL_PROFILES.find(mp => mp.id === p.modelProfileId));
        }
        if (p.locationId) {
          const l = await getLocation(p.locationId);
          setLocation(l);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const generatePrompt = useCallback(async (
    phase: Phase,
    imageIndex: number,
    projectData: Project,
    modelData: any,
    locationData: any,
    useAIGen: boolean
  ): Promise<GeneratedPrompt> => {
    const phasePrefs = PHASE_VOCAB_PREFERENCES[phase.key];

    // Select vocab randomly based on phase preferences
    const selectVocab = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)] || '';
    const randomFromCategory = (cat: string) => {
      const entries = FULL_VOCAB_LIBRARY.filter(v => v.category === cat);
      return entries[Math.floor(Math.random() * entries.length)]?.term || '';
    };

    const pose = phasePrefs.preferredExpressions.length > 0
      ? phasePrefs.preferredExpressions[Math.floor(Math.random() * phasePrefs.preferredExpressions.length)]
      : randomFromCategory('pose');
    const expression = phasePrefs.preferredExpressions.length > 0
      ? phasePrefs.preferredExpressions[Math.floor(Math.random() * phasePrefs.preferredExpressions.length)]
      : randomFromCategory('expression');
    const cameraShot = phasePrefs.preferredShotTypes.length > 0
      ? phasePrefs.preferredShotTypes[Math.floor(Math.random() * phasePrefs.preferredShotTypes.length)]
      : randomFromCategory('shotType');
    const cameraAngle = randomFromCategory('cameraAngle');
    const clothingState = phasePrefs.preferredClothingStates[Math.floor(Math.random() * phasePrefs.preferredClothingStates.length)] || '';
    const mood = phasePrefs.preferredMoods[Math.floor(Math.random() * phasePrefs.preferredMoods.length)] || '';
    const lighting = randomFromCategory('lighting');
    const colorGrade = randomFromCategory('colorGrading');

    const defaultModel = modelData || {
      ethnicity: 'European', skinTone: 'Light warm', hairColor: 'Brown', hairLength: 'Long',
      hairTexture: 'wavy', eyeColor: 'Brown', eyeShape: 'Almond', bodyType: 'Slender',
      height: "5'7\"", faceShape: 'Oval', age: 24
    };
    const defaultLocation = locationData || {
      name: 'Photography Studio', type: 'interior', setting: 'Professional photography studio',
      atmosphere: 'Clean and professional', lightingType: 'Softbox studio lighting',
      lightingDirection: 'Front and side', lightingQuality: 'Soft and diffused',
      lightingColor: 'Neutral white', category: 'studio'
    };
    const defaultOutfit = { id: '', name: 'Fashion ensemble', primaryItem: { style: 'contemporary fashion', fabric: 'mixed' }, accessories: [], theme: 'fashion', createdAt: '', isCustom: false };

    let promptText = '';
    let negativePrompt = '';
    let parameters = {};

    if (useAIGen && ollamaModels.length > 0) {
      const aiModel = ollamaModels[0].name;
      const baseUrl = settings?.ollamaBaseUrl || 'http://localhost:11434';
      const systemPrompt = generateLLMSystemPrompt(projectData.targetModel);
      const userPrompt = `Generate a single ${projectData.targetModel} prompt for:
Phase: ${phase.name} (image ${imageIndex} of ${phase.imageCount})
Model: ${defaultModel.ethnicity}, ${defaultModel.skinTone} skin, ${defaultModel.hairColor} ${defaultModel.hairLength} hair
Location: ${defaultLocation.name} - ${defaultLocation.setting}
Lighting: ${defaultLocation.lightingType}, ${defaultLocation.lightingColor}
Pose: ${pose}
Expression: ${expression}
Shot: ${cameraShot} from ${cameraAngle}
Clothing state: ${clothingState}
Mood: ${mood}
Color grade: ${colorGrade}
Anchor tokens (MUST include in every prompt): ${projectData.anchorTokens.filter(t => t.locked && t.value).map(t => t.value).join(', ')}`;

      try {
        promptText = await generateWithOllama(userPrompt, systemPrompt, aiModel, baseUrl);
        promptText = promptText.trim().replace(/^["']|["']$/g, '').replace(/```\n?/g, '');
        if (promptText.includes('NEGATIVE:')) {
          const parts = promptText.split('NEGATIVE:');
          promptText = parts[0].trim();
          negativePrompt = parts[1].trim();
        }
      } catch {
        // Fallback to template-based
        useAIGen = false;
      }
    }

    if (!useAIGen || !promptText) {
      const ctx = {
        model: defaultModel,
        outfit: defaultOutfit as any,
        location: defaultLocation,
        anchorTokens: projectData.anchorTokens,
        phase,
        imageNumber: imageIndex,
        totalInPhase: phase.imageCount,
        targetModel: projectData.targetModel,
        pose,
        expression,
        cameraAngle,
        cameraShot,
        clothingState,
        mood,
        lighting,
        colorGrade,
        aspectRatio: projectData.aspectRatio,
        seed: projectData.seed,
      };
      const result = buildPrompt(ctx);
      promptText = result.prompt;
      negativePrompt = result.negativePrompt || '';
      parameters = result.parameters || {};
    }

    const globalIndex = projectData.phases
      .filter(p => {
        const phaseOrder = ['arrival', 'build', 'peak', 'intimate', 'playful', 'windDown', 'closing'];
        return phaseOrder.indexOf(p.key) < phaseOrder.indexOf(phase.key);
      })
      .reduce((sum, p) => sum + p.imageCount, 0) + imageIndex;

    return {
      id: uuidv4(),
      projectId: projectData.id,
      phaseKey: phase.key,
      phaseIndex: imageIndex,
      globalIndex,
      prompt: promptText,
      negativePrompt: negativePrompt || undefined,
      parameters: Object.keys(parameters).length > 0 ? parameters : undefined,
      vocabUsed: [pose, expression, cameraShot, cameraAngle, clothingState, mood].filter(Boolean),
      anchorTokensApplied: projectData.anchorTokens.filter(t => t.locked).map(t => t.id),
      clothingState: clothingState as any,
      pose,
      cameraAngle,
      expression,
      generatedAt: new Date().toISOString(),
      approved: false,
    };
  }, [ollamaModels, settings]);

  const generateAllPrompts = async () => {
    if (!project) return;
    setGenerating(true);
    setGenerationProgress(0);

    try {
      const allPrompts: GeneratedPrompt[] = [];
      const totalImages = project.phases.reduce((s, p) => s + p.imageCount, 0);
      let done = 0;

      for (const phase of project.phases) {
        for (let i = 1; i <= phase.imageCount; i++) {
          const prompt = await generatePrompt(phase, i, project, model, location, useAI);
          allPrompts.push(prompt);
          done++;
          setGenerationProgress(Math.round((done / totalImages) * 100));
          // Small delay to prevent UI blocking
          if (done % 10 === 0) await new Promise(r => setTimeout(r, 10));
        }
      }

      const updated = { ...project, prompts: allPrompts, updatedAt: new Date().toISOString() };
      await saveProject(updated);
      setProject(updated);
      toast.success(`Generated ${allPrompts.length} prompts!`);
    } catch (err) {
      console.error(err);
      toast.error('Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const regeneratePhase = async (phaseKey: PhaseKey) => {
    if (!project) return;
    const phase = project.phases.find(p => p.key === phaseKey);
    if (!phase) return;

    const newPrompts: GeneratedPrompt[] = [];
    for (let i = 1; i <= phase.imageCount; i++) {
      const prompt = await generatePrompt(phase, i, project, model, location, useAI);
      newPrompts.push(prompt);
    }

    const updated = {
      ...project,
      prompts: [
        ...project.prompts.filter(p => p.phaseKey !== phaseKey),
        ...newPrompts,
      ],
      updatedAt: new Date().toISOString(),
    };
    await saveProject(updated);
    setProject(updated);
    toast.success(`Regenerated ${phase.name}`);
  };

  const handleApprove = async (promptId: string) => {
    if (!project) return;
    const updated = {
      ...project,
      prompts: project.prompts.map(p => p.id === promptId ? { ...p, approved: !p.approved } : p),
    };
    await saveProject(updated);
    setProject(updated);
  };

  const handleDeletePrompt = async (promptId: string) => {
    if (!project) return;
    const updated = { ...project, prompts: project.prompts.filter(p => p.id !== promptId) };
    await saveProject(updated);
    setProject(updated);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied!', { duration: 1500 });
  };

  const handleRegenerateOne = async (promptId: string) => {
    if (!project) return;
    const existing = project.prompts.find(p => p.id === promptId);
    if (!existing) return;
    const phase = project.phases.find(p => p.key === existing.phaseKey);
    if (!phase) return;
    const newPrompt = await generatePrompt(phase, existing.phaseIndex, project, model, location, useAI);
    newPrompt.id = promptId; // Keep same ID
    const updated = { ...project, prompts: project.prompts.map(p => p.id === promptId ? newPrompt : p) };
    await saveProject(updated);
    setProject(updated);
    toast.success('Prompt regenerated');
  };

  const handleExport = async () => {
    if (!project) return;
    try {
      const json = await exportProjectAsJSON(project.id);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name.replace(/\s+/g, '_')}_export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported!');
    } catch { toast.error('Export failed'); }
  };

  const exportPromptsAsText = () => {
    if (!project) return;
    const lines = project.prompts.map((p, i) =>
      `=== Image ${i + 1} | Phase: ${p.phaseKey} ===\n${p.prompt}${p.negativePrompt ? `\nNEGATIVE: ${p.negativePrompt}` : ''}\n`
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project?.name.replace(/\s+/g, '_')}_prompts.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Prompts exported as text');
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!project) return <div className="p-6 text-center text-slate-400">Project not found</div>;

  const displayedPrompts = project.prompts
    .filter(p => activePhase === 'all' || p.phaseKey === activePhase)
    .filter(p => !showApprovedOnly || p.approved)
    .sort((a, b) => a.globalIndex - b.globalIndex);

  const approvedCount = project.prompts.filter(p => p.approved).length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <button onClick={() => setView('projects')} className="flex items-center gap-1 text-slate-400 hover:text-white text-sm mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </button>
          <h1 className="text-2xl font-bold text-white">{project.name}</h1>
          <p className="text-slate-400 text-sm">{project.theme} · {project.targetModel} · {project.totalImageCount} images</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          {project.prompts.length > 0 && (
            <button onClick={exportPromptsAsText} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">
              <FileText className="w-4 h-4" />
              Export Prompts
            </button>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Images', value: project.totalImageCount, color: 'text-violet-400' },
          { label: 'Prompts Generated', value: project.prompts.length, color: 'text-blue-400' },
          { label: 'Approved', value: approvedCount, color: 'text-green-400' },
          { label: 'Phases', value: project.phases.length, color: 'text-orange-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-800/50 border border-white/5 rounded-xl p-3 text-center">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Phase Overview & Generation */}
        <div className="space-y-4">
          {/* Generation Panel */}
          <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Generate Prompts
            </h2>

            <div className="flex items-center gap-2 mb-3 p-2 bg-slate-700/30 rounded-lg">
              <button
                onClick={() => setUseAI(!useAI)}
                className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${useAI ? 'bg-violet-600' : 'bg-slate-600'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${useAI ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
              <span className="text-xs text-slate-400">
                {useAI ? `AI Generation (Ollama: ${ollamaModels[0]?.name || 'No model'})` : 'Template-based Generation'}
              </span>
            </div>

            {useAI && ollamaModels.length === 0 && (
              <div className="mb-3 p-2 bg-orange-500/10 border border-orange-500/30 rounded-lg text-xs text-orange-400">
                ⚠ No Ollama models detected. Configure in Settings.
              </div>
            )}

            {generating && (
              <div className="mb-3">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Generating...</span>
                  <span>{generationProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full">
                  <div className="h-2 bg-gradient-to-r from-violet-500 to-pink-500 rounded-full transition-all" style={{ width: `${generationProgress}%` }} />
                </div>
              </div>
            )}

            <button
              onClick={generateAllPrompts}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 disabled:opacity-50 text-white text-sm rounded-lg font-medium transition-all"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? 'Generating...' : project.prompts.length > 0 ? 'Regenerate All' : `Generate ${project.totalImageCount} Prompts`}
            </button>

            {project.prompts.length > 0 && (
              <p className="text-xs text-slate-600 text-center mt-2">
                {approvedCount}/{project.prompts.length} approved
              </p>
            )}
          </div>

          {/* Phase Overview */}
          <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-400" />
              Phase Story Arc
            </h2>
            <div className="space-y-2">
              <button
                onClick={() => setActivePhase('all')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${activePhase === 'all' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <span>🎬</span>
                <span className="flex-1 text-left">All Phases</span>
                <span className="text-xs">{project.prompts.length}/{project.totalImageCount}</span>
              </button>
              {project.phases.map(phase => {
                const phasePrompts = project.prompts.filter(p => p.phaseKey === phase.key);
                return (
                  <div key={phase.key} className="flex items-center gap-1">
                    <button
                      onClick={() => setActivePhase(phase.key)}
                      className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${activePhase === phase.key ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                    >
                      <span>{PHASE_ICONS[phase.key]}</span>
                      <span className="flex-1 text-left text-xs">{phase.name}</span>
                      <span className="text-xs">{phasePrompts.length}/{phase.imageCount}</span>
                    </button>
                    {project.prompts.length > 0 && (
                      <button onClick={() => regeneratePhase(phase.key)} className="p-1.5 rounded hover:bg-white/10 text-slate-500 hover:text-slate-300" title={`Regenerate ${phase.name}`}>
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Anchor Tokens */}
          <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" />
              Anchor Tokens ({project.anchorTokens.filter(t => t.locked).length} locked)
            </h2>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {project.anchorTokens.map(token => (
                <div key={token.id} className="flex items-center gap-2 p-2 bg-slate-700/30 rounded-lg">
                  {token.locked ? <Lock className="w-3 h-3 text-violet-400 flex-shrink-0" /> : <Unlock className="w-3 h-3 text-slate-500 flex-shrink-0" />}
                  <span className="text-xs text-slate-500 w-16 flex-shrink-0">{token.category}</span>
                  <span className="text-xs text-slate-300 flex-1 truncate">{token.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Prompts */}
        <div className="lg:col-span-2">
          <div className="bg-slate-800/50 border border-white/5 rounded-xl">
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h2 className="text-sm font-semibold text-white">
                {activePhase === 'all' ? 'All Prompts' : project.phases.find(p => p.key === activePhase)?.name}
                <span className="ml-2 text-slate-500 font-normal">({displayedPrompts.length})</span>
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowApprovedOnly(!showApprovedOnly)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${showApprovedOnly ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                >
                  {showApprovedOnly ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Approved
                </button>
                {displayedPrompts.length > 0 && (
                  <button
                    onClick={() => {
                      const text = displayedPrompts.map(p => p.prompt).join('\n\n');
                      navigator.clipboard.writeText(text);
                      toast.success('All prompts copied!');
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-400 hover:text-white text-xs rounded-lg transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    Copy All
                  </button>
                )}
              </div>
            </div>

            <div className="p-3 space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
              {displayedPrompts.length === 0 ? (
                <div className="text-center py-12">
                  <Sparkles className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">No prompts yet</p>
                  <p className="text-slate-600 text-xs mt-1">Click "Generate Prompts" to create your photoset</p>
                </div>
              ) : (
                displayedPrompts.map((prompt, i) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    index={prompt.globalIndex}
                    onApprove={handleApprove}
                    onDelete={handleDeletePrompt}
                    onCopy={handleCopy}
                    onRegenerate={handleRegenerateOne}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
