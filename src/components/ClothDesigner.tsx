/**
 * Cloth Designer — Create and manage outfit configurations
 * Supports pre-defined and AI-generated clothing with accessories
 */

import React, { useState, useEffect } from 'react';
import { Shirt, Plus, Sparkles, Save, X, Search, Shuffle, Eye, Trash2, Edit3, Copy } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { getAllOutfits, saveOutfit, deleteOutfit } from '../lib/db';
import { useStore, generateWithOllama } from '../store/useStore';
import type { Outfit, ClothingItem, Accessory, OutfitType } from '../types';

const OUTFIT_TYPES: OutfitType[] = ['top', 'bottom', 'full-dress', 'two-piece', 'traditional', 'custom'];

const PRESET_OUTFITS: Outfit[] = [
  { id: 'pre-001', name: 'Silk Evening Gown', theme: 'Evening/Glamour', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-001', name: 'Bias-cut silk gown', type: 'full-dress', style: 'bias-cut floor-length gown', fabric: 'liquid silk', color: 'deep emerald green', pattern: 'solid', fit: 'body-skimming', details: ['low back', 'spaghetti straps', 'side slit'], occasion: 'evening', states: ['fully-dressed', 'partially-open'], fullDescription: 'A stunning bias-cut floor-length gown in liquid silk emerald green, with a low draped back, delicate spaghetti straps, and a subtle side slit that reveals leg with movement.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-002', name: 'Power Blazer Set', theme: 'Professional/Power', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-002', name: 'Oversized blazer', type: 'top', style: 'oversized structured blazer', fabric: 'wool-blend', color: 'midnight navy', pattern: 'solid', fit: 'oversized-tailored', details: ['peak lapels', 'double-breasted', 'padded shoulders'], occasion: 'editorial', states: ['fully-dressed', 'jacket-open', 'jacket-removed'], fullDescription: 'A sharp midnight navy oversized blazer with peak lapels, double-breasted closure, and defined padded shoulders.', createdAt: new Date().toISOString(), isCustom: false },
    secondaryItem: { id: 'ci-003', name: 'Tailored trousers', type: 'bottom', style: 'high-waisted wide-leg trousers', fabric: 'crepe', color: 'midnight navy', pattern: 'solid', fit: 'wide-leg', details: ['high waist', 'pressed crease'], occasion: 'professional', states: ['fully-dressed'], fullDescription: 'Matching high-waisted wide-leg trousers in navy crepe.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-003', name: 'Boho Maxi Dress', theme: 'Bohemian', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-004', name: 'Floral boho maxi dress', type: 'full-dress', style: 'flowing boho maxi dress', fabric: 'chiffon', color: 'warm terracotta and cream', pattern: 'floral print', fit: 'flowy', details: ['tiered skirt', 'smocked waist', 'bell sleeves', 'v-neckline'], occasion: 'lifestyle', states: ['fully-dressed', 'partially-open'], fullDescription: 'A flowing boho maxi in printed chiffon with warm terracotta and cream florals, featuring a smocked waist and romantic tiered skirt.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-004', name: 'Silk Slip Dress', theme: 'Intimate/Boudoir', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-005', name: 'Satin slip dress', type: 'full-dress', style: 'bias-cut satin slip dress', fabric: 'charmeuse satin', color: 'champagne ivory', pattern: 'solid', fit: 'fitted-flowing', details: ['lace trim', 'adjustable straps', 'midi length'], occasion: 'intimate', states: ['fully-dressed', 'partially-open', 'casual-undone'], fullDescription: 'A delicate bias-cut charmeuse satin slip dress in champagne ivory with fine lace trim and adjustable straps.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-005', name: 'Denim & White Tee', theme: 'Casual/Lifestyle', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-006', name: 'White fitted tee', type: 'top', style: 'fitted white cotton t-shirt', fabric: 'organic cotton', color: 'white', pattern: 'solid', fit: 'fitted', details: ['crew neck', 'short sleeve'], occasion: 'casual', states: ['fully-dressed', 'removed-jacket'], fullDescription: 'A classic fitted white organic cotton crew-neck tee.', createdAt: new Date().toISOString(), isCustom: false },
    secondaryItem: { id: 'ci-007', name: 'High-waisted jeans', type: 'bottom', style: 'high-waisted straight-leg jeans', fabric: 'stretch denim', color: 'medium blue wash', pattern: 'solid', fit: 'straight-leg', details: ['high waist', 'raw hem'], occasion: 'casual', states: ['fully-dressed'], fullDescription: 'Classic high-waisted straight-leg jeans in medium blue wash.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-006', name: 'Silk Saree', theme: 'Cultural/Traditional', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-008', name: 'Kanjivaram silk saree', type: 'traditional', style: 'draped silk saree with blouse', fabric: 'Kanjivaram silk', color: 'royal blue with gold border', pattern: 'traditional temple border', fit: 'draped', details: ['zari border', 'pallu with intricate work', 'matching blouse'], occasion: 'cultural/traditional', states: ['fully-dressed'], fullDescription: 'A magnificent royal blue Kanjivaram silk saree with gold zari border and intricately worked pallu, paired with a matching blouse.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-007', name: 'Leather Jacket Look', theme: 'Street/Edgy', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-009', name: 'Moto leather jacket', type: 'top', style: 'fitted moto leather jacket', fabric: 'genuine leather', color: 'black', pattern: 'solid', fit: 'fitted', details: ['asymmetric zip', 'quilted panels', 'silver hardware'], occasion: 'street', states: ['fully-dressed', 'jacket-open', 'jacket-removed', 'jacket-draped-shoulder'], fullDescription: 'A classic fitted moto leather jacket in black with asymmetric silver zip and quilted shoulder panels.', createdAt: new Date().toISOString(), isCustom: false } },
  { id: 'pre-008', name: 'Summer Sundress', theme: 'Summer/Lifestyle', isCustom: false, createdAt: new Date().toISOString(), accessories: [],
    primaryItem: { id: 'ci-010', name: 'Linen sundress', type: 'full-dress', style: 'breezy linen sundress', fabric: 'linen', color: 'sage green', pattern: 'solid', fit: 'relaxed-fitted', details: ['spaghetti straps', 'a-line skirt', 'smocking at bust'], occasion: 'lifestyle', states: ['fully-dressed'], fullDescription: 'A breezy sage green linen sundress with delicate spaghetti straps, smocked bust, and flowing A-line skirt.', createdAt: new Date().toISOString(), isCustom: false } },
];

const FABRIC_OPTIONS = ['Silk', 'Satin', 'Chiffon', 'Organza', 'Velvet', 'Lace', 'Cotton', 'Linen', 'Denim', 'Leather', 'Suede', 'Wool', 'Cashmere', 'Jersey', 'Mesh', 'Tulle', 'Sequined', 'Brocade', 'Crepe', 'Charmeuse'];
const COLOR_OPTIONS = ['White', 'Ivory', 'Cream', 'Black', 'Charcoal', 'Navy', 'Cobalt Blue', 'Sky Blue', 'Emerald Green', 'Forest Green', 'Sage', 'Burgundy', 'Wine Red', 'Crimson', 'Coral', 'Blush Pink', 'Rose Gold', 'Gold', 'Silver', 'Bronze', 'Champagne', 'Nude', 'Taupe', 'Camel', 'Terracotta', 'Mustard', 'Purple', 'Lavender', 'Teal', 'Orange'];
const OCCASION_OPTIONS = ['Editorial', 'Commercial', 'Evening', 'Bridal', 'Casual', 'Street', 'Lifestyle', 'Intimate', 'Formal', 'Cultural/Traditional', 'Athletic', 'Resort', 'Avant-garde'];
const ACCESSORY_TYPES = ['Necklace', 'Choker', 'Layered Necklaces', 'Statement Earrings', 'Hoop Earrings', 'Stud Earrings', 'Bracelet', 'Cuff', 'Ring', 'Watch', 'Belt', 'Waist Belt', 'Bag', 'Clutch', 'Handbag', 'Hat', 'Beret', 'Scarf', 'Shawl', 'Sunglasses', 'Gloves'];

const OutfitCard: React.FC<{
  outfit: Outfit;
  onEdit: (o: Outfit) => void;
  onDelete: (id: string) => void;
  onDuplicate: (o: Outfit) => void;
}> = ({ outfit, onEdit, onDelete, onDuplicate }) => (
  <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4 hover:border-white/10 transition-all group">
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/20 flex items-center justify-center">
        <Shirt className="w-5 h-5 text-green-400" />
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onDuplicate(outfit)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"><Copy className="w-3.5 h-3.5" /></button>
        <button onClick={() => onEdit(outfit)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"><Edit3 className="w-3.5 h-3.5" /></button>
        {outfit.isCustom && <button onClick={() => onDelete(outfit.id)} className="p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>}
      </div>
    </div>
    <div className="text-sm font-semibold text-white">{outfit.name}</div>
    <div className="text-xs text-slate-500 mb-2">{outfit.theme}</div>
    <div className="space-y-1">
      <div className="text-xs text-slate-400"><span className="text-slate-600">Primary:</span> {outfit.primaryItem.style}</div>
      <div className="text-xs text-slate-400"><span className="text-slate-600">Fabric:</span> {outfit.primaryItem.fabric}</div>
      <div className="text-xs text-slate-400"><span className="text-slate-600">Color:</span> {outfit.primaryItem.color}</div>
    </div>
    {outfit.accessories.length > 0 && (
      <div className="mt-2 flex flex-wrap gap-1">
        {outfit.accessories.slice(0, 2).map(a => (
          <span key={a.id} className="text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full">{a.type}</span>
        ))}
        {outfit.accessories.length > 2 && <span className="text-xs text-slate-600">+{outfit.accessories.length - 2} more</span>}
      </div>
    )}
    {outfit.isCustom && <span className="mt-2 inline-block text-xs px-2 py-0.5 bg-green-500/10 text-green-400 rounded-full">Custom</span>}
  </div>
);

const OutfitForm: React.FC<{ initial?: Outfit; onSave: (o: Outfit) => void; onCancel: () => void }> = ({ initial, onSave, onCancel }) => {
  const { settings, ollamaModels, fetchOllamaModels } = useStore();
  const [name, setName] = useState(initial?.name || '');
  const [theme, setTheme] = useState(initial?.theme || '');
  const [primaryStyle, setPrimaryStyle] = useState(initial?.primaryItem?.style || '');
  const [primaryFabric, setPrimaryFabric] = useState(initial?.primaryItem?.fabric || '');
  const [primaryColor, setPrimaryColor] = useState(initial?.primaryItem?.color || '');
  const [primaryPattern, setPrimaryPattern] = useState(initial?.primaryItem?.pattern || 'solid');
  const [primaryType, setPrimaryType] = useState<OutfitType>(initial?.primaryItem?.type || 'full-dress');
  const [primaryDetails, setPrimaryDetails] = useState(initial?.primaryItem?.details.join(', ') || '');
  const [primaryOccasion, setPrimaryOccasion] = useState(initial?.primaryItem?.occasion || '');
  const [accessories, setAccessories] = useState<Accessory[]>(initial?.accessories || []);
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState(initial?.fullDescription || '');

  useEffect(() => { if (ollamaModels.length === 0) fetchOllamaModels(); }, []);

  const addAccessory = () => setAccessories(prev => [...prev, { id: uuidv4(), type: 'Necklace', description: '', material: 'Gold-plated', color: 'Gold' }]);
  const updateAcc = (id: string, field: keyof Accessory, val: string) => setAccessories(prev => prev.map(a => a.id === id ? { ...a, [field]: val } : a));
  const removeAcc = (id: string) => setAccessories(prev => prev.filter(a => a.id !== id));

  const generateAI = async () => {
    const aiModel = ollamaModels[0]?.name;
    if (!aiModel) { toast.error('No Ollama model available'); return; }
    setGenerating(true);
    try {
      const system = 'You are a fashion designer. Generate detailed clothing descriptions. Return JSON only.';
      const user = `Generate a complete fashion outfit for theme: "${theme || 'Editorial Fashion'}". Return JSON:
{
  "name": "outfit name",
  "style": "detailed style description",
  "fabric": "fabric type",
  "color": "specific color",
  "pattern": "pattern type",
  "type": "full-dress or top or two-piece",
  "details": ["detail 1", "detail 2", "detail 3"],
  "occasion": "occasion type",
  "accessories": [{"type": "type", "description": "description", "material": "material", "color": "color"}]
}`;
      const response = await generateWithOllama(user, system, aiModel, settings?.ollamaBaseUrl);
      const json = JSON.parse(response.match(/\{[\s\S]*\}/)?.[0] || '{}');
      if (json.name) setName(json.name);
      if (json.style) setPrimaryStyle(json.style);
      if (json.fabric) setPrimaryFabric(json.fabric);
      if (json.color) setPrimaryColor(json.color);
      if (json.pattern) setPrimaryPattern(json.pattern);
      if (json.type) setPrimaryType(json.type);
      if (json.details) setPrimaryDetails(json.details.join(', '));
      if (json.occasion) setPrimaryOccasion(json.occasion);
      if (json.accessories) setAccessories(json.accessories.map((a: any) => ({ ...a, id: uuidv4() })));
      toast.success('Outfit generated!');
    } catch { toast.error('AI generation failed'); } finally { setGenerating(false); }
  };

  const buildPreview = () => {
    const details = primaryDetails.split(',').map(d => d.trim()).filter(Boolean);
    const desc = `${name}: A ${primaryStyle} in ${primaryFabric} (${primaryColor}, ${primaryPattern}). Type: ${primaryType}. Details: ${details.join(', ')}. For ${primaryOccasion} occasions.${accessories.length > 0 ? ` Accessories: ${accessories.map(a => `${a.type} in ${a.color} ${a.material}`).join(', ')}.` : ''}`;
    setPreview(desc);
  };

  const handleSave = () => {
    if (!name || !primaryStyle) { toast.error('Please fill in Name and Style'); return; }
    const details = primaryDetails.split(',').map(d => d.trim()).filter(Boolean);
    const item: ClothingItem = {
      id: initial?.primaryItem?.id || uuidv4(),
      name, type: primaryType, style: primaryStyle, fabric: primaryFabric, color: primaryColor,
      pattern: primaryPattern, fit: 'fitted', details, occasion: primaryOccasion,
      states: ['fully-dressed', 'partially-open', 'casual-undone'],
      fullDescription: preview, createdAt: initial?.primaryItem?.createdAt || new Date().toISOString(), isCustom: true,
    };
    const outfit: Outfit = {
      id: initial?.id || uuidv4(), name, theme,
      primaryItem: item, accessories, isCustom: true,
      fullDescription: preview, createdAt: initial?.createdAt || new Date().toISOString(),
    };
    onSave(outfit);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-start justify-center p-4 py-8">
        <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-3xl">
          <div className="flex items-center justify-between p-5 border-b border-white/5">
            <h2 className="text-lg font-semibold text-white">{initial ? 'Edit Outfit' : 'Create Outfit'}</h2>
            <div className="flex gap-2">
              <button onClick={generateAI} disabled={generating} className="flex items-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm rounded-lg">
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating...' : 'AI Generate'}
              </button>
              <button onClick={onCancel} className="p-2 rounded-lg hover:bg-white/5 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Outfit Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Silk Evening Gown" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Theme</label>
                <input value={theme} onChange={e => setTheme(e.target.value)} placeholder="e.g. Evening Glamour" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Type</label>
                <select value={primaryType} onChange={e => setPrimaryType(e.target.value as OutfitType)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  {OUTFIT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Occasion</label>
                <select value={primaryOccasion} onChange={e => setPrimaryOccasion(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select...</option>
                  {OCCASION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Style Description</label>
              <textarea value={primaryStyle} onChange={e => setPrimaryStyle(e.target.value)} placeholder="Describe the clothing style in detail..." rows={2} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="text-xs text-slate-400">Fabric</label>
                  <button onClick={() => setPrimaryFabric(FABRIC_OPTIONS[Math.floor(Math.random() * FABRIC_OPTIONS.length)])} className="text-violet-400 hover:text-violet-300"><Shuffle className="w-3 h-3" /></button>
                </div>
                <select value={primaryFabric} onChange={e => setPrimaryFabric(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select...</option>
                  {FABRIC_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="text-xs text-slate-400">Color</label>
                  <button onClick={() => setPrimaryColor(COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)])} className="text-violet-400 hover:text-violet-300"><Shuffle className="w-3 h-3" /></button>
                </div>
                <select value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  <option value="">Select...</option>
                  {COLOR_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Pattern</label>
                <select value={primaryPattern} onChange={e => setPrimaryPattern(e.target.value)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                  {['solid', 'floral', 'geometric', 'stripe', 'plaid', 'abstract', 'animal print', 'polka dot', 'paisley', 'tie-dye'].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Design Details (comma separated)</label>
              <input value={primaryDetails} onChange={e => setPrimaryDetails(e.target.value)} placeholder="e.g. lace trim, button front, tie waist, ruffled collar" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" />
            </div>

            {/* Accessories */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-slate-400 font-medium">Accessories</label>
                <button onClick={addAccessory} className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"><Plus className="w-3 h-3" /> Add</button>
              </div>
              <div className="space-y-2">
                {accessories.map(acc => (
                  <div key={acc.id} className="flex gap-2 items-center bg-slate-700/30 rounded-lg p-2">
                    <select value={acc.type} onChange={e => updateAcc(acc.id, 'type', e.target.value)} className="w-28 bg-slate-700 border border-white/10 rounded px-2 py-1 text-xs text-white focus:outline-none">
                      {ACCESSORY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <input value={acc.description} onChange={e => updateAcc(acc.id, 'description', e.target.value)} placeholder="Description..." className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none" />
                    <input value={acc.color} onChange={e => updateAcc(acc.id, 'color', e.target.value)} placeholder="Color" className="w-20 bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none" />
                    <button onClick={() => removeAcc(acc.id)} className="text-slate-600 hover:text-red-400">×</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs text-slate-400">Preview Description</label>
                <button onClick={buildPreview} className="text-xs text-violet-400 hover:text-violet-300">Generate Preview</button>
              </div>
              <div className="bg-slate-800 rounded-xl p-3 text-xs text-slate-300 font-mono min-h-12">{preview || <span className="text-slate-600 italic">Click "Generate Preview"...</span>}</div>
            </div>
          </div>
          <div className="flex justify-end gap-3 px-5 py-4 border-t border-white/5">
            <button onClick={onCancel} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">Cancel</button>
            <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg"><Save className="w-4 h-4" />Save Outfit</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ClothDesigner: React.FC = () => {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [customOutfits, setCustomOutfits] = useState<Outfit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingOutfit, setEditingOutfit] = useState<Outfit | undefined>();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'library' | 'custom'>('library');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOutfits(); }, []);

  const loadOutfits = async () => {
    setLoading(true);
    const saved = await getAllOutfits();
    setCustomOutfits(saved.filter(o => o.isCustom));
    setOutfits([...PRESET_OUTFITS, ...saved.filter(o => o.isCustom)]);
    setLoading(false);
  };

  const handleSave = async (outfit: Outfit) => {
    await saveOutfit(outfit);
    await loadOutfits();
    setShowForm(false);
    setEditingOutfit(undefined);
    toast.success('Outfit saved!');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete outfit?')) return;
    await deleteOutfit(id);
    await loadOutfits();
    toast.success('Deleted');
  };

  const handleDuplicate = (outfit: Outfit) => {
    setEditingOutfit({ ...outfit, id: uuidv4(), name: `${outfit.name} (Copy)`, isCustom: true, createdAt: new Date().toISOString() });
    setShowForm(true);
  };

  const displayed = (tab === 'library' ? PRESET_OUTFITS : customOutfits).filter(o =>
    !search || o.name.toLowerCase().includes(search.toLowerCase()) || o.theme.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Shirt className="w-6 h-6 text-green-400" />Cloth Designer</h1>
          <p className="text-slate-400 text-sm mt-1">Design endless outfit combinations with AI assistance</p>
        </div>
        <button onClick={() => { setEditingOutfit(undefined); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg"><Plus className="w-4 h-4" />New Outfit</button>
      </div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-5">
        <div className="flex bg-slate-800 rounded-lg p-1">
          <button onClick={() => setTab('library')} className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'library' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>Preset Library ({PRESET_OUTFITS.length})</button>
          <button onClick={() => setTab('custom')} className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'custom' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>Custom ({customOutfits.length})</button>
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search outfits..." className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-white/5 rounded-lg text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none" />
        </div>
      </div>
      {loading ? <div className="text-center py-16"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" /></div> : displayed.length === 0 ? (
        <div className="text-center py-16"><Shirt className="w-12 h-12 text-slate-600 mx-auto mb-3" /><p className="text-slate-500">{tab === 'custom' ? 'No custom outfits. Create one!' : 'No results.'}</p>{tab === 'custom' && <button onClick={() => setShowForm(true)} className="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">Create Outfit</button>}</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {displayed.map(outfit => <OutfitCard key={outfit.id} outfit={outfit} onEdit={o => { setEditingOutfit(o); setShowForm(true); }} onDelete={handleDelete} onDuplicate={handleDuplicate} />)}
        </div>
      )}
      {showForm && <OutfitForm initial={editingOutfit} onSave={handleSave} onCancel={() => { setShowForm(false); setEditingOutfit(undefined); }} />}
    </div>
  );
};
