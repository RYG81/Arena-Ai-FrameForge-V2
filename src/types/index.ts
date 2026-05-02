/**
 * FrameForge — AI Fashion Photoset Creator
 * Core Type Definitions
 *
 * This file defines all TypeScript interfaces and types used throughout the application.
 * When extending the app, add new types here and import them where needed.
 */

// ─── Project Status ────────────────────────────────────────────────────────────
export type ProjectStatus = 'Draft' | 'In Progress' | 'Complete' | 'Archived' | 'Paused';

// ─── Image Generation Models ───────────────────────────────────────────────────
export type ImageGenModel =
  | 'SDXL'
  | 'SD3.5'
  | 'Flux'
  | 'Flux-Klein-9B'
  | 'Flux-Klein-9B-KV'
  | 'Flux-Klein-4B'
  | 'Z-Image'
  | 'Ernie'
  | 'Qwen-Image'
  | 'Nano-Banana'
  | 'ChatGPT-Image'
  | 'Midjourney'
  | 'Custom';

// ─── Phase System ──────────────────────────────────────────────────────────────
/**
 * The 7-Phase Story Arc System for consistent photoset narrative flow.
 * Each phase has a purpose and typical visual/mood characteristics.
 */
export interface Phase {
  id: string;
  name: string;
  key: PhaseKey;
  description: string;
  imageCount: number;          // Number of prompts to generate for this phase
  color: string;               // Tailwind color class for UI
  icon: string;                // Emoji icon
  defaultPercentage: number;   // Default % of total images for this phase
  characteristics: string[];   // Typical traits (mood, pose types, etc.)
}

export type PhaseKey =
  | 'arrival'
  | 'build'
  | 'peak'
  | 'intimate'
  | 'playful'
  | 'windDown'
  | 'closing';

// ─── Anchor Tokens ─────────────────────────────────────────────────────────────
/**
 * Anchor tokens are fixed prompt elements repeated across ALL images in a photoset.
 * They ensure visual consistency — same model, same location, same lighting, etc.
 */
export interface AnchorToken {
  id: string;
  category: string;   // e.g., 'model', 'location', 'lighting', 'clothing', 'accessories'
  key: string;        // e.g., 'skin_tone', 'eye_color', 'ambient_light'
  value: string;      // e.g., 'warm olive skin', 'deep hazel eyes', 'golden hour'
  locked: boolean;    // If true, never changes across images
  description?: string;
}

// ─── Model Profile ─────────────────────────────────────────────────────────────
export interface ModelProfile {
  id: string;
  name: string;             // Fictional name only
  age: number;
  ethnicity: string;
  nationality: string;
  // Facial Features
  faceShape: string;
  eyeColor: string;
  eyeShape: string;
  eyebrows: string;
  noseType: string;
  lipsType: string;
  cheekbones: string;
  jawline: string;
  skinTone: string;
  skinTexture: string;
  // Hair
  hairColor: string;
  hairLength: string;
  hairTexture: string;
  hairStyle: string;
  // Body
  height: string;
  bodyType: string;
  bustSize?: string;
  waist: string;
  hips: string;
  // Special Marks
  freckles: boolean;
  moles: string;
  tattoos: string;
  piercings: string;
  // Traits & Character
  traits: string[];         // Personality descriptors that show in expression/posture
  modelingStyle: string;    // e.g., 'high fashion', 'commercial', 'editorial'
  // Makeup baseline
  makeupStyle: string;
  makeupIntensity: string;
  // Generated description
  fullDescription?: string;
  createdAt: string;
  updatedAt: string;
  isCustom: boolean;        // true = AI-generated, false = from preset library
}

// ─── Clothing / Outfit ─────────────────────────────────────────────────────────
export type OutfitType = 'top' | 'bottom' | 'full-dress' | 'two-piece' | 'traditional' | 'custom';
export type ClothingState = 'fully-dressed' | 'partially-open' | 'removed-top' | 'removed-jacket' | 'casual-undone' | 'disheveled';

export interface ClothingItem {
  id: string;
  name: string;
  type: OutfitType;
  style: string;            // e.g., 'bohemian maxi dress', 'cropped leather jacket'
  fabric: string;           // e.g., 'silk', 'denim', 'chiffon'
  color: string;
  pattern: string;          // e.g., 'solid', 'floral', 'geometric'
  fit: string;              // e.g., 'fitted', 'oversized', 'flowy'
  details: string[];        // e.g., ['lace trim', 'button front', 'tie waist']
  occasion: string;         // e.g., 'editorial', 'casual', 'evening'
  states: ClothingState[];  // Possible clothing states for progression
  fullDescription?: string;
  createdAt: string;
  isCustom: boolean;
}

export interface Accessory {
  id: string;
  type: string;    // e.g., 'necklace', 'earrings', 'belt', 'bag', 'hat', 'scarf'
  description: string;
  material: string;
  color: string;
}

export interface Outfit {
  id: string;
  name: string;
  primaryItem: ClothingItem;
  secondaryItem?: ClothingItem;
  accessories: Accessory[];
  shoes?: string;
  theme: string;
  fullDescription?: string;
  createdAt: string;
  isCustom: boolean;
}

// ─── Location ──────────────────────────────────────────────────────────────────
export type LocationType = 'interior' | 'exterior';

export interface Location {
  id: string;
  name: string;
  type: LocationType;
  category: string;          // e.g., 'bedroom', 'studio', 'garden', 'urban street'
  setting: string;           // Detailed setting description
  architecture: string;      // Architectural style
  surfaces: string[];        // Available surfaces (bed, window, chair, etc.)
  props: string[];           // Notable props (flowers, books, candles, etc.)
  atmosphere: string;        // Overall mood/vibe
  // Lighting
  lightingType: string;      // Natural, artificial, mixed
  lightingDirection: string; // Left, right, overhead, backlit, etc.
  lightingQuality: string;   // Soft, hard, diffused, dramatic, etc.
  lightingColor: string;     // Warm, cool, neutral, golden, etc.
  timeOfDay?: string;        // For exteriors: golden hour, midday, etc.
  // Full description
  fullDescription?: string;
  createdAt: string;
  isCustom: boolean;
}

// ─── Vocab Entry ───────────────────────────────────────────────────────────────
export type VocabCategory =
  | 'shotType'
  | 'pose'
  | 'action'
  | 'framing'
  | 'cameraAngle'
  | 'cameraTechnical'
  | 'expression'
  | 'clothingState'
  | 'bodyLanguage'
  | 'mood'
  | 'lighting'
  | 'composition'
  | 'colorGrading'
  | 'postProcessing'
  | 'custom';

export interface VocabEntry {
  id: string;
  category: VocabCategory;
  term: string;
  description?: string;
  tags?: string[];
  applicablePhases?: PhaseKey[];   // Which phases this vocab term suits
  applicableModels?: ImageGenModel[]; // Which generation models work with this term
  isCustom: boolean;
  createdAt: string;
}

// ─── Generated Prompt ─────────────────────────────────────────────────────────
export interface GeneratedPrompt {
  id: string;
  projectId: string;
  phaseKey: PhaseKey;
  phaseIndex: number;       // Which image within the phase (1-based)
  globalIndex: number;      // Global image number (1-based)
  prompt: string;           // The full generated prompt
  negativePrompt?: string;  // Negative prompt (for SD models)
  parameters?: Record<string, unknown>; // Model-specific parameters
  vocabUsed: string[];      // Vocab terms used in this prompt
  anchorTokensApplied: string[]; // Which anchor token IDs were applied
  clothingState?: ClothingState;
  pose?: string;
  cameraAngle?: string;
  expression?: string;
  notes?: string;
  generatedAt: string;
  approved: boolean;
  // Image generation status (if using integrated generation)
  imageStatus?: 'pending' | 'generating' | 'complete' | 'failed';
  imageUrl?: string;
}

// ─── Project ───────────────────────────────────────────────────────────────────
export interface Project {
  id: string;
  name: string;
  description: string;
  concept: string;          // Theme/concept for the photoset
  theme: string;            // From fashion themes list
  status: ProjectStatus;
  targetModel: ImageGenModel;
  // Linked resources
  modelProfileId?: string;
  outfitId?: string;
  locationId?: string;
  // Phase configuration
  phases: Phase[];
  totalImageCount: number;
  // Anchor tokens for this project
  anchorTokens: AnchorToken[];
  // Generated prompts
  prompts: GeneratedPrompt[];
  // Metadata
  createdAt: string;
  updatedAt: string;
  // Settings
  aspectRatio: string;      // e.g., '4:5', '16:9', '1:1', '3:4'
  imageSize: string;        // e.g., '1024x1024', '1024x1536'
  seed?: number;            // Fixed seed for consistency (where supported)
  // Export
  tags: string[];
}

// ─── App Settings ──────────────────────────────────────────────────────────────
export interface LLMProvider {
  id: string;
  name: string;
  type: 'ollama' | 'openai' | 'anthropic' | 'google' | 'mistral' | 'custom';
  baseUrl: string;
  apiKey?: string;
  selectedModel?: string;   // Currently selected model for this provider
  isActive: boolean;
  isDefault: boolean;
}

export interface AppSettings {
  // LLM Configuration
  llmProviders: LLMProvider[];
  defaultProviderId?: string;
  // UI Preferences
  theme: 'dark' | 'light' | 'system';
  sidebarCollapsed: boolean;
  // Generation defaults
  defaultAspectRatio: string;
  defaultImageSize: string;
  defaultNegativePrompt: string;
  // Ollama specific
  ollamaBaseUrl: string;
  ollamaAutoFetchModels: boolean;
  // API Keys
  openaiKey?: string;
  anthropicKey?: string;
  googleKey?: string;
  mistralKey?: string;
  // App info
  version: string;
  lastUpdated: string;
}

// ─── Dashboard Stats ───────────────────────────────────────────────────────────
export interface DashboardStats {
  totalProjects: number;
  totalPrompts: number;
  totalModels: number;
  totalOutfits: number;
  totalLocations: number;
  totalVocabEntries: number;
  projectsByStatus: Record<ProjectStatus, number>;
  recentProjects: Project[];
}

// ─── Navigation ───────────────────────────────────────────────────────────────
export type AppView =
  | 'dashboard'
  | 'projects'
  | 'project-create'
  | 'project-detail'
  | 'model-builder'
  | 'cloth-designer'
  | 'location-creator'
  | 'vocab-library'
  | 'settings'
  | 'user-guide'
  | 'docs';

// ─── Preset Library Types ─────────────────────────────────────────────────────
export interface PresetTheme {
  id: string;
  name: string;
  category: string;
  description: string;
  keywords: string[];
  suggestedLocations: string[];
  suggestedOutfits: string[];
  moodKeywords: string[];
}
