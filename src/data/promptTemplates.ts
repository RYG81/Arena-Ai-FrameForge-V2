/**
 * Prompt Templates for Different AI Image Generation Models
 *
 * Each model has its own prompt format, style, and parameter requirements.
 * This module provides model-specific prompt builders and guidance.
 *
 * Key research findings:
 * - SDXL: Structured keyword lists, negative prompts critical, 77-token limit awareness
 * - SD3.5: Natural language works better, still benefits from structure
 * - Flux: Natural language sentences work best, up to 500 tokens, no negative prompts needed
 * - Flux Klein: Edit model — reference image + instruction style works perfectly for consistency
 * - Midjourney: Short high-signal phrases, parameters (--ar, --v, --s), no negative prompts in prompt
 * - ChatGPT Image: Detailed paragraph descriptions, conversational style
 * - Z-Image: Similar to Flux, natural language
 *
 * For photoset consistency, Flux Klein is IDEAL because:
 * 1. It's an edit model — you give it a reference image
 * 2. Each new image uses the previous as reference
 * 3. Only the instruction changes (pose, angle, action)
 * 4. Background, model appearance, lighting stay consistent
 */

import type { ImageGenModel, Phase, ModelProfile, Outfit, Location, AnchorToken, PhaseKey } from '../types';

// ─── Model-specific prompt guidelines ─────────────────────────────────────────

export const MODEL_PROMPT_GUIDES: Record<ImageGenModel, {
  name: string;
  style: string;
  format: string;
  maxTokens: number;
  negativePromptSupport: boolean;
  consistencyTechnique: string;
  parameterFormat?: string;
  tips: string[];
}> = {
  SDXL: {
    name: 'Stable Diffusion XL',
    style: 'Comma-separated keyword tags with weights',
    format: 'keyword, keyword, (important keyword:1.3), ((critical:1.5)), style descriptors',
    maxTokens: 77,
    negativePromptSupport: true,
    consistencyTechnique: 'Fixed seed + identical anchor token keywords at prompt start',
    parameterFormat: 'Steps: 30-50, CFG: 7-9, Sampler: DPM++ 2M Karras',
    tips: [
      'Put most important elements first — SDXL weights front-loaded tokens more',
      'Use parentheses for emphasis: (beautiful face:1.2)',
      'Negative prompts are critical — always add quality negatives',
      'Keep prompts under 77 tokens for best results',
      'Anchor tokens should be the same text at the start of every prompt',
      'Use embeddings for consistent character appearance',
    ],
  },
  'SD3.5': {
    name: 'Stable Diffusion 3.5',
    style: 'Natural language or structured keywords',
    format: 'Detailed sentences describing scene, subject, and mood',
    maxTokens: 256,
    negativePromptSupport: true,
    consistencyTechnique: 'Consistent character description in every prompt + fixed seed',
    parameterFormat: 'Steps: 28-40, CFG: 4-7, Sampler: Euler',
    tips: [
      'SD3.5 handles natural language much better than older versions',
      'Include detailed model description in every prompt for consistency',
      'Describe lighting explicitly in every shot',
      'Negative prompts still help but are less critical than SDXL',
      'Use T5 text encoder benefits by writing more descriptively',
    ],
  },
  Flux: {
    name: 'FLUX.1',
    style: 'Natural language sentences',
    format: 'Descriptive paragraph with subject, action, setting, lighting, style',
    maxTokens: 500,
    negativePromptSupport: false,
    consistencyTechnique: 'Detailed model description anchor block in every prompt',
    parameterFormat: 'Steps: 20-40, Guidance: 3.5-7, Sampler: Euler',
    tips: [
      'Write in natural descriptive sentences — Flux loves language',
      'Include all anchor details in every prompt',
      'No negative prompts — just describe what you WANT',
      'Be very specific about skin tone, hair, eye details',
      'Lighting descriptions should be detailed and specific',
      'Camera technical specs help (85mm, f/1.4, shallow depth of field)',
    ],
  },
  'Flux-Klein-9B': {
    name: 'FLUX.2 Klein 9B (Edit Model)',
    style: 'Edit instruction + reference image',
    format: 'Instruction: Change [element] to [new state]. Keep [anchor elements] identical.',
    maxTokens: 256,
    negativePromptSupport: false,
    consistencyTechnique: 'PRIMARY CONSISTENCY TOOL — reference image chain ensures all anchors stay constant',
    parameterFormat: 'Steps: 4, Guidance: 1.0, Image strength: 0.6-0.8',
    tips: [
      'BEST MODEL FOR PHOTOSET CONSISTENCY — use reference image pipeline',
      'Chain images: each prompt uses previous output as reference',
      'Write as edit instructions: "Change the pose to...", "Have the model...", "Shift to..."',
      'Keep anchor tokens in instruction: "maintaining the same [clothing/location/lighting]"',
      'Only 4 inference steps needed — extremely fast',
      'Change ONE element per prompt for maximum consistency',
      'Ideal phrase: "keeping everything else identical, have the model [new pose/expression]"',
    ],
  },
  'Flux-Klein-9B-KV': {
    name: 'FLUX.2 Klein 9B KV-Cache (Faster)',
    style: 'Edit instruction + reference image (KV cached for speed)',
    format: 'Same as Flux-Klein-9B but faster when using same reference multiple times',
    maxTokens: 256,
    negativePromptSupport: false,
    consistencyTechnique: 'KV cache makes same-reference generation even faster — ideal for variation sets',
    parameterFormat: 'Steps: 4, Guidance: 1.0, Optimized for batch generation',
    tips: [
      'Use when generating multiple variations from the same reference',
      'KV cache is especially beneficial for batch photoset generation',
      'Same prompt approach as Flux-Klein-9B',
      'Significant speed advantage on GPU hardware',
      'Perfect for generating 5-10 variations before moving to next scene',
    ],
  },
  'Flux-Klein-4B': {
    name: 'FLUX.2 Klein 4B (Lighter)',
    style: 'Natural language edit instructions',
    format: 'Same as 9B but with slightly simpler language for the smaller model',
    maxTokens: 200,
    negativePromptSupport: false,
    consistencyTechnique: 'Reference image chain, similar to 9B but faster on lower-end hardware',
    parameterFormat: 'Steps: 4-8, Guidance: 1.0-2.0',
    tips: [
      'Lighter than 9B — use when VRAM is limited',
      'Still very effective as an edit model for consistency',
      'Simple, clear instructions work best',
      'Good quality to speed ratio',
    ],
  },
  'Z-Image': {
    name: 'Z-Image (Beyond Reality)',
    style: 'Natural language, Flux-compatible',
    format: 'Descriptive paragraphs with technical photography details',
    maxTokens: 400,
    negativePromptSupport: false,
    consistencyTechnique: 'Consistent character descriptor block + scene description',
    parameterFormat: 'Steps: 20-30, Guidance: 3.5-5.0',
    tips: [
      'Similar prompting approach to Flux',
      'Excellent for photorealistic results',
      'Include detailed technical camera info',
      'Strong at following natural language instructions',
    ],
  },
  Ernie: {
    name: 'Ernie Image (Baidu)',
    style: 'Natural language, bilingual-capable',
    format: 'Descriptive natural language prompt',
    maxTokens: 200,
    negativePromptSupport: true,
    consistencyTechnique: 'Consistent style tags and model description in each prompt',
    parameterFormat: 'Use via API with style parameters',
    tips: [
      'Works with natural language descriptions',
      'Strong at following compositional instructions',
      'Good negative prompt support',
    ],
  },
  'Qwen-Image': {
    name: 'Qwen Image',
    style: 'Natural language, instruction-following',
    format: 'Clear descriptive instructions with style guidance',
    maxTokens: 300,
    negativePromptSupport: false,
    consistencyTechnique: 'Repeat model description with each instruction',
    parameterFormat: 'Use via API with quality settings',
    tips: [
      'Strong instruction-following capabilities',
      'Natural language descriptions work well',
      'Include complete model description each time',
    ],
  },
  'Nano-Banana': {
    name: 'Nano Banana Pro',
    style: 'Reference image + editing instructions',
    format: 'Using the attached image as reference, change [element] while maintaining [anchors]',
    maxTokens: 300,
    negativePromptSupport: false,
    consistencyTechnique: 'Visual anchor technique — reference chain with explicit anchor maintenance',
    parameterFormat: 'Use reference image pipeline',
    tips: [
      'Reference chain model — similar to Flux Klein approach',
      'Key phrase: "Using the attached image as the exact product to feature — maintain its identical appearance"',
      'Excellent for maintaining consistency across many images',
      'Start with hero/anchor shot, use as reference for all subsequent',
    ],
  },
  'ChatGPT-Image': {
    name: 'ChatGPT Image (GPT-4o)',
    style: 'Conversational paragraphs with detailed description',
    format: 'Multi-sentence description of the complete scene, subject, action, style, and mood',
    maxTokens: 1000,
    negativePromptSupport: false,
    consistencyTechnique: 'Include complete visual anchor description in each prompt + maintain seed via API',
    parameterFormat: 'API: size, quality, style parameters',
    tips: [
      'Write conversational paragraphs — GPT-4o understands complex language well',
      'Include the full model description in every prompt',
      'Be explicit about what stays the same and what changes',
      'Very long, detailed prompts work well here',
      'Specify "photorealistic fashion photograph" style clearly',
      'Include "maintaining exact same model appearance, location, and lighting"',
    ],
  },
  Midjourney: {
    name: 'Midjourney',
    style: 'Short high-signal phrases with parameters',
    format: 'Description phrase, style, lighting, mood --ar 3:4 --v 7 --s 200',
    maxTokens: 60,
    negativePromptSupport: true,
    consistencyTechnique: 'Seed parameter (--seed [number]) + consistent character description + --oref for image reference',
    parameterFormat: '--ar 3:4 --v 7 --s 200 --q 2 --seed [number]',
    tips: [
      'Keep prompts 40-60 words — quality over length',
      'Use --seed [same number] across all images for consistency',
      'Use --oref [previous image URL] for image-based consistency (v7+)',
      'Negative prompts use --no flag: --no blurry, distorted',
      '--s (stylize) 100-300 for fashion work',
      '--ar 3:4 or 4:5 typical for portrait fashion',
      'Include model-identifying features in every prompt',
    ],
  },
  Custom: {
    name: 'Custom Model',
    style: 'Natural language (universal)',
    format: 'Descriptive sentences with complete scene information',
    maxTokens: 500,
    negativePromptSupport: true,
    consistencyTechnique: 'Include full anchor token block in every prompt',
    tips: [
      'Use natural language for maximum compatibility',
      'Always include complete model, location, and lighting descriptions',
      'Reference the anchor token block at the start of every prompt',
    ],
  },
};

// ─── Prompt Builder ─────────────────────────────────────────────────────────────

export interface PromptContext {
  model: ModelProfile;
  outfit: Outfit;
  location: Location;
  anchorTokens: AnchorToken[];
  phase: Phase;
  imageNumber: number;   // Which image in the phase (1-based)
  totalInPhase: number;  // Total images in this phase
  targetModel: ImageGenModel;
  pose?: string;
  expression?: string;
  cameraAngle?: string;
  cameraShot?: string;
  clothingState?: string;
  action?: string;
  mood?: string;
  lighting?: string;
  composition?: string;
  colorGrade?: string;
  additionalDetails?: string;
  aspectRatio?: string;
  seed?: number;
}

/**
 * Build the anchor token block — the unchanging core of every prompt
 * This is repeated in EVERY generated prompt to maintain consistency
 */
export const buildAnchorBlock = (
  model: ModelProfile,
  location: Location,
  anchorTokens: AnchorToken[]
): string => {
  const modelBlock = [
    `same female model throughout entire photoset`,
    model.ethnicity && `${model.ethnicity} female`,
    model.age && `approximately ${model.age} years old`,
    model.skinTone && `${model.skinTone} skin`,
    model.eyeColor && model.eyeShape && `${model.eyeShape} ${model.eyeColor} eyes`,
    model.hairColor && model.hairLength && `${model.hairColor} ${model.hairLength} ${model.hairTexture} hair`,
    model.bodyType && `${model.bodyType}`,
    model.height && `${model.height} tall`,
  ].filter(Boolean).join(', ');

  const locationBlock = [
    location.name && location.name,
    location.type && `${location.type} location`,
    location.lightingType && `${location.lightingType} lighting`,
    location.lightingColor && `${location.lightingColor} light quality`,
    location.atmosphere && `${location.atmosphere} atmosphere`,
  ].filter(Boolean).join(', ');

  const extraTokens = anchorTokens
    .filter(t => t.locked && t.value)
    .map(t => t.value)
    .join(', ');

  return [modelBlock, locationBlock, extraTokens].filter(Boolean).join('; ');
};

/**
 * Build a complete prompt for a specific AI generation model
 */
export const buildPrompt = (ctx: PromptContext): { prompt: string; negativePrompt?: string; parameters?: Record<string, unknown> } => {
  switch (ctx.targetModel) {
    case 'Flux-Klein-9B':
    case 'Flux-Klein-9B-KV':
    case 'Flux-Klein-4B':
      return buildFluxKleinPrompt(ctx);
    case 'SDXL':
      return buildSDXLPrompt(ctx);
    case 'SD3.5':
      return buildSD35Prompt(ctx);
    case 'Flux':
    case 'Z-Image':
      return buildFluxPrompt(ctx);
    case 'Midjourney':
      return buildMidjourneyPrompt(ctx);
    case 'ChatGPT-Image':
      return buildChatGPTPrompt(ctx);
    default:
      return buildFluxPrompt(ctx); // Default to Flux-style natural language
  }
};

/**
 * FLUX KLEIN EDIT MODEL PROMPT BUILDER
 * The key insight: this is an EDIT model, so we write edit instructions
 * with a reference image. This naturally produces the most consistent photosets.
 */
const buildFluxKleinPrompt = (ctx: PromptContext): { prompt: string; negativePrompt?: string; parameters?: Record<string, unknown> } => {
  const anchorRef = `maintaining the exact same model (${ctx.model.ethnicity}, ${ctx.model.skinTone} skin, ${ctx.model.hairColor} ${ctx.model.hairLength} hair), location (${ctx.location.name}), clothing, and lighting`;

  const phaseInstruction = getPhaseInstruction(ctx.phase.key, ctx.imageNumber, ctx.totalInPhase);

  const prompt = [
    phaseInstruction,
    ctx.pose && `Pose: ${ctx.pose.toLowerCase()}.`,
    ctx.expression && `Expression: ${ctx.expression.toLowerCase()}.`,
    ctx.cameraAngle && `Camera angle: ${ctx.cameraAngle.toLowerCase()}.`,
    ctx.cameraShot && `Shot type: ${ctx.cameraShot.toLowerCase()}.`,
    ctx.action && `${ctx.action}.`,
    ctx.clothingState && `Clothing: ${ctx.clothingState.toLowerCase()}.`,
    `${anchorRef}.`,
    ctx.additionalDetails && ctx.additionalDetails,
    `Photorealistic fashion photograph, high quality, professional photography.`,
  ].filter(Boolean).join(' ');

  return {
    prompt,
    parameters: {
      guidance_scale: 1.0,
      num_inference_steps: 4,
      useImageReference: true, // Flag for the UI to know to use previous image
    },
  };
};

/**
 * SDXL PROMPT BUILDER
 * Uses weighted keyword tags, starts with anchor tokens
 */
const buildSDXLPrompt = (ctx: PromptContext): { prompt: string; negativePrompt?: string; parameters?: Record<string, unknown> } => {
  const anchorKeywords = [
    `(${ctx.model.ethnicity} female:1.3)`,
    `(${ctx.model.skinTone} skin:1.2)`,
    `(${ctx.model.hairColor} ${ctx.model.hairLength} hair:1.2)`,
    `(${ctx.model.eyeColor} eyes:1.1)`,
  ].join(', ');

  const locationKeywords = [ctx.location.name, ctx.location.atmosphere, ctx.location.lightingType].filter(Boolean).join(', ');
  const poseKeywords = [ctx.pose, ctx.expression, ctx.cameraAngle, ctx.cameraShot].filter(Boolean).join(', ');
  const styleKeywords = [ctx.colorGrade, 'high quality fashion photography', '8K', 'photorealistic', 'professional'].join(', ');

  const prompt = [anchorKeywords, locationKeywords, poseKeywords, ctx.clothingState, ctx.action, ctx.mood, styleKeywords]
    .filter(Boolean).join(', ');

  const negativePrompt = 'bad anatomy, deformed hands, extra fingers, blurry, low quality, watermark, text, ugly, distorted, bad proportions, missing limbs, extra limbs, clone, duplicate';

  return {
    prompt,
    negativePrompt,
    parameters: {
      steps: 30,
      cfg_scale: 7.5,
      sampler: 'DPM++ 2M Karras',
      seed: ctx.seed,
    },
  };
};

/**
 * SD3.5 PROMPT BUILDER
 * Natural language with clear structure
 */
const buildSD35Prompt = (ctx: PromptContext): { prompt: string; negativePrompt?: string } => {
  const anchorRef = buildAnchorBlock(ctx.model, ctx.location, ctx.anchorTokens);

  const prompt = [
    `A professional fashion photograph of the same model throughout this photoset.`,
    `Model: ${ctx.model.ethnicity} female, ${ctx.model.skinTone} complexion, ${ctx.model.hairColor} ${ctx.model.hairLength} ${ctx.model.hairTexture} hair, ${ctx.model.eyeColor} ${ctx.model.eyeShape} eyes.`,
    `Location: ${ctx.location.setting}.`,
    ctx.location.lightingType && `Lighting: ${ctx.location.lightingType}, ${ctx.location.lightingQuality} quality, ${ctx.location.lightingColor} tones.`,
    ctx.pose && `Pose: ${ctx.pose}.`,
    ctx.expression && `Expression: ${ctx.expression}.`,
    ctx.cameraAngle && `${ctx.cameraAngle}, ${ctx.cameraShot || 'medium shot'}.`,
    ctx.clothingState && `Outfit: ${ctx.clothingState}.`,
    ctx.action && `${ctx.action}.`,
    ctx.mood && `Mood: ${ctx.mood}.`,
    ctx.colorGrade && `Color grade: ${ctx.colorGrade}.`,
    `High quality, photorealistic, professional fashion photography, magazine quality.`,
  ].filter(Boolean).join(' ');

  return {
    prompt,
    negativePrompt: 'bad quality, deformed, blurry, watermark, text',
  };
};

/**
 * FLUX PROMPT BUILDER (also used for Z-Image)
 * Natural language sentences, complete description
 */
const buildFluxPrompt = (ctx: PromptContext): { prompt: string } => {
  const prompt = [
    `A photorealistic, high-quality fashion photograph featuring the same model as throughout this photoset.`,
    `The model is a ${ctx.model.age}-year-old ${ctx.model.ethnicity} woman with ${ctx.model.skinTone} skin, ${ctx.model.hairColor} ${ctx.model.hairLength} ${ctx.model.hairTexture} hair, and ${ctx.model.eyeShape} ${ctx.model.eyeColor} eyes.`,
    `She has a ${ctx.model.bodyType} figure.`,
    `Setting: ${ctx.location.setting}. ${ctx.location.atmosphere}.`,
    `Lighting: ${ctx.location.lightingType} lighting from ${ctx.location.lightingDirection}, ${ctx.location.lightingQuality} quality with ${ctx.location.lightingColor} tones.`,
    ctx.pose && `She is ${ctx.pose.toLowerCase()}.`,
    ctx.expression && `Her expression is ${ctx.expression.toLowerCase()}.`,
    ctx.cameraAngle && `Shot from ${ctx.cameraAngle.toLowerCase()}.`,
    ctx.cameraShot && `${ctx.cameraShot}.`,
    ctx.clothingState && `Her clothing: ${ctx.clothingState.toLowerCase()}.`,
    ctx.action && `${ctx.action}.`,
    ctx.mood && `The overall mood is ${ctx.mood.toLowerCase()}.`,
    ctx.colorGrade && `Color treatment: ${ctx.colorGrade}.`,
    ctx.additionalDetails && ctx.additionalDetails,
    `Shot on Sony A7 IV, 85mm f/1.4, shallow depth of field. Magazine-quality fashion photography.`,
  ].filter(Boolean).join(' ');

  return { prompt };
};

/**
 * MIDJOURNEY PROMPT BUILDER
 * Short high-signal phrases with parameters
 */
const buildMidjourneyPrompt = (ctx: PromptContext): { prompt: string; parameters?: Record<string, unknown> } => {
  const modelSignature = `${ctx.model.ethnicity} female model, ${ctx.model.skinTone} skin, ${ctx.model.hairColor} ${ctx.model.hairLength} hair`;

  const elements = [
    'fashion editorial photograph',
    modelSignature,
    ctx.location.name,
    ctx.location.atmosphere,
    ctx.pose && ctx.pose.split(',')[0],
    ctx.expression && ctx.expression.split(',')[0],
    ctx.cameraShot,
    ctx.cameraAngle,
    ctx.mood,
    ctx.colorGrade,
    ctx.location.lightingType && `${ctx.location.lightingType} lighting`,
    'professional photography, magazine quality, high fashion',
  ].filter(Boolean);

  const promptText = elements.slice(0, 12).join(', ');
  const aspectRatio = ctx.aspectRatio || '3:4';
  const seed = ctx.seed || '';

  const prompt = `${promptText} --ar ${aspectRatio} --v 7 --s 200 --q 2${seed ? ` --seed ${seed}` : ''} --no blurry, deformed, low quality, watermark`;

  return {
    prompt,
    parameters: {
      version: 7,
      aspect_ratio: aspectRatio,
      stylize: 200,
      quality: 2,
      seed: ctx.seed,
    },
  };
};

/**
 * CHATGPT IMAGE PROMPT BUILDER
 * Detailed conversational paragraphs
 */
const buildChatGPTPrompt = (ctx: PromptContext): { prompt: string } => {
  const prompt = [
    `Create a professional, photorealistic fashion photograph that is part of a consistent photo series.`,
    ``,
    `THE MODEL (must remain exactly identical throughout this series): A ${ctx.model.age}-year-old ${ctx.model.ethnicity} woman.`,
    `Face: ${ctx.model.faceShape} face, ${ctx.model.eyeShape} ${ctx.model.eyeColor} eyes, ${ctx.model.lipsType}, ${ctx.model.cheekbones} cheekbones.`,
    `Skin: ${ctx.model.skinTone} complexion with ${ctx.model.skinTexture} texture.`,
    `Hair: ${ctx.model.hairColor} ${ctx.model.hairLength} ${ctx.model.hairTexture} hair in ${ctx.model.hairStyle}.`,
    `Body: ${ctx.model.bodyType} figure, ${ctx.model.height}.`,
    ``,
    `LOCATION (must remain identical): ${ctx.location.setting}. The atmosphere is ${ctx.location.atmosphere}.`,
    `LIGHTING (must remain identical): ${ctx.location.lightingType} lighting from ${ctx.location.lightingDirection}, ${ctx.location.lightingQuality} with ${ctx.location.lightingColor} tones.`,
    ``,
    `FOR THIS SPECIFIC IMAGE:`,
    ctx.pose && `Pose: ${ctx.pose}.`,
    ctx.expression && `Expression: ${ctx.expression}.`,
    ctx.cameraAngle && `Camera angle: ${ctx.cameraAngle}.`,
    ctx.cameraShot && `Framing: ${ctx.cameraShot}.`,
    ctx.clothingState && `Clothing state: ${ctx.clothingState}.`,
    ctx.action && `Action: ${ctx.action}.`,
    ctx.mood && `Mood: ${ctx.mood}.`,
    ``,
    `Style: Vogue or Harper's Bazaar quality. Shot on medium format camera. ${ctx.colorGrade || 'Natural color grade'}. Maximum resolution and detail. This should look indistinguishable from a real professional fashion photograph.`,
  ].filter(v => v !== undefined).join('\n');

  return { prompt };
};

/**
 * Get a phase-appropriate instruction for Flux Klein edit prompts
 */
const getPhaseInstruction = (phase: PhaseKey, imageNumber: number, totalInPhase: number): string => {
  const progressPercent = Math.round((imageNumber / totalInPhase) * 100);

  const instructions: Record<PhaseKey, string> = {
    arrival: `In this opening shot of the photoset,`,
    build: `As the session develops and the model settles in,`,
    peak: `At the peak of the session, most editorial and dynamic,`,
    intimate: `In this more intimate, closer moment,`,
    playful: `In this playful, joyful moment of natural spontaneity,`,
    windDown: `As the session winds down, in a more exploratory frame,`,
    closing: `In this closing image of the photoset,`,
  };

  return instructions[phase] || `For image ${imageNumber} of ${totalInPhase} in this phase,`;
};

/**
 * Generate the system prompt for LLM-based prompt generation
 * Used when we ask an AI model (Ollama, OpenAI, etc.) to generate prompts
 */
export const generateLLMSystemPrompt = (targetModel: ImageGenModel): string => {
  const guide = MODEL_PROMPT_GUIDES[targetModel];

  return `You are an expert fashion photography prompt engineer specializing in creating consistent AI image generation prompts for ${guide.name}.

PROMPT FORMAT: ${guide.format}
STYLE: ${guide.style}
MAX TOKENS: ${guide.maxTokens}
CONSISTENCY TECHNIQUE: ${guide.consistencyTechnique}

KEY PRINCIPLES FOR CONSISTENCY:
1. ANCHOR TOKENS: Specific descriptors for model appearance, location, and lighting MUST appear in every single prompt
2. ONLY VARY: Pose, expression, camera angle, framing, clothing state, and specific action
3. NEVER VARY: Model identity, location, base lighting, outfit identity (though state can change)
4. PHASE AWARENESS: Prompts must feel natural for their phase in the story arc
5. PROGRESSIVE NARRATIVE: The set tells a story — prompts should flow naturally from one to the next

${guide.negativePromptSupport ? 'Include a NEGATIVE PROMPT after each main prompt using format: NEGATIVE: [negative prompt content]' : ''}

TIPS FOR THIS MODEL:
${guide.tips.map(t => `- ${t}`).join('\n')}

Output ONLY the prompt text. No explanations. No markdown. Just the prompt.`;
};
