/**
 * IndexedDB Database Layer using idb library
 *
 * Database: FrameForgeDB
 * Object Stores:
 * - projects: All project data
 * - modelProfiles: Model profile library (custom + presets as needed)
 * - outfits: Clothing/outfit designs
 * - locations: Location configurations
 * - vocabLibrary: Vocabulary entries (including custom)
 * - settings: App settings (single record)
 *
 * All data is persisted in the browser's IndexedDB for offline use.
 * Export/Import as JSON is supported for backup and sharing.
 *
 * To modify schema: Increment DB_VERSION and add migration in upgrade()
 */

import { openDB, type IDBPDatabase } from 'idb';
import type { Project, ModelProfile, Outfit, Location, VocabEntry, AppSettings } from '../types';

const DB_NAME = 'FrameForgeDB';
const DB_VERSION = 1;

export type FrameForgeDB = {
  projects: {
    key: string;
    value: Project;
    indexes: { 'by-status': string; 'by-updated': string };
  };
  modelProfiles: {
    key: string;
    value: ModelProfile;
    indexes: { 'by-ethnicity': string; 'by-custom': number };
  };
  outfits: {
    key: string;
    value: Outfit;
    indexes: { 'by-theme': string; 'by-custom': number };
  };
  locations: {
    key: string;
    value: Location;
    indexes: { 'by-type': string; 'by-custom': number };
  };
  vocabLibrary: {
    key: string;
    value: VocabEntry;
    indexes: { 'by-category': string; 'by-custom': number };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
};

let dbInstance: IDBPDatabase<FrameForgeDB> | null = null;

/**
 * Get (or create) the database instance
 * Singleton pattern — only one connection maintained
 */
export const getDB = async (): Promise<IDBPDatabase<FrameForgeDB>> => {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<FrameForgeDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      // ── Version 1: Initial schema ────────────────────────────────────────
      if (oldVersion < 1) {
        // Projects store
        const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
        projectStore.createIndex('by-status', 'status');
        projectStore.createIndex('by-updated', 'updatedAt');

        // Model profiles store
        const modelStore = db.createObjectStore('modelProfiles', { keyPath: 'id' });
        modelStore.createIndex('by-ethnicity', 'ethnicity');
        modelStore.createIndex('by-custom', 'isCustom');

        // Outfits store
        const outfitStore = db.createObjectStore('outfits', { keyPath: 'id' });
        outfitStore.createIndex('by-theme', 'theme');
        outfitStore.createIndex('by-custom', 'isCustom');

        // Locations store
        const locationStore = db.createObjectStore('locations', { keyPath: 'id' });
        locationStore.createIndex('by-type', 'type');
        locationStore.createIndex('by-custom', 'isCustom');

        // Vocabulary library store
        const vocabStore = db.createObjectStore('vocabLibrary', { keyPath: 'id' });
        vocabStore.createIndex('by-category', 'category');
        vocabStore.createIndex('by-custom', 'isCustom');

        // Settings store (single record with key 'app-settings')
        db.createObjectStore('settings', { keyPath: 'version' });
      }

      // Add future migration blocks here:
      // if (oldVersion < 2) { ... }
    },
  });

  return dbInstance;
};

// ─── Project Operations ────────────────────────────────────────────────────────

export const getAllProjects = async (): Promise<Project[]> => {
  const db = await getDB();
  return db.getAll('projects');
};

export const getProject = async (id: string): Promise<Project | undefined> => {
  const db = await getDB();
  return db.get('projects', id);
};

export const saveProject = async (project: Project): Promise<void> => {
  const db = await getDB();
  await db.put('projects', { ...project, updatedAt: new Date().toISOString() });
};

export const deleteProject = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('projects', id);
};

export const getProjectsByStatus = async (status: string): Promise<Project[]> => {
  const db = await getDB();
  return db.getAllFromIndex('projects', 'by-status', status);
};

// ─── Model Profile Operations ──────────────────────────────────────────────────

export const getAllModelProfiles = async (): Promise<ModelProfile[]> => {
  const db = await getDB();
  return db.getAll('modelProfiles');
};

export const getModelProfile = async (id: string): Promise<ModelProfile | undefined> => {
  const db = await getDB();
  return db.get('modelProfiles', id);
};

export const saveModelProfile = async (profile: ModelProfile): Promise<void> => {
  const db = await getDB();
  await db.put('modelProfiles', { ...profile, updatedAt: new Date().toISOString() });
};

export const deleteModelProfile = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('modelProfiles', id);
};

// ─── Outfit Operations ─────────────────────────────────────────────────────────

export const getAllOutfits = async (): Promise<Outfit[]> => {
  const db = await getDB();
  return db.getAll('outfits');
};

export const getOutfit = async (id: string): Promise<Outfit | undefined> => {
  const db = await getDB();
  return db.get('outfits', id);
};

export const saveOutfit = async (outfit: Outfit): Promise<void> => {
  const db = await getDB();
  await db.put('outfits', outfit);
};

export const deleteOutfit = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('outfits', id);
};

// ─── Location Operations ───────────────────────────────────────────────────────

export const getAllLocations = async (): Promise<Location[]> => {
  const db = await getDB();
  return db.getAll('locations');
};

export const getLocation = async (id: string): Promise<Location | undefined> => {
  const db = await getDB();
  return db.get('locations', id);
};

export const saveLocation = async (location: Location): Promise<void> => {
  const db = await getDB();
  await db.put('locations', location);
};

export const deleteLocation = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('locations', id);
};

// ─── Vocabulary Library Operations ────────────────────────────────────────────

export const getAllVocab = async (): Promise<VocabEntry[]> => {
  const db = await getDB();
  return db.getAll('vocabLibrary');
};

export const getVocabByCategory = async (category: string): Promise<VocabEntry[]> => {
  const db = await getDB();
  return db.getAllFromIndex('vocabLibrary', 'by-category', category);
};

export const saveVocabEntry = async (entry: VocabEntry): Promise<void> => {
  const db = await getDB();
  await db.put('vocabLibrary', entry);
};

export const saveManyVocabEntries = async (entries: VocabEntry[]): Promise<void> => {
  const db = await getDB();
  const tx = db.transaction('vocabLibrary', 'readwrite');
  await Promise.all(entries.map(e => tx.store.put(e)));
  await tx.done;
};

export const deleteVocabEntry = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('vocabLibrary', id);
};

// ─── Settings Operations ───────────────────────────────────────────────────────

export const getSettings = async (): Promise<AppSettings | undefined> => {
  const db = await getDB();
  return db.get('settings', 'app-settings');
};

export const saveSettings = async (settings: AppSettings): Promise<void> => {
  const db = await getDB();
  await db.put('settings', { ...settings, version: 'app-settings' as unknown as string });
};

// ─── Export / Import ───────────────────────────────────────────────────────────

/**
 * Export a single project as JSON
 * Includes all linked resources (model, outfit, location, prompts)
 */
export const exportProjectAsJSON = async (projectId: string): Promise<string> => {
  const db = await getDB();
  const project = await db.get('projects', projectId);
  if (!project) throw new Error('Project not found');

  const exportData = {
    exportVersion: '1.0',
    exportedAt: new Date().toISOString(),
    appName: 'FrameForge',
    project,
    linkedModel: project.modelProfileId ? await db.get('modelProfiles', project.modelProfileId) : null,
    linkedOutfit: project.outfitId ? await db.get('outfits', project.outfitId) : null,
    linkedLocation: project.locationId ? await db.get('locations', project.locationId) : null,
  };

  return JSON.stringify(exportData, null, 2);
};

/**
 * Import a project from JSON data
 * Creates or updates all linked resources
 */
export const importProjectFromJSON = async (jsonString: string): Promise<Project> => {
  const data = JSON.parse(jsonString);

  if (!data.project) throw new Error('Invalid project export file');

  const db = await getDB();

  // Import linked resources first
  if (data.linkedModel) {
    await db.put('modelProfiles', data.linkedModel);
  }
  if (data.linkedOutfit) {
    await db.put('outfits', data.linkedOutfit);
  }
  if (data.linkedLocation) {
    await db.put('locations', data.linkedLocation);
  }

  // Import the project
  await db.put('projects', data.project);

  return data.project;
};

/**
 * Export the entire vocab library as JSON
 */
export const exportVocabLibrary = async (): Promise<string> => {
  const entries = await getAllVocab();
  return JSON.stringify({
    exportVersion: '1.0',
    exportedAt: new Date().toISOString(),
    type: 'vocab-library',
    count: entries.length,
    entries,
  }, null, 2);
};

/**
 * Import vocab entries from JSON
 * @param jsonString - JSON string of vocab export
 * @param merge - If true, merge with existing; if false, replace
 */
export const importVocabLibrary = async (jsonString: string, merge = true): Promise<number> => {
  const data = JSON.parse(jsonString);
  const entries: VocabEntry[] = data.entries || data; // Support both formats

  if (!Array.isArray(entries)) throw new Error('Invalid vocab library format');

  if (!merge) {
    // Clear existing custom vocab if not merging
    const db = await getDB();
    const customEntries = await db.getAllFromIndex('vocabLibrary', 'by-custom', 1 as unknown as string);
    const tx = db.transaction('vocabLibrary', 'readwrite');
    await Promise.all(customEntries.map(e => tx.store.delete(e.id)));
    await tx.done;
  }

  await saveManyVocabEntries(entries.map(e => ({
    ...e,
    isCustom: true, // Imported entries are marked as custom
    createdAt: e.createdAt || new Date().toISOString(),
  })));

  return entries.length;
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async () => {
  const db = await getDB();
  const [projects, models, outfits, locations, vocab] = await Promise.all([
    db.getAll('projects'),
    db.getAll('modelProfiles'),
    db.getAll('outfits'),
    db.getAll('locations'),
    db.getAll('vocabLibrary'),
  ]);

  const totalPrompts = projects.reduce((sum, p) => sum + (p.prompts?.length || 0), 0);

  const statusCounts = projects.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalProjects: projects.length,
    totalPrompts,
    totalModels: models.length,
    totalOutfits: outfits.length,
    totalLocations: locations.length,
    totalVocabEntries: vocab.length,
    projectsByStatus: statusCounts,
    recentProjects: projects
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5),
  };
};
