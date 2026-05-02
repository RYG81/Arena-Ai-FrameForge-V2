/**
 * Developer Documentation Component
 */

import React, { useState } from 'react';
import { FileCode, ChevronDown, ChevronUp, Database, Layers, Code, GitBranch } from 'lucide-react';

interface DocSection { id: string; title: string; icon: React.ComponentType<{ className?: string }>; content: React.ReactNode; }

const DOCS: DocSection[] = [
  {
    id: 'architecture',
    title: 'Architecture Overview',
    icon: GitBranch,
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <p>FrameForge uses a simple but powerful architecture:</p>
        <div className="font-mono text-xs bg-slate-900/50 rounded-xl p-4 space-y-1">
          <div className="text-violet-400">src/</div>
          <div className="ml-4 text-slate-300">types/index.ts <span className="text-slate-600">— All TypeScript interfaces</span></div>
          <div className="ml-4 text-slate-300">data/ <span className="text-slate-600">— Static datasets (themes, models, vocab, prompts)</span></div>
          <div className="ml-4 text-slate-300">lib/db.ts <span className="text-slate-600">— IndexedDB operations via idb</span></div>
          <div className="ml-4 text-slate-300">store/useStore.ts <span className="text-slate-600">— Zustand global state</span></div>
          <div className="ml-4 text-slate-300">components/ <span className="text-slate-600">— React UI components</span></div>
        </div>
        <p><strong className="text-white">Data flow:</strong> User action → Component → DB write + Store update → Re-render</p>
        <p><strong className="text-white">Persistence:</strong> All project data, models, outfits, and locations are stored in IndexedDB and survive browser refreshes.</p>
      </div>
    ),
  },
  {
    id: 'database',
    title: 'Database Schema',
    icon: Database,
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <p>IndexedDB schema (FrameForgeDB v1):</p>
        <div className="space-y-2">
          {[
            { store: 'projects', key: 'id (string)', indexes: 'by-status, by-updated', notes: 'Full project data including all prompts' },
            { store: 'modelProfiles', key: 'id (string)', indexes: 'by-ethnicity, by-custom', notes: 'Both preset and custom model profiles' },
            { store: 'outfits', key: 'id (string)', indexes: 'by-theme, by-custom', notes: 'Clothing designs with accessories' },
            { store: 'locations', key: 'id (string)', indexes: 'by-type, by-custom', notes: 'Interior and exterior locations' },
            { store: 'vocabLibrary', key: 'id (string)', indexes: 'by-category, by-custom', notes: '1000+ built-in + custom entries' },
            { store: 'settings', key: 'version (string)', indexes: 'none', notes: 'Single app settings record' },
          ].map(s => (
            <div key={s.store} className="bg-slate-700/30 rounded-xl p-3">
              <div className="font-mono text-xs text-violet-400 font-semibold">{s.store}</div>
              <div className="text-xs text-slate-400 mt-1">Key: <span className="text-white">{s.key}</span> · Indexes: <span className="text-white">{s.indexes}</span></div>
              <div className="text-xs text-slate-500">{s.notes}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">To modify the schema, increment DB_VERSION in src/lib/db.ts and add migration logic in the upgrade() callback.</p>
      </div>
    ),
  },
  {
    id: 'adding-models',
    title: 'Adding More Presets',
    icon: Layers,
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <p><strong className="text-white">Adding Model Profiles:</strong> Edit <code className="text-violet-300 text-xs">src/data/modelProfiles.ts</code> and add entries to the MODEL_PROFILES array using the mp() helper function.</p>
        <p><strong className="text-white">Adding Fashion Themes:</strong> Edit <code className="text-violet-300 text-xs">src/data/fashionThemes.ts</code> and add PresetTheme objects to FASHION_THEMES array.</p>
        <p><strong className="text-white">Adding Vocab Entries:</strong> Either use the UI (Vocab Library → Add Entry) or edit <code className="text-violet-300 text-xs">src/data/vocabLibrary.ts</code> and add entries to the appropriate category array.</p>
        <p><strong className="text-white">Adding Location Presets:</strong> Edit the PRESET_LOCATIONS array in <code className="text-violet-300 text-xs">src/components/LocationCreator.tsx</code>.</p>
        <p><strong className="text-white">Adding Outfit Presets:</strong> Edit the PRESET_OUTFITS array in <code className="text-violet-300 text-xs">src/components/ClothDesigner.tsx</code>.</p>
      </div>
    ),
  },
  {
    id: 'prompt-engine',
    title: 'Prompt Engine',
    icon: Code,
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <p>The prompt engine is in <code className="text-violet-300 text-xs">src/data/promptTemplates.ts</code>.</p>
        <p><strong className="text-white">Adding a new AI model:</strong></p>
        <ol className="space-y-1 text-xs list-decimal list-inside text-slate-400">
          <li>Add the model to the <code>ImageGenModel</code> type in <code>src/types/index.ts</code></li>
          <li>Add it to the <code>MODEL_PROMPT_GUIDES</code> object with all required fields</li>
          <li>Add a builder function (e.g., <code>buildMyModelPrompt()</code>)</li>
          <li>Add a case to the <code>buildPrompt()</code> switch statement</li>
        </ol>
        <p><strong className="text-white">Phase vocab preferences:</strong> Edit <code className="text-violet-300 text-xs">src/data/phaseSystem.ts</code> PHASE_VOCAB_PREFERENCES to change which expressions, clothing states, and shot types are preferred for each phase.</p>
      </div>
    ),
  },
];

const DocItem: React.FC<{ section: DocSection }> = ({ section }) => {
  const [open, setOpen] = useState(false);
  const Icon = section.icon;
  return (
    <div className="bg-slate-800/50 border border-white/5 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-3"><Icon className="w-5 h-5 text-cyan-400" /><span className="text-sm font-semibold text-white">{section.title}</span></div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>
      {open && <div className="px-4 pb-4 border-t border-white/5 pt-3">{section.content}</div>}
    </div>
  );
};

export const DevDocs: React.FC = () => (
  <div className="p-6 max-w-4xl mx-auto">
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FileCode className="w-6 h-6 text-cyan-400" />Developer Documentation</h1>
      <p className="text-slate-400 text-sm mt-1">Technical reference for extending and modifying FrameForge</p>
    </div>
    <div className="space-y-3">
      {DOCS.map(doc => <DocItem key={doc.id} section={doc} />)}
    </div>
  </div>
);
