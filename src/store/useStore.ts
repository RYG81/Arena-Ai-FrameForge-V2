/**
 * Global State Management using Zustand
 *
 * This store manages:
 * - Current navigation view
 * - App-level loading states
 * - Active project reference
 * - Settings
 * - Ollama model list
 *
 * Data persistence is handled by IndexedDB (src/lib/db.ts)
 * This store is for UI state and cached data only.
 *
 * Pattern: Load from DB into store on component mount,
 * write to DB + update store on mutation.
 */

import { create } from 'zustand';
import type { AppView, AppSettings, Project, ModelProfile, Outfit, Location, VocabEntry } from '../types';
import { getSettings, saveSettings } from '../lib/db';

interface OllamaModel {
  name: string;
  model: string;
  size: number;
  details: {
    family: string;
    parameter_size: string;
    quantization_level: string;
  };
}

interface AppStore {
  // Navigation
  currentView: AppView;
  activeProjectId: string | null;
  setView: (view: AppView, projectId?: string) => void;

  // Settings
  settings: AppSettings | null;
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;

  // Ollama integration
  ollamaModels: OllamaModel[];
  ollamaConnected: boolean;
  ollamaLoading: boolean;
  fetchOllamaModels: (baseUrl?: string) => Promise<void>;

  // Quick access data (cached from DB)
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  updateProject: (project: Project) => void;
  removeProject: (id: string) => void;

  modelProfiles: ModelProfile[];
  setModelProfiles: (profiles: ModelProfile[]) => void;

  outfits: Outfit[];
  setOutfits: (outfits: Outfit[]) => void;

  locations: Location[];
  setLocations: (locations: Location[]) => void;

  vocabEntries: VocabEntry[];
  setVocabEntries: (entries: VocabEntry[]) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  // Global loading
  isLoading: boolean;
  setLoading: (loading: boolean) => void;

  // Toast-like global notification (for non-blocking feedback)
  lastAction: string | null;
  setLastAction: (action: string | null) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  llmProviders: [
    {
      id: 'ollama-local',
      name: 'Ollama (Local)',
      type: 'ollama',
      baseUrl: 'http://localhost:11434',
      isActive: true,
      isDefault: true,
    },
  ],
  defaultProviderId: 'ollama-local',
  theme: 'dark',
  sidebarCollapsed: false,
  defaultAspectRatio: '3:4',
  defaultImageSize: '1024x1536',
  defaultNegativePrompt:
    'bad anatomy, deformed hands, extra fingers, blurry, low quality, watermark, text, ugly, distorted, bad proportions',
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaAutoFetchModels: true,
  version: '1.0.0',
  lastUpdated: new Date().toISOString(),
};

export const useStore = create<AppStore>((set, get) => ({
  // ── Navigation ─────────────────────────────────────────────────────────────
  currentView: 'dashboard',
  activeProjectId: null,
  setView: (view, projectId) => {
    set({ currentView: view, activeProjectId: projectId || null });
  },

  // ── Settings ───────────────────────────────────────────────────────────────
  settings: null,
  loadSettings: async () => {
    try {
      const settings = await getSettings();
      set({ settings: settings || DEFAULT_SETTINGS });
    } catch {
      set({ settings: DEFAULT_SETTINGS });
    }
  },
  updateSettings: async (partial) => {
    const current = get().settings || DEFAULT_SETTINGS;
    const updated = { ...current, ...partial, lastUpdated: new Date().toISOString() };
    await saveSettings(updated);
    set({ settings: updated });
  },

  // ── Ollama Integration ──────────────────────────────────────────────────────
  ollamaModels: [],
  ollamaConnected: false,
  ollamaLoading: false,
  fetchOllamaModels: async (baseUrl) => {
    const url = baseUrl || get().settings?.ollamaBaseUrl || 'http://localhost:11434';
    set({ ollamaLoading: true });
    try {
      // Fetch model list from Ollama API
      // GET /api/tags returns all locally available models
      const response = await fetch(`${url}/api/tags`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });
      if (response.ok) {
        const data = await response.json();
        const models: OllamaModel[] = data.models || [];
        set({ ollamaModels: models, ollamaConnected: true, ollamaLoading: false });
      } else {
        set({ ollamaConnected: false, ollamaLoading: false });
      }
    } catch {
      // Ollama not running or not accessible
      set({ ollamaConnected: false, ollamaLoading: false, ollamaModels: [] });
    }
  },

  // ── Data Cache ─────────────────────────────────────────────────────────────
  projects: [],
  setProjects: (projects) => set({ projects }),
  updateProject: (project) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === project.id ? project : p)),
    })),
  removeProject: (id) =>
    set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),

  modelProfiles: [],
  setModelProfiles: (modelProfiles) => set({ modelProfiles }),

  outfits: [],
  setOutfits: (outfits) => set({ outfits }),

  locations: [],
  setLocations: (locations) => set({ locations }),

  vocabEntries: [],
  setVocabEntries: (vocabEntries) => set({ vocabEntries }),

  // ── UI State ───────────────────────────────────────────────────────────────
  sidebarOpen: true,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

  isLoading: false,
  setLoading: (isLoading) => set({ isLoading }),

  lastAction: null,
  setLastAction: (lastAction) => set({ lastAction }),
}));

/**
 * Generate with Ollama LLM
 * Makes a POST request to /api/chat for prompt generation
 *
 * @param prompt - The user prompt to send
 * @param systemPrompt - System instructions
 * @param modelName - Ollama model name (from model list)
 * @param baseUrl - Ollama base URL
 * @returns Generated text response
 */
export const generateWithOllama = async (
  prompt: string,
  systemPrompt: string,
  modelName: string,
  baseUrl: string = 'http://localhost:11434'
): Promise<string> => {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      stream: false,
      options: {
        temperature: 0.8,
        top_p: 0.9,
        num_ctx: 4096,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.message?.content || data.response || '';
};

/**
 * Generate with OpenAI-compatible API
 * Works with OpenAI, Anthropic (via proxy), and other compatible APIs
 */
export const generateWithOpenAI = async (
  prompt: string,
  systemPrompt: string,
  apiKey: string,
  model: string = 'gpt-4o',
  baseUrl: string = 'https://api.openai.com/v1'
): Promise<string> => {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
};
