/**
 * Model Builder Component
 * Create and manage female model profiles for fashion photosets.
 * Features: 100+ preset profiles, AI generation via Ollama, full manual editing.
 */

import React, { useState, useEffect } from 'react';
import { User, Plus, Shuffle, Sparkles, Save, Trash2, Search, Eye, Copy, Edit3, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { MODEL_PROFILES, generateModelDescription } from '../data/modelProfiles';
import { getAllModelProfiles, saveModelProfile, deleteModelProfile } from '../lib/db';
import { useStore, generateWithOllama } from '../store/useStore';
import type { ModelProfile } from '../types';

// ─── Model Card Component ─────────────────────────────────────────────────────
const ModelCard: React.FC<{
  model: ModelProfile;
  onEdit: (m: ModelProfile) => void;
  onDelete: (id: string) => void;
  onDuplicate: (m: ModelProfile) => void;
}> = ({ model, onEdit, onDelete, onDuplicate }) => (
  <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4 hover:border-white/10 transition-all group">
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500/30 to-pink-500/30 border border-violet-500/30 flex items-center justify-center">
        <User className="w-5 h-5 text-violet-400" />
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onDuplicate(model)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white" title="Duplicate">
          <Copy className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onEdit(model)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white" title="Edit">
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        {model.isCustom && (
          <button onClick={() => onDelete(model.id)} className="p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400" title="Delete">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
    <div className="text-sm font-semibold text-white">{model.name}</div>
    <div className="text-xs text-slate-500 mb-2">{model.ethnicity}, {model.age}y · {model.height}</div>
    <div className="space-y-1">
      <div className="text-xs text-slate-400"><span className="text-slate-600">Skin:</span> {model.skinTone}</div>
      <div className="text-xs text-slate-400"><span className="text-slate-600">Hair:</span> {model.hairColor} {model.hairLength}</div>
      <div className="text-xs text-slate-400"><span className="text-slate-600">Eyes:</span> {model.eyeColor}</div>
    </div>
    <div className="mt-3 flex flex-wrap gap-1">
      {model.traits.slice(0, 2).map(t => (
        <span key={t} className="text-xs px-2 py-0.5 bg-violet-500/10 text-violet-400 rounded-full">{t}</span>
      ))}
    </div>
    {model.isCustom && (
      <div className="mt-2">
        <span className="text-xs px-2 py-0.5 bg-green-500/10 text-green-400 rounded-full">Custom</span>
      </div>
    )}
  </div>
);

// ─── Profile Form Component ────────────────────────────────────────────────────
const ETHNICITIES = ['Italian', 'French', 'Spanish', 'German', 'Nordic', 'Russian', 'Eastern European',
  'Japanese', 'Korean', 'Chinese', 'Vietnamese', 'Filipino', 'Thai', 'Indian (North)', 'Indian (South)',
  'Pakistani', 'Bengali', 'Sri Lankan', 'Lebanese', 'Egyptian', 'Moroccan', 'Persian/Iranian',
  'West African', 'East African', 'South African', 'Nigerian', 'Kenyan', 'Ethiopian',
  'Brazilian', 'Colombian', 'Venezuelan', 'Argentine', 'Mexican', 'Peruvian', 'Cuban',
  'African-American', 'Latina', 'Mixed Heritage', 'Turkish', 'Greek', 'Israeli'];

const HAIR_COLORS = ['Jet black', 'Dark brown', 'Chocolate brown', 'Chestnut', 'Auburn', 'Red', 'Strawberry blonde', 'Dark blonde', 'Golden blonde', 'Platinum blonde', 'Ash blonde', 'Silver', 'White', 'Blue-black', 'Natural black'];
const HAIR_LENGTHS = ['Very short (pixie)', 'Short (ear length)', 'Chin length', 'Shoulder length', 'Mid-length', 'Long (past shoulders)', 'Very long (mid-back)', 'Waist length'];
const HAIR_TEXTURES = ['Silky straight', 'Fine and straight', 'Slightly wavy', 'Wavy', 'Loose curls', 'Curly', 'Tight curls', 'Coily', 'Natural 4C', 'Natural 3C', 'Thick and straight'];
const EYE_COLORS = ['Very dark brown', 'Dark brown', 'Warm brown', 'Honey-brown', 'Hazel-brown', 'Hazel-green', 'Light hazel', 'Green', 'Blue-green', 'Blue', 'Light blue', 'Ice blue', 'Grey-blue', 'Steel grey', 'Amber'];
const BODY_TYPES = ['Petite and slender', 'Slender and lean', 'Athletic and toned', 'Feminine and proportional', 'Hourglass figure', 'Curvaceous hourglass', 'Full hourglass', 'Tall and slender', 'Long-limbed athletic', 'Statuesque', 'Petite with curves'];
const FACE_SHAPES = ['Oval', 'Round', 'Heart', 'Square', 'Diamond', 'Long', 'V-shaped'];
const SKIN_TONES = ['Porcelain fair', 'Fair Nordic', 'Light with cool undertones', 'Light warm', 'Light beige', 'Light olive', 'Medium warm', 'Warm olive', 'Golden tan', 'Warm bronze', 'Warm honey', 'Medium tan', 'Rich tan', 'Caramel', 'Warm medium-dark', 'Rich brown', 'Deep chocolate', 'Rich mahogany', 'Ebony', 'Blue-black rich'];
const MODELING_STYLES = ['High fashion runway', 'Editorial', 'Commercial', 'Lifestyle', 'Beauty', 'Athleisure', 'Bridal', 'Cultural/Traditional', 'Plus-inclusive editorial', 'International luxury brand'];

const emptyProfile = (): Omit<ModelProfile, 'createdAt' | 'updatedAt'> => ({
  id: uuidv4(),
  name: '',
  age: 23,
  ethnicity: '',
  nationality: '',
  faceShape: 'Oval',
  eyeColor: '',
  eyeShape: 'Almond',
  eyebrows: 'Defined, natural arch',
  noseType: 'Refined and harmonious',
  lipsType: 'Full and defined',
  cheekbones: 'High and beautifully prominent',
  jawline: 'Feminine and defined',
  skinTone: '',
  skinTexture: 'Smooth and luminous',
  hairColor: '',
  hairLength: '',
  hairTexture: '',
  hairStyle: '',
  height: "5'7\"",
  bodyType: '',
  waist: 'Defined',
  hips: 'Gently curved',
  freckles: false,
  moles: '',
  tattoos: 'None',
  piercings: 'Ear lobes',
  traits: [],
  modelingStyle: '',
  makeupStyle: 'Natural to editorial',
  makeupIntensity: 'Medium',
  isCustom: true,
});

const ProfileForm: React.FC<{
  initial?: ModelProfile;
  onSave: (profile: ModelProfile) => void;
  onCancel: () => void;
}> = ({ initial, onSave, onCancel }) => {
  const { settings, ollamaModels, fetchOllamaModels } = useStore();
  const [profile, setProfile] = useState<Omit<ModelProfile, 'createdAt' | 'updatedAt'>>(
    initial ? { ...initial } : emptyProfile()
  );
  const [generating, setGenerating] = useState(false);
  const [traitsInput, setTraitsInput] = useState(initial?.traits.join(', ') || '');
  const [preview, setPreview] = useState(initial?.fullDescription || '');

  useEffect(() => {
    if (ollamaModels.length === 0) fetchOllamaModels();
  }, []);

  const update = (field: keyof typeof profile, val: unknown) => {
    setProfile(p => ({ ...p, [field]: val }));
  };

  const randomize = (field: keyof typeof profile) => {
    const options: Record<string, string[]> = {
      ethnicity: ETHNICITIES,
      hairColor: HAIR_COLORS,
      hairLength: HAIR_LENGTHS,
      hairTexture: HAIR_TEXTURES,
      eyeColor: EYE_COLORS,
      bodyType: BODY_TYPES,
      faceShape: FACE_SHAPES,
      skinTone: SKIN_TONES,
      modelingStyle: MODELING_STYLES,
    };
    if (options[field as string]) {
      const arr = options[field as string];
      update(field, arr[Math.floor(Math.random() * arr.length)]);
    }
  };

  const generateFullProfileAI = async () => {
    const model = ollamaModels[0]?.name;
    const baseUrl = settings?.ollamaBaseUrl || 'http://localhost:11434';
    if (!model) {
      toast.error('No Ollama models available. Please check Settings.');
      return;
    }
    setGenerating(true);
    try {
      const systemPrompt = `You are a fashion model profile generator. Generate unique, realistic model profiles for fashion photosets. Never use real names or reference real people. Output valid JSON only.`;
      const userPrompt = `Generate a unique female fashion model profile. Return ONLY a JSON object with these exact fields:
{
  "name": "fictional name (no real celebrities)",
  "age": number between 20-32,
  "ethnicity": "one of: ${ETHNICITIES.slice(0, 20).join(', ')}",
  "nationality": "country name",
  "faceShape": "one of: ${FACE_SHAPES.join(', ')}",
  "eyeColor": "one of: ${EYE_COLORS.slice(0, 8).join(', ')}",
  "eyeShape": "descriptive eye shape",
  "skinTone": "one of: ${SKIN_TONES.slice(0, 10).join(', ')}",
  "hairColor": "one of: ${HAIR_COLORS.slice(0, 8).join(', ')}",
  "hairLength": "one of: ${HAIR_LENGTHS.slice(0, 5).join(', ')}",
  "hairTexture": "one of: ${HAIR_TEXTURES.slice(0, 6).join(', ')}",
  "hairStyle": "specific style description",
  "bodyType": "one of: ${BODY_TYPES.slice(0, 6).join(', ')}",
  "height": "height like 5'7\"",
  "traits": ["trait1", "trait2", "trait3"],
  "modelingStyle": "one of: ${MODELING_STYLES.slice(0, 5).join(', ')}",
  "makeupStyle": "makeup description",
  "makeupIntensity": "Light/Medium/Full"
}`;

      const response = await generateWithOllama(userPrompt, systemPrompt, model, baseUrl);
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON in response');
      const generated = JSON.parse(jsonMatch[0]);

      setProfile(p => ({
        ...p,
        ...generated,
        id: p.id,
        isCustom: true,
        nationality: generated.nationality || generated.ethnicity,
        eyebrows: 'Defined, natural arch',
        noseType: 'Refined and harmonious',
        lipsType: 'Full and defined',
        cheekbones: 'High and beautifully prominent',
        jawline: 'Feminine and defined',
        skinTexture: 'Smooth and luminous',
        waist: 'Defined',
        hips: 'Gently curved',
        freckles: false,
        moles: 'Natural beauty marks',
        tattoos: 'None',
        piercings: 'Ear lobes',
      }));
      setTraitsInput(Array.isArray(generated.traits) ? generated.traits.join(', ') : '');
      toast.success('Profile generated with AI!');
    } catch (err) {
      toast.error('AI generation failed. Please try again.');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const generatePreview = () => {
    const fullProfile = {
      ...profile,
      traits: traitsInput.split(',').map(t => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as ModelProfile;
    setPreview(generateModelDescription(fullProfile));
  };

  const handleSave = () => {
    if (!profile.name || !profile.ethnicity || !profile.skinTone) {
      toast.error('Please fill in Name, Ethnicity, and Skin Tone');
      return;
    }
    const traits = traitsInput.split(',').map(t => t.trim()).filter(Boolean);
    const fullProfile: ModelProfile = {
      ...profile,
      traits,
      fullDescription: preview || generateModelDescription({ ...profile, traits, createdAt: '', updatedAt: '' } as ModelProfile),
      createdAt: initial?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSave(fullProfile);
  };

  const SelectField: React.FC<{ label: string; field: keyof typeof profile; options: string[]; canRandom?: boolean }> = ({
    label, field, options, canRandom = true
  }) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-xs text-slate-400">{label}</label>
        {canRandom && (
          <button onClick={() => randomize(field)} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
            <Shuffle className="w-3 h-3" />
          </button>
        )}
      </div>
      <select
        value={String(profile[field] || '')}
        onChange={e => update(field, e.target.value)}
        className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
      >
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const TextField: React.FC<{ label: string; field: keyof typeof profile; placeholder?: string }> = ({
    label, field, placeholder
  }) => (
    <div className="space-y-1">
      <label className="text-xs text-slate-400">{label}</label>
      <input
        type="text"
        value={String(profile[field] || '')}
        onChange={e => update(field, e.target.value)}
        placeholder={placeholder}
        className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-start justify-center p-4 py-8">
        <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-white/5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {initial ? 'Edit Model Profile' : 'Create Model Profile'}
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">Build a unique fashion model identity</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={generateFullProfileAI}
                disabled={generating}
                className="flex items-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating...' : 'AI Generate'}
              </button>
              <button onClick={onCancel} className="p-2 rounded-lg hover:bg-white/5 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-400 text-xs flex items-center justify-center font-bold">1</span>
                Basic Information
              </h3>
              <TextField label="Model Name (Fictional)" field="name" placeholder="e.g. Aria Valentino" />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Age</label>
                  <input
                    type="number" min={18} max={45}
                    value={profile.age}
                    onChange={e => update('age', parseInt(e.target.value))}
                    className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <TextField label="Height" field="height" placeholder="5'7&quot;" />
              </div>
              <SelectField label="Ethnicity" field="ethnicity" options={ETHNICITIES} />
              <TextField label="Nationality" field="nationality" placeholder="e.g. Italian" />
            </div>

            {/* Facial Features */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-pink-500/20 text-pink-400 text-xs flex items-center justify-center font-bold">2</span>
                Facial Features
              </h3>
              <SelectField label="Face Shape" field="faceShape" options={FACE_SHAPES} />
              <SelectField label="Eye Color" field="eyeColor" options={EYE_COLORS} />
              <TextField label="Eye Shape" field="eyeShape" placeholder="e.g. Almond, Wide almond" />
              <SelectField label="Skin Tone" field="skinTone" options={SKIN_TONES} />
              <TextField label="Skin Texture" field="skinTexture" placeholder="e.g. Smooth and luminous" />
            </div>

            {/* Hair */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">3</span>
                Hair
              </h3>
              <SelectField label="Hair Color" field="hairColor" options={HAIR_COLORS} />
              <SelectField label="Hair Length" field="hairLength" options={HAIR_LENGTHS} />
              <SelectField label="Hair Texture" field="hairTexture" options={HAIR_TEXTURES} />
              <TextField label="Hair Style" field="hairStyle" placeholder="e.g. Loose waves, Sleek straight" />
            </div>

            {/* Body & Style */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-green-500/20 text-green-400 text-xs flex items-center justify-center font-bold">4</span>
                Body & Modeling Style
              </h3>
              <SelectField label="Body Type" field="bodyType" options={BODY_TYPES} />
              <SelectField label="Modeling Style" field="modelingStyle" options={MODELING_STYLES} />
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Personality Traits (comma separated)</label>
                <input
                  type="text"
                  value={traitsInput}
                  onChange={e => setTraitsInput(e.target.value)}
                  placeholder="e.g. elegant, fierce, playful, mysterious"
                  className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <TextField label="Makeup Style" field="makeupStyle" placeholder="e.g. Bold eyes, nude lip" />
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Makeup Intensity</label>
                <select
                  value={String(profile.makeupIntensity)}
                  onChange={e => update('makeupIntensity', e.target.value)}
                  className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                >
                  {['Light', 'Light to medium', 'Medium', 'Medium to full', 'Full editorial', 'Full glam'].map(o => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="px-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Eye className="w-4 h-4 text-slate-400" />
                Profile Preview
              </h3>
              <button onClick={generatePreview} className="text-xs text-violet-400 hover:text-violet-300">
                Generate Preview
              </button>
            </div>
            <div className="bg-slate-800 rounded-xl p-4 text-sm text-slate-300 leading-relaxed min-h-16 font-mono text-xs">
              {preview || <span className="text-slate-600 italic">Click "Generate Preview" to see full profile description...</span>}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 px-5 py-4 border-t border-white/5">
            <button onClick={onCancel} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">
              Cancel
            </button>
            <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Model Builder ────────────────────────────────────────────────────────
export const ModelBuilder: React.FC = () => {
  const { modelProfiles, setModelProfiles } = useStore();
  const [customProfiles, setCustomProfiles] = useState<ModelProfile[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ModelProfile | undefined>();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'library' | 'custom'>('library');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const saved = await getAllModelProfiles();
      const custom = saved.filter(p => p.isCustom);
      setCustomProfiles(custom);
      setModelProfiles([...MODEL_PROFILES, ...custom]);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (profile: ModelProfile) => {
    try {
      await saveModelProfile(profile);
      await loadProfiles();
      setShowForm(false);
      setEditingProfile(undefined);
      toast.success('Model profile saved!');
    } catch {
      toast.error('Failed to save profile');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this model profile?')) return;
    try {
      await deleteModelProfile(id);
      await loadProfiles();
      toast.success('Profile deleted');
    } catch {
      toast.error('Failed to delete profile');
    }
  };

  const handleDuplicate = (model: ModelProfile) => {
    const dup = {
      ...model,
      id: uuidv4(),
      name: `${model.name} (Copy)`,
      isCustom: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingProfile(dup);
    setShowForm(true);
  };

  const displayed = (tab === 'library' ? MODEL_PROFILES : customProfiles).filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.ethnicity.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <User className="w-6 h-6 text-violet-400" />
            Model Builder
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {MODEL_PROFILES.length}+ preset profiles · Create unlimited custom models with AI
          </p>
        </div>
        <button
          onClick={() => { setEditingProfile(undefined); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg"
        >
          <Plus className="w-4 h-4" />
          New Profile
        </button>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-5">
        <div className="flex bg-slate-800 rounded-lg p-1">
          <button
            onClick={() => setTab('library')}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'library' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Preset Library ({MODEL_PROFILES.length})
          </button>
          <button
            onClick={() => setTab('custom')}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'custom' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Custom ({customProfiles.length})
          </button>
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or ethnicity..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-white/5 rounded-lg text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-16"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16">
          <User className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500">{tab === 'custom' ? 'No custom profiles yet. Create one!' : 'No results found.'}</p>
          {tab === 'custom' && (
            <button onClick={() => setShowForm(true)} className="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">
              Create Profile
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {displayed.map(model => (
            <ModelCard
              key={model.id}
              model={model}
              onEdit={m => { setEditingProfile(m); setShowForm(true); }}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <ProfileForm
          initial={editingProfile}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingProfile(undefined); }}
        />
      )}
    </div>
  );
};
