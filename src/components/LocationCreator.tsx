/**
 * Location Creator — Design shooting locations
 */

import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Sparkles, Save, X, Search, Shuffle, Trash2, Edit3, Copy } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { getAllLocations, saveLocation, deleteLocation } from '../lib/db';
import { useStore, generateWithOllama } from '../store/useStore';
import type { Location, LocationType } from '../types';

const PRESET_LOCATIONS: Location[] = [
  { id: 'loc-001', name: 'Sunlit Bedroom', type: 'interior', category: 'bedroom', setting: 'A luxuriously appointed bedroom with floor-to-ceiling windows, crisp white linen bedding, and soft morning light streaming through sheer curtains', architecture: 'Contemporary luxury', surfaces: ['bed', 'window ledge', 'vanity', 'chaise lounge', 'hardwood floor'], props: ['fresh flowers', 'books', 'candles', 'coffee cup'], atmosphere: 'Intimate, warm, peaceful morning', lightingType: 'Natural window light', lightingDirection: 'Side (window left)', lightingQuality: 'Soft and diffused', lightingColor: 'Warm golden morning', timeOfDay: 'Morning 7-9am', fullDescription: 'A beautifully appointed luxury bedroom bathed in warm morning light from floor-to-ceiling windows. Crisp white linen bedding, natural wood furniture, and delicate sheer curtains create a serene, intimate atmosphere perfect for lifestyle and intimate fashion photography.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-002', name: 'Modern White Studio', type: 'interior', category: 'studio', setting: 'A professional photography studio with seamless white background, controlled studio lighting, polished concrete floor', architecture: 'Minimalist industrial', surfaces: ['white seamless', 'floor', 'posing platform'], props: ['reflectors', 'minimal props'], atmosphere: 'Clean, professional, controlled', lightingType: 'Studio softbox lighting', lightingDirection: 'Front and 45-degree fill', lightingQuality: 'Soft and even', lightingColor: 'Neutral daylight-balanced', fullDescription: 'A professional fashion photography studio with seamless white cyclorama background, polished concrete floor, and perfectly controlled studio lighting. Ideal for editorial and commercial work where the focus is entirely on the outfit and model.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-003', name: 'Urban Rooftop', type: 'exterior', category: 'rooftop', setting: 'A stylish city rooftop terrace with weathered concrete, city skyline views, and gravel surface. Modern geometric planters with greenery.', architecture: 'Urban industrial', surfaces: ['concrete', 'rooftop railing', 'planter edges', 'rooftop steps'], props: ['city skyline', 'city lights', 'geometric planters', 'architectural elements'], atmosphere: 'Urban sophisticated, aspirational, cinematic', lightingType: 'Natural sky light', lightingDirection: 'Overhead with horizon backlight', lightingQuality: 'Dynamic natural', lightingColor: 'Golden hour amber to blue hour cool', timeOfDay: 'Golden hour to blue hour', fullDescription: 'A dramatic urban rooftop setting with raw concrete textures, sweeping city skyline views, and the dynamic lighting of golden hour transitioning to blue hour. Perfect for editorial fashion with an urban, aspirational mood.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-004', name: 'Botanical Garden', type: 'exterior', category: 'garden', setting: 'A lush botanical garden with manicured flower beds, winding stone pathways, ornate iron benches, and a Victorian-style greenhouse', architecture: 'Victorian botanical', surfaces: ['garden bench', 'stone path', 'garden wall', 'greenhouse steps', 'grass'], props: ['flowers', 'foliage', 'ornate bench', 'iron fence', 'water feature'], atmosphere: 'Romantic, natural, feminine, timeless', lightingType: 'Filtered natural light', lightingDirection: 'Dappled from overhead canopy', lightingQuality: 'Soft and dappled', lightingColor: 'Warm natural green-filtered', timeOfDay: 'Midmorning or late afternoon', fullDescription: 'A romantic Victorian botanical garden with manicured flower beds in full bloom, winding stone paths, and a gorgeous glass greenhouse as backdrop. Dappled light through the canopy creates a painterly, dreamy atmosphere.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-005', name: 'Industrial Loft', type: 'interior', category: 'loft', setting: 'A converted industrial loft with exposed brick walls, steel beam ceiling, original hardwood floors, large steel-framed windows', architecture: 'Industrial conversion', surfaces: ['brick wall', 'wooden beam', 'hardwood floor', 'window ledge', 'concrete pillar'], props: ['vintage furniture', 'hanging lights', 'raw textures', 'industrial details'], atmosphere: 'Edgy, raw, artsy, creative', lightingType: 'Mixed natural and industrial', lightingDirection: 'Side (large windows)', lightingQuality: 'Hard natural with industrial warmth', lightingColor: 'Mixed warm-cool contrast', fullDescription: 'A dramatic converted industrial loft space with exposed red brick, original steel beams, massive steel-framed windows, and reclaimed hardwood floors. The mix of raw industrial texture and creative atmosphere makes it perfect for edgy editorial and artistic fashion photography.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-006', name: 'Luxury Hotel Suite', type: 'interior', category: 'hotel', setting: 'A five-star hotel suite with opulent furnishings, marble floors, floor-to-ceiling windows overlooking city, and custom art pieces', architecture: 'Contemporary luxury', surfaces: ['king bed', 'marble floor', 'window seat', 'balcony', 'chaise lounge'], props: ['champagne', 'fresh roses', 'luxury amenities', 'city view', 'statement lighting'], atmosphere: 'Opulent, exclusive, aspirational, glamorous', lightingType: 'Mixed luxury interior and city view', lightingDirection: 'Window backlight with warm interior fill', lightingQuality: 'Dramatic contrast', lightingColor: 'Warm interior vs cool city light', fullDescription: 'An ultra-luxurious hotel penthouse suite featuring marble floors, bespoke furnishings, and panoramic city views through floor-to-ceiling windows. The interplay of warm interior lighting and the glittering city backdrop creates stunning cinematic contrast.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-007', name: 'Desert Landscape', type: 'exterior', category: 'desert', setting: 'Vast golden sand dunes with wind-sculpted patterns, distant rock formations, endless horizon and clear sky', architecture: 'Natural landscape', surfaces: ['sand dune', 'flat desert floor', 'rock formation', 'dune crest'], props: ['desert wind', 'sand patterns', 'distant mountains', 'clear sky'], atmosphere: 'Vast, free, elemental, dramatic', lightingType: 'Intense natural desert sun', lightingDirection: 'Low angle side light (golden hour)', lightingQuality: 'Warm directional, dramatic shadows', lightingColor: 'Golden amber and deep shadow', timeOfDay: 'Golden hour or dramatic midday', fullDescription: 'Breathtaking desert landscape with rolling golden sand dunes sculpted by wind, dramatic shadows, and an infinite horizon. The warm golden light at golden hour transforms the sand into liquid gold, creating one of the most cinematic natural settings for fashion photography.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-008', name: 'Parisian Café', type: 'interior', category: 'café', setting: 'A charming Parisian-style café with marble bistro tables, rattan chairs, mirrored walls, vintage tile floor, and large windows overlooking a cobblestone street', architecture: 'Belle Époque Parisian', surfaces: ['bistro table', 'window seat', 'bar counter', 'tile floor', 'wicker chair'], props: ['coffee cup', 'croissant', 'fresh flowers', 'books', 'window view', 'mirrors'], atmosphere: 'Effortlessly chic, intellectual, romantic, Parisian', lightingType: 'Natural window light with warm interior', lightingDirection: 'Front window, diffused', lightingQuality: 'Soft natural with warm ambient', lightingColor: 'Warm with natural daylight accents', fullDescription: 'A quintessential Parisian café straight from the Belle Époque era. Marble bistro tables, rattan chairs, antique mirrored walls, and vintage mosaic floor create the perfect backdrop for effortlessly chic fashion photography. Large windows flood the space with diffused Parisian light.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-009', name: 'Mountain Forest', type: 'exterior', category: 'forest', setting: 'Ancient mountain forest with towering pine trees, moss-covered ground, filtered light through canopy, and misty atmosphere', architecture: 'Natural ancient forest', surfaces: ['forest floor', 'fallen log', 'mossy rock', 'tree trunk', 'forest path'], props: ['ancient trees', 'forest mist', 'dappled light', 'moss', 'wildflowers'], atmosphere: 'Ethereal, magical, mysterious, ancient', lightingType: 'Filtered natural forest light', lightingDirection: 'Overhead dappled through canopy', lightingQuality: 'Soft and mystical with light rays', lightingColor: 'Cool green-filtered with golden rays', timeOfDay: 'Early morning (mist) or midday (rays)', fullDescription: 'A primeval mountain forest with ancient towering pines, a carpet of moss and wildflowers, and mystical light filtering through the high canopy. Morning mist creates an ethereal atmosphere while golden light rays pierce the canopy, creating magical photographic moments.', createdAt: new Date().toISOString(), isCustom: false },
  { id: 'loc-010', name: 'Private Beach', type: 'exterior', category: 'beach', setting: 'A pristine private beach with white sand, crystal turquoise water, natural palm shade, and dramatic cloud formations', architecture: 'Coastal natural', surfaces: ['white sand', 'water edge', 'palm trunk', 'beach towel setup', 'dune grass'], props: ['crystal sea', 'palm trees', 'waves', 'sea shells', 'natural driftwood'], atmosphere: 'Luxurious, free, sun-kissed, joyful', lightingType: 'Tropical natural sun', lightingDirection: 'Various — overhead and golden angle', lightingQuality: 'Bright and dynamic coastal light', lightingColor: 'Warm golden and brilliant white', timeOfDay: 'Morning, golden hour, or blue hour', fullDescription: 'An exclusive private beach setting with pristine white sand, crystal clear turquoise water, and dramatic tropical skies. The brilliant coastal light, warm sand, and natural setting create perfect conditions for beach fashion and lifestyle photography.', createdAt: new Date().toISOString(), isCustom: false },
];

const LOCATION_CATEGORIES: Record<LocationType, string[]> = {
  interior: ['bedroom', 'studio', 'loft', 'hotel', 'café', 'library', 'gallery', 'mansion', 'spa', 'kitchen', 'bathroom', 'living room', 'hallway', 'staircase'],
  exterior: ['garden', 'park', 'street', 'rooftop', 'beach', 'forest', 'desert', 'mountain', 'countryside', 'urban alley', 'bridge', 'plaza', 'vineyard', 'cliffside'],
};

const LIGHTING_TYPES = ['Natural daylight', 'Natural window light', 'Golden hour sunlight', 'Blue hour', 'Studio softbox', 'Candlelight', 'Fireplace glow', 'Neon lights', 'Mixed natural and artificial', 'Moonlight', 'Overcast diffused'];
const LIGHTING_QUALITIES = ['Soft and diffused', 'Hard and directional', 'Dramatic contrast', 'Even and flat', 'Dappled', 'Backlit halo', 'Soft ambient', 'Moody and low-key', 'Bright high-key'];
const LIGHTING_COLORS = ['Warm golden', 'Cool blue', 'Neutral daylight', 'Warm amber', 'Cool silver moonlight', 'Mixed warm-cool', 'Green-filtered forest', 'Deep warm shadows', 'Brilliant white', 'Rose-tinted sunset'];

const LocationCard: React.FC<{
  location: Location;
  onEdit: (l: Location) => void;
  onDelete: (id: string) => void;
  onDuplicate: (l: Location) => void;
}> = ({ location, onEdit, onDelete, onDuplicate }) => (
  <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4 hover:border-white/10 transition-all group">
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-orange-500/20 flex items-center justify-center">
        <MapPin className="w-5 h-5 text-orange-400" />
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onDuplicate(location)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"><Copy className="w-3.5 h-3.5" /></button>
        <button onClick={() => onEdit(location)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"><Edit3 className="w-3.5 h-3.5" /></button>
        {location.isCustom && <button onClick={() => onDelete(location.id)} className="p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>}
      </div>
    </div>
    <div className="text-sm font-semibold text-white">{location.name}</div>
    <div className="text-xs text-slate-500 mb-2 capitalize">{location.type} · {location.category}</div>
    <div className="space-y-1">
      <div className="text-xs text-slate-400"><span className="text-slate-600">Lighting:</span> {location.lightingType}</div>
      <div className="text-xs text-slate-400"><span className="text-slate-600">Mood:</span> {location.atmosphere?.slice(0, 40)}</div>
    </div>
    {location.isCustom && <span className="mt-2 inline-block text-xs px-2 py-0.5 bg-orange-500/10 text-orange-400 rounded-full">Custom</span>}
  </div>
);

const LocationForm: React.FC<{ initial?: Location; onSave: (l: Location) => void; onCancel: () => void }> = ({ initial, onSave, onCancel }) => {
  const { settings, ollamaModels, fetchOllamaModels } = useStore();
  const [name, setName] = useState(initial?.name || '');
  const [type, setType] = useState<LocationType>(initial?.type || 'interior');
  const [category, setCategory] = useState(initial?.category || '');
  const [setting, setSetting] = useState(initial?.setting || '');
  const [architecture, setArchitecture] = useState(initial?.architecture || '');
  const [surfaces, setSurfaces] = useState(initial?.surfaces.join(', ') || '');
  const [props, setProps] = useState(initial?.props.join(', ') || '');
  const [atmosphere, setAtmosphere] = useState(initial?.atmosphere || '');
  const [lightingType, setLightingType] = useState(initial?.lightingType || '');
  const [lightingDirection, setLightingDirection] = useState(initial?.lightingDirection || 'Side');
  const [lightingQuality, setLightingQuality] = useState(initial?.lightingQuality || '');
  const [lightingColor, setLightingColor] = useState(initial?.lightingColor || '');
  const [timeOfDay, setTimeOfDay] = useState(initial?.timeOfDay || '');
  const [preview, setPreview] = useState(initial?.fullDescription || '');
  const [generating, setGenerating] = useState(false);

  useEffect(() => { if (ollamaModels.length === 0) fetchOllamaModels(); }, []);

  const generateAI = async () => {
    const aiModel = ollamaModels[0]?.name;
    if (!aiModel) { toast.error('No Ollama model'); return; }
    setGenerating(true);
    try {
      const system = 'You are an expert location designer for fashion photography. Generate detailed locations. Return JSON only.';
      const user = `Generate a detailed fashion photography location. Type: ${type}, Category: ${category || 'any'}. Return JSON:
{
  "name": "location name",
  "setting": "detailed setting description",
  "architecture": "architectural style",
  "surfaces": ["surface1", "surface2", "surface3"],
  "props": ["prop1", "prop2", "prop3"],
  "atmosphere": "mood/atmosphere description",
  "lightingType": "type of lighting",
  "lightingDirection": "direction",
  "lightingQuality": "quality",
  "lightingColor": "color temperature"
}`;
      const response = await generateWithOllama(user, system, aiModel, settings?.ollamaBaseUrl);
      const json = JSON.parse(response.match(/\{[\s\S]*\}/)?.[0] || '{}');
      if (json.name) setName(json.name);
      if (json.setting) setSetting(json.setting);
      if (json.architecture) setArchitecture(json.architecture);
      if (json.surfaces) setSurfaces(json.surfaces.join(', '));
      if (json.props) setProps(json.props.join(', '));
      if (json.atmosphere) setAtmosphere(json.atmosphere);
      if (json.lightingType) setLightingType(json.lightingType);
      if (json.lightingDirection) setLightingDirection(json.lightingDirection);
      if (json.lightingQuality) setLightingQuality(json.lightingQuality);
      if (json.lightingColor) setLightingColor(json.lightingColor);
      toast.success('Location generated!');
    } catch { toast.error('AI generation failed'); } finally { setGenerating(false); }
  };

  const buildPreview = () => {
    const desc = `${name} (${type} - ${category}): ${setting} Architecture: ${architecture}. Available surfaces: ${surfaces}. Props and features: ${props}. Atmosphere: ${atmosphere}. Lighting: ${lightingType} from ${lightingDirection}, ${lightingQuality} quality with ${lightingColor} tones.${timeOfDay ? ` Best time: ${timeOfDay}.` : ''}`;
    setPreview(desc);
  };

  const handleSave = () => {
    if (!name || !setting) { toast.error('Please fill Name and Setting'); return; }
    const location: Location = {
      id: initial?.id || uuidv4(), name, type, category,
      setting, architecture, surfaces: surfaces.split(',').map(s => s.trim()).filter(Boolean),
      props: props.split(',').map(p => p.trim()).filter(Boolean), atmosphere,
      lightingType, lightingDirection, lightingQuality, lightingColor, timeOfDay,
      fullDescription: preview, createdAt: initial?.createdAt || new Date().toISOString(), isCustom: true,
    };
    onSave(location);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-start justify-center p-4 py-8">
        <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-3xl">
          <div className="flex items-center justify-between p-5 border-b border-white/5">
            <h2 className="text-lg font-semibold text-white">{initial ? 'Edit Location' : 'Create Location'}</h2>
            <div className="flex gap-2">
              <button onClick={generateAI} disabled={generating} className="flex items-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm rounded-lg"><Sparkles className="w-4 h-4" />{generating ? 'Generating...' : 'AI Generate'}</button>
              <button onClick={onCancel} className="p-2 rounded-lg hover:bg-white/5 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Location Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sunlit Luxury Bedroom" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Type</label>
                <div className="flex gap-2">
                  {(['interior', 'exterior'] as LocationType[]).map(t => (
                    <button key={t} onClick={() => { setType(t); setCategory(''); }} className={`flex-1 py-2 text-sm rounded-lg capitalize transition-colors ${type === t ? 'bg-violet-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'}`}>{t}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="text-xs text-slate-400">Category</label>
                  <button onClick={() => { const cats = LOCATION_CATEGORIES[type]; setCategory(cats[Math.floor(Math.random() * cats.length)]); }} className="text-violet-400"><Shuffle className="w-3 h-3" /></button>
                </div>
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select category...</option>
                  {LOCATION_CATEGORIES[type].map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Architectural Style</label>
                <input value={architecture} onChange={e => setArchitecture(e.target.value)} placeholder="e.g. Art Deco, Minimalist" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Setting Description</label>
              <textarea value={setting} onChange={e => setSetting(e.target.value)} placeholder="Describe the location in detail..." rows={3} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Available Surfaces (comma separated)</label>
                <input value={surfaces} onChange={e => setSurfaces(e.target.value)} placeholder="bed, window, chair, floor..." className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Props & Features (comma separated)</label>
                <input value={props} onChange={e => setProps(e.target.value)} placeholder="flowers, books, candles..." className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Atmosphere & Mood</label>
              <input value={atmosphere} onChange={e => setAtmosphere(e.target.value)} placeholder="e.g. Warm, intimate, peaceful morning atmosphere" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between"><label className="text-xs text-slate-400">Lighting Type</label><button onClick={() => setLightingType(LIGHTING_TYPES[Math.floor(Math.random() * LIGHTING_TYPES.length)])} className="text-violet-400"><Shuffle className="w-3 h-3" /></button></div>
                <select value={lightingType} onChange={e => setLightingType(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select...</option>
                  {LIGHTING_TYPES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Lighting Direction</label>
                <select value={lightingDirection} onChange={e => setLightingDirection(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  {['Front', 'Side (Left)', 'Side (Right)', 'Backlit', 'Overhead', '45-degree', 'Wraparound', 'Rim light', 'Multiple directions'].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between"><label className="text-xs text-slate-400">Lighting Quality</label><button onClick={() => setLightingQuality(LIGHTING_QUALITIES[Math.floor(Math.random() * LIGHTING_QUALITIES.length)])} className="text-violet-400"><Shuffle className="w-3 h-3" /></button></div>
                <select value={lightingQuality} onChange={e => setLightingQuality(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select...</option>
                  {LIGHTING_QUALITIES.map(q => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between"><label className="text-xs text-slate-400">Lighting Color</label><button onClick={() => setLightingColor(LIGHTING_COLORS[Math.floor(Math.random() * LIGHTING_COLORS.length)])} className="text-violet-400"><Shuffle className="w-3 h-3" /></button></div>
                <select value={lightingColor} onChange={e => setLightingColor(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select...</option>
                  {LIGHTING_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            {type === 'exterior' && (
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Best Time of Day</label>
                <input value={timeOfDay} onChange={e => setTimeOfDay(e.target.value)} placeholder="e.g. Golden hour, Early morning" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
            )}
            <div>
              <div className="flex justify-between mb-1"><label className="text-xs text-slate-400">Full Description Preview</label><button onClick={buildPreview} className="text-xs text-violet-400">Generate Preview</button></div>
              <div className="bg-slate-800 rounded-xl p-3 text-xs text-slate-300 font-mono min-h-12">{preview || <span className="text-slate-600 italic">Click "Generate Preview"...</span>}</div>
            </div>
          </div>
          <div className="flex justify-end gap-3 px-5 py-4 border-t border-white/5">
            <button onClick={onCancel} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">Cancel</button>
            <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg"><Save className="w-4 h-4" />Save Location</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LocationCreator: React.FC = () => {
  const [customLocations, setCustomLocations] = useState<Location[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | undefined>();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'library' | 'custom'>('library');
  const [typeFilter, setTypeFilter] = useState<'all' | 'interior' | 'exterior'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadLocations(); }, []);

  const loadLocations = async () => {
    setLoading(true);
    const saved = await getAllLocations();
    setCustomLocations(saved.filter(l => l.isCustom));
    setLoading(false);
  };

  const handleSave = async (location: Location) => {
    await saveLocation(location);
    await loadLocations();
    setShowForm(false);
    setEditingLocation(undefined);
    toast.success('Location saved!');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete location?')) return;
    await deleteLocation(id);
    await loadLocations();
    toast.success('Deleted');
  };

  const handleDuplicate = (location: Location) => {
    setEditingLocation({ ...location, id: uuidv4(), name: `${location.name} (Copy)`, isCustom: true, createdAt: new Date().toISOString() });
    setShowForm(true);
  };

  const baseList = tab === 'library' ? PRESET_LOCATIONS : customLocations;
  const displayed = baseList.filter(l => {
    if (typeFilter !== 'all' && l.type !== typeFilter) return false;
    return !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.category.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><MapPin className="w-6 h-6 text-orange-400" />Location Creator</h1>
          <p className="text-slate-400 text-sm mt-1">{PRESET_LOCATIONS.length} preset locations · Create unlimited custom locations</p>
        </div>
        <button onClick={() => { setEditingLocation(undefined); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg"><Plus className="w-4 h-4" />New Location</button>
      </div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex bg-slate-800 rounded-lg p-1">
          <button onClick={() => setTab('library')} className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'library' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>Preset Library ({PRESET_LOCATIONS.length})</button>
          <button onClick={() => setTab('custom')} className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'custom' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>Custom ({customLocations.length})</button>
        </div>
        <div className="flex bg-slate-800 rounded-lg p-1">
          {(['all', 'interior', 'exterior'] as const).map(f => <button key={f} onClick={() => setTypeFilter(f)} className={`px-3 py-2 text-sm rounded-md transition-colors capitalize ${typeFilter === f ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'}`}>{f}</button>)}
        </div>
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search locations..." className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-white/5 rounded-lg text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none" />
        </div>
      </div>
      {loading ? <div className="text-center py-16"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" /></div> : displayed.length === 0 ? (
        <div className="text-center py-16"><MapPin className="w-12 h-12 text-slate-600 mx-auto mb-3" /><p className="text-slate-500">{tab === 'custom' ? 'No custom locations. Create one!' : 'No results.'}</p></div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {displayed.map(location => <LocationCard key={location.id} location={location} onEdit={l => { setEditingLocation(l); setShowForm(true); }} onDelete={handleDelete} onDuplicate={handleDuplicate} />)}
        </div>
      )}
      {showForm && <LocationForm initial={editingLocation} onSave={handleSave} onCancel={() => { setShowForm(false); setEditingLocation(undefined); }} />}
    </div>
  );
};
