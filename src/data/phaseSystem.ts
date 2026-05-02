/**
 * Phase System — 7-Phase Story Arc for Consistent Photoset Narrative
 *
 * The phase system ensures every photoset tells a natural story through
 * visual progression. Each phase has specific characteristics that guide
 * prompt generation — pose types, clothing states, camera angles, and moods
 * that feel natural for that moment in the session story.
 *
 * Phase Distribution Logic:
 * - Total images are distributed proportionally based on defaultPercentage
 * - User can override any phase count during project creation
 * - The system auto-adjusts to maintain total image count
 *
 * Research basis: Fashion photography sessions naturally follow this arc.
 * Studios call it "warming up" → "finding the zone" → "the peak" →
 * "the magic moments" → "playing around" → "winding down" → "wrapping up"
 */

import type { Phase, PhaseKey } from '../types';

export const DEFAULT_PHASES: Phase[] = [
  {
    id: 'phase-arrival',
    key: 'arrival',
    name: 'Arrival & Opening',
    description:
      'The model arrives, settles into the space. Establishing shots, full looks, confident opening poses. ' +
      'Clothing is perfectly complete. Energy is fresh and purposeful.',
    imageCount: 0, // Set dynamically based on total count
    color: 'rose',
    icon: '🌅',
    defaultPercentage: 12,
    characteristics: [
      'Fully dressed, every detail perfect',
      'Standing or walking poses',
      'Full-body shots to establish the look',
      'Environmental shots showing the full location',
      'Confident, fresh expressions',
      'Establishing camera angles (eye level, slight low)',
      'Clean framing, complete composition',
      'Opening portfolio energy — strong and clear',
    ],
  },
  {
    id: 'phase-build',
    key: 'build',
    name: 'Build',
    description:
      'Settling in, exploring the space. More dynamic poses, beginning to interact with the environment. ' +
      'Still fully dressed but more relaxed. Expression range expanding.',
    imageCount: 0,
    color: 'orange',
    icon: '🔥',
    defaultPercentage: 16,
    characteristics: [
      'Outfit complete, slightly more relaxed presentation',
      'Exploring location — near window, on chair, at surface',
      'More varied angles — different camera heights',
      'Building expression variety — from neutral to engaged',
      'Beginning interaction with environment',
      'Mix of standing and seated poses',
      'Slightly more intimate camera proximity',
      'Story beginning to develop',
    ],
  },
  {
    id: 'phase-peak',
    key: 'peak',
    name: 'Peak',
    description:
      'The model is fully in their element. Most dynamic, most expressive, most editorial moments. ' +
      'The "hero shots" of the set. Maximum energy and creative expression.',
    imageCount: 0,
    color: 'amber',
    icon: '⚡',
    defaultPercentage: 18,
    characteristics: [
      'Maximum fashion energy — full look at its best',
      'Most dramatic poses and angles',
      'Hero shots — the editorial images',
      'Intense expressions — fierce, joyful, powerful',
      'Dynamic compositions and angles',
      'The defining images of the photoset',
      'Peak lighting use — most dramatic or beautiful',
      'These are the cover shots',
    ],
  },
  {
    id: 'phase-intimate',
    key: 'intimate',
    name: 'Intimate',
    description:
      'A shift to more personal, tender moments. Closer frames, quieter energy. ' +
      'The session breathes here. Subtle beauty, introspective moments.',
    imageCount: 0,
    color: 'pink',
    icon: '🌸',
    defaultPercentage: 15,
    characteristics: [
      'Closer camera, beauty-focused shots',
      'Quieter, more introspective expressions',
      'Intimate body language — self-touching, gentle poses',
      'Seated or reclined positions',
      'Soft lighting emphasis',
      'Details — jewelry, fabric, skin texture close-ups',
      'Story slows down — a breath in the narrative',
      'Clothing may begin to relax slightly',
    ],
  },
  {
    id: 'phase-playful',
    key: 'playful',
    name: 'Playful',
    description:
      'Natural joy and spontaneity emerge. Laughter, movement, fun moments. ' +
      'The model is completely comfortable. Candid-feeling shots, genuine emotion.',
    imageCount: 0,
    color: 'yellow',
    icon: '✨',
    defaultPercentage: 15,
    characteristics: [
      'Joyful, laughing, spontaneous expressions',
      'Movement — spinning, jumping, walking',
      'More casual clothing states — jacket off, more relaxed',
      'Candid-feeling, less posed',
      'Playful interactions with props or environment',
      'Dynamic camera — mid-movement captures',
      'Bright, lighter mood',
      'The human, relatable moments of the set',
    ],
  },
  {
    id: 'phase-windDown',
    key: 'windDown',
    name: 'Wind Down & Exploratory',
    description:
      'Slower pace, exploratory and experimental. Trying unusual angles and compositions. ' +
      'More relaxed clothing states. Beautiful, quiet moments of discovery.',
    imageCount: 0,
    color: 'purple',
    icon: '🌙',
    defaultPercentage: 14,
    characteristics: [
      'Clothing progressively more relaxed (jacket removed, shoes off)',
      'More experimental angles and compositions',
      'Slower, more contemplative energy',
      'Model exploring the space naturally',
      'Looking out windows, sitting near edges',
      'More abstract or conceptual shots',
      'Beautiful quiet moments',
      'The session settling into completeness',
    ],
  },
  {
    id: 'phase-closing',
    key: 'closing',
    name: 'Closing & Farewell',
    description:
      'The final images of the session. A sense of completion and wrap. ' +
      'Return to established elements but with a different, richer quality. ' +
      'The narrative comes full circle.',
    imageCount: 0,
    color: 'slate',
    icon: '🌠',
    defaultPercentage: 10,
    characteristics: [
      'Wrap-up energy — thoughtful, complete',
      'Return to strong poses but with warmth gained through session',
      'Final establishing shots of space',
      'Model looking away — end of journey',
      'Beautiful farewell compositions',
      'The session closing naturally',
      'Full circle — referencing opening shots',
      'Clothes may be most relaxed state in this phase',
    ],
  },
];

/**
 * Calculate image distribution across phases
 *
 * This algorithm distributes total images proportionally across phases,
 * ensuring each phase gets at least 1 image and the total always matches.
 *
 * @param totalImages - Total number of images in the photoset
 * @param overrides - Optional map of phase keys to override counts
 * @returns Phases with imageCount filled in
 */
export const calculatePhaseDistribution = (
  totalImages: number,
  overrides?: Partial<Record<PhaseKey, number>>
): Phase[] => {
  const phases = DEFAULT_PHASES.map(p => ({ ...p }));

  if (overrides) {
    // If user has overridden some phases, respect those and distribute remainder
    let locked = 0;
    let freePercentage = 100;

    phases.forEach(p => {
      if (overrides[p.key] !== undefined) {
        p.imageCount = overrides[p.key]!;
        locked += p.imageCount;
        freePercentage -= p.defaultPercentage;
      }
    });

    const remaining = totalImages - locked;
    if (remaining > 0) {
      const freePhasesToDistribute = phases.filter(p => overrides[p.key] === undefined);
      distributeImages(freePhasesToDistribute, remaining);
    }
  } else {
    // Pure percentage distribution
    distributeImages(phases, totalImages);
  }

  return phases;
};

/**
 * Internal helper: distribute images across phases proportionally
 */
const distributeImages = (phases: Phase[], total: number): void => {
  const totalPercent = phases.reduce((sum, p) => sum + p.defaultPercentage, 0);

  // First pass: assign floor values
  let assigned = 0;
  phases.forEach(p => {
    p.imageCount = Math.max(1, Math.floor((p.defaultPercentage / totalPercent) * total));
    assigned += p.imageCount;
  });

  // Second pass: distribute remainder to phases in order of decimal remainder (largest first)
  let remainder = total - assigned;
  if (remainder > 0) {
    const withRemainders = phases
      .map(p => ({
        phase: p,
        decimal: ((p.defaultPercentage / totalPercent) * total) % 1,
      }))
      .sort((a, b) => b.decimal - a.decimal);

    for (let i = 0; i < remainder; i++) {
      withRemainders[i % withRemainders.length].phase.imageCount++;
    }
  }
};

/**
 * Get phase-specific vocabulary preferences
 * This guides prompt generation to select appropriate vocab for each phase
 */
export const PHASE_VOCAB_PREFERENCES: Record<PhaseKey, {
  preferredExpressions: string[];
  preferredClothingStates: string[];
  preferredMoods: string[];
  preferredShotTypes: string[];
  avoidExpressions?: string[];
}> = {
  arrival: {
    preferredExpressions: ['Direct gaze into camera', 'Subtle confident smile', 'Neutral expression, strong gaze'],
    preferredClothingStates: ['Fully dressed, outfit complete', 'Jacket on, buttoned'],
    preferredMoods: ['Confident and assertive', 'Fierce and powerful'],
    preferredShotTypes: ['Full body shot', 'Wide shot', 'Medium full shot (MFS)', 'Fashion editorial shot'],
  },
  build: {
    preferredExpressions: ['Soft, inviting gaze', 'Thoughtful, brow slightly furrowed', 'Three-quarter turn to camera'],
    preferredClothingStates: ['Fully dressed, outfit complete', 'Jacket open, unbuttoned casually'],
    preferredMoods: ['Quiet confidence', 'Artistic and conceptual'],
    preferredShotTypes: ['Medium shot (MS)', 'Medium full shot (MFS)', 'Environmental portrait'],
  },
  peak: {
    preferredExpressions: ['Fierce, determined look', 'Direct gaze into camera', 'Neutral expression, strong gaze'],
    preferredClothingStates: ['Fully dressed, outfit complete', 'Jacket open, unbuttoned casually'],
    preferredMoods: ['Fierce and powerful', 'Electric and charged', 'Regal and majestic'],
    preferredShotTypes: ['Fashion editorial shot', 'Power pose shot', 'Full body shot', 'Close-up (CU)'],
  },
  intimate: {
    preferredExpressions: ['Looking away, dreamy', 'Eyes closed, serene', 'Soft gaze, mouth slightly open'],
    preferredClothingStates: ['Jacket draping off one shoulder', 'Top untucked, casual'],
    preferredMoods: ['Vulnerable and open', 'Sensual and intimate', 'Melancholic and wistful'],
    preferredShotTypes: ['Close-up (CU)', 'Medium close-up (MCU)', 'Beauty shot', 'Detail shot'],
  },
  playful: {
    preferredExpressions: ['Full open smile, teeth showing', 'Laughing naturally', 'Eyes lit with mischief'],
    preferredClothingStates: ['Jacket set aside on surface', 'Outer layer removed, inner visible'],
    preferredMoods: ['Playful and joyful', 'Carefree and liberated'],
    preferredShotTypes: ['Lifestyle shot', 'Candid style shot', 'Medium shot (MS)'],
  },
  windDown: {
    preferredExpressions: ['Looking down thoughtfully', 'Wistful, faraway look', 'Profile view, chin lifted'],
    preferredClothingStates: ['Outer layer removed, inner visible', 'Shoes removed, barefoot'],
    preferredMoods: ['Melancholic and wistful', 'Introspective and quiet', 'Serene and peaceful'],
    preferredShotTypes: ['Environmental portrait', 'Wide shot', 'Silhouette shot'],
  },
  closing: {
    preferredExpressions: ['Looking away, dreamy', 'Profile view, chin lifted', 'Soft closed-mouth smile'],
    preferredClothingStates: ['Outer layer removed, inner visible', 'Hair let down from updo'],
    preferredMoods: ['Nostalgic and romantic', 'Serene and peaceful', 'Introspective and quiet'],
    preferredShotTypes: ['Full body shot', 'Wide shot', 'Silhouette shot', 'Environmental portrait'],
  },
};
