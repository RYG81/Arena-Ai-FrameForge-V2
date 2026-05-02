/**
 * Vocabulary Library Component — Manage all prompt vocabulary
 */

import React, { useState, useEffect } from 'react';
import { Library, Plus, Download, Upload, Search, Trash2, Filter, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { FULL_VOCAB_LIBRARY, VOCAB_CATEGORY_LABELS } from '../data/vocabLibrary';
import { getAllVocab, saveVocabEntry, saveManyVocabEntries, deleteVocabEntry, exportVocabLibrary, importVocabLibrary } from '../lib/db';
import type { VocabEntry, VocabCategory } from '../types';

const CATEGORIES = Object.keys(VOCAB_CATEGORY_LABELS) as VocabCategory[];

const CATEGORY_COLORS: Record<string, string> = {
  shotType: 'violet', pose: 'pink', action: 'orange', framing: 'amber', cameraAngle: 'yellow',
  cameraTechnical: 'green', expression: 'emerald', clothingState: 'teal', bodyLanguage: 'cyan',
  mood: 'blue', lighting: 'indigo', composition: 'purple', colorGrading: 'rose', postProcessing: 'slate', custom: 'violet',
};

export const VocabLibrary: React.FC = () => {
  const [customEntries, setCustomEntries] = useState<VocabEntry[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VocabCategory | 'all'>('all');
  const [tab, setTab] = useState<'library' | 'custom'>('library');
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [newTerm, setNewTerm] = useState('');
  const [newCategory, setNewCategory] = useState<VocabCategory>('custom');
  const [newDescription, setNewDescription] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [bulkCategory, setBulkCategory] = useState<VocabCategory>('custom');

  useEffect(() => { loadCustom(); }, []);

  const loadCustom = async () => {
    setLoading(true);
    const all = await getAllVocab();
    setCustomEntries(all.filter(e => e.isCustom));
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!newTerm) { toast.error('Term is required'); return; }
    const entry: VocabEntry = { id: uuidv4(), category: newCategory, term: newTerm, description: newDescription, isCustom: true, createdAt: new Date().toISOString() };
    await saveVocabEntry(entry);
    await loadCustom();
    setNewTerm(''); setNewDescription(''); setShowAddForm(false);
    toast.success('Vocab entry added!');
  };

  const handleBulkAdd = async () => {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) { toast.error('No entries to add'); return; }
    const entries: VocabEntry[] = lines.map(line => ({
      id: uuidv4(), category: bulkCategory, term: line, isCustom: true, createdAt: new Date().toISOString()
    }));
    await saveManyVocabEntries(entries);
    await loadCustom();
    setBulkText(''); setShowBulkAdd(false);
    toast.success(`Added ${entries.length} entries!`);
  };

  const handleDelete = async (id: string) => {
    await deleteVocabEntry(id);
    await loadCustom();
    toast.success('Deleted');
  };

  const handleExport = async () => {
    const json = await exportVocabLibrary();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'frameforge_vocab_library.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Vocab library exported!');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.txt';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        if (file.name.endsWith('.txt')) {
          // Plain text — one entry per line
          const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
          const entries: VocabEntry[] = lines.map(line => ({
            id: uuidv4(), category: 'custom' as VocabCategory, term: line, isCustom: true, createdAt: new Date().toISOString()
          }));
          await saveManyVocabEntries(entries);
          toast.success(`Imported ${entries.length} entries from text file`);
        } else {
          const count = await importVocabLibrary(text, true);
          toast.success(`Imported ${count} vocab entries!`);
        }
        await loadCustom();
      } catch { toast.error('Import failed'); }
    };
    input.click();
  };

  const baseList = tab === 'library' ? FULL_VOCAB_LIBRARY : customEntries;
  const displayed = baseList.filter(e => {
    if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
    return !search || e.term.toLowerCase().includes(search.toLowerCase()) || (e.description?.toLowerCase().includes(search.toLowerCase()) ?? false);
  });

  const getCategoryCount = (cat: VocabCategory) => {
    const base = tab === 'library' ? FULL_VOCAB_LIBRARY : customEntries;
    return base.filter(e => e.category === cat).length;
  };

  const colorMap: Record<string, string> = {
    violet: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    pink: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    yellow: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    teal: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    slate: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Library className="w-6 h-6 text-cyan-400" />Vocab Library</h1>
          <p className="text-slate-400 text-sm mt-1">{FULL_VOCAB_LIBRARY.length} built-in entries + {customEntries.length} custom entries</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={handleImport} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg"><Upload className="w-4 h-4" />Import</button>
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg"><Download className="w-4 h-4" />Export JSON</button>
          <button onClick={() => setShowBulkAdd(true)} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg"><Plus className="w-4 h-4" />Bulk Add</button>
          <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg"><Plus className="w-4 h-4" />Add Entry</button>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex bg-slate-800 rounded-lg p-1">
          <button onClick={() => setTab('library')} className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'library' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>Built-in ({FULL_VOCAB_LIBRARY.length})</button>
          <button onClick={() => setTab('custom')} className={`px-4 py-2 text-sm rounded-md transition-colors ${tab === 'custom' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>Custom ({customEntries.length})</button>
        </div>
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search vocab..." className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-white/5 rounded-lg text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none" />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button onClick={() => setCategoryFilter('all')} className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${categoryFilter === 'all' ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800 text-slate-400 border-white/10 hover:text-white'}`}>All ({baseList.length})</button>
        {CATEGORIES.map(cat => {
          const count = getCategoryCount(cat);
          if (count === 0) return null;
          const color = colorMap[CATEGORY_COLORS[cat]] || colorMap.violet;
          return (
            <button key={cat} onClick={() => setCategoryFilter(cat === categoryFilter ? 'all' : cat)}
              className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${categoryFilter === cat ? color : 'bg-slate-800 text-slate-400 border-white/10 hover:text-white'}`}>
              {VOCAB_CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Vocab Grid */}
      {loading ? (
        <div className="text-center py-16"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16"><Library className="w-12 h-12 text-slate-600 mx-auto mb-3" /><p className="text-slate-500">{tab === 'custom' ? 'No custom entries yet.' : 'No results.'}</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {displayed.map(entry => {
            const color = colorMap[CATEGORY_COLORS[entry.category]] || colorMap.violet;
            return (
              <div key={entry.id} className="bg-slate-800/50 border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all group">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white font-medium truncate">{entry.term}</div>
                    {entry.description && <div className="text-xs text-slate-500 mt-0.5 truncate">{entry.description}</div>}
                  </div>
                  {entry.isCustom && (
                    <button onClick={() => handleDelete(entry.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-all flex-shrink-0"><Trash2 className="w-3 h-3" /></button>
                  )}
                </div>
                <span className={`mt-2 inline-block text-xs px-2 py-0.5 rounded-full border ${color}`}>{VOCAB_CATEGORY_LABELS[entry.category]}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Single Entry Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Add Vocab Entry</h3>
              <button onClick={() => setShowAddForm(false)} className="p-1.5 rounded hover:bg-white/10 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Category</label>
                <select value={newCategory} onChange={e => setNewCategory(e.target.value as VocabCategory)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500">
                  {CATEGORIES.map(c => <option key={c} value={c}>{VOCAB_CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Term *</label>
                <input value={newTerm} onChange={e => setNewTerm(e.target.value)} placeholder="e.g. Standing tall with confident posture" className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Description (optional)</label>
                <input value={newDescription} onChange={e => setNewDescription(e.target.value)} placeholder="Brief description..." className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowAddForm(false)} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">Cancel</button>
                <button onClick={handleAdd} className="flex-1 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">Add Entry</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Add Modal */}
      {showBulkAdd && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Bulk Add Entries</h3>
              <button onClick={() => setShowBulkAdd(false)} className="p-1.5 rounded hover:bg-white/10 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Category for all entries</label>
                <select value={bulkCategory} onChange={e => setBulkCategory(e.target.value as VocabCategory)} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500">
                  {CATEGORIES.map(c => <option key={c} value={c}>{VOCAB_CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Entries (one per line)</label>
                <textarea value={bulkText} onChange={e => setBulkText(e.target.value)} placeholder="Standing tall, arms extended&#10;Seated on chair edge&#10;Looking over shoulder..." rows={8} className="w-full bg-slate-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500 font-mono resize-none" />
                <p className="text-xs text-slate-600">{bulkText.split('\n').filter(l => l.trim()).length} entries to add</p>
              </div>
              <p className="text-xs text-slate-500">Tip: You can also import a .json or .txt file using the Import button</p>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowBulkAdd(false)} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">Cancel</button>
                <button onClick={handleBulkAdd} className="flex-1 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">Add All</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
