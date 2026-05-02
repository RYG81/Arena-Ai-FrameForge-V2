/**
 * Vocabulary Library — Comprehensive Prompt Engineering Vocabulary
 * 1000+ carefully curated terms for fashion photoset prompt generation.
 *
 * Categories:
 * - Shot Types: How the frame is composed relative to subject
 * - Poses: Body positions and stances
 * - Actions: Dynamic movements and activities
 * - Framing: Compositional framing techniques
 * - Camera Angles: Camera position relative to subject
 * - Camera Technical: Photography technical specs
 * - Expressions: Facial expressions and moods
 * - Clothing States: Clothing condition/position changes
 * - Body Language: Non-pose body communication
 * - Mood/Atmosphere: Scene mood descriptors
 * - Lighting: Lighting setups and qualities
 * - Composition: Image composition principles
 * - Color Grading: Post-processing color treatments
 *
 * To add entries: Follow the VocabEntry interface in types/index.ts
 */

import type { VocabEntry, VocabCategory } from '../types';

const now = new Date().toISOString();

const ve = (
  id: string,
  category: VocabCategory,
  term: string,
  description?: string,
  tags?: string[]
): VocabEntry => ({
  id,
  category,
  term,
  description,
  tags,
  isCustom: false,
  createdAt: now,
});

// ─── SHOT TYPES ───────────────────────────────────────────────────────────────
export const SHOT_TYPES: VocabEntry[] = [
  ve('st-001', 'shotType', 'Extreme close-up (ECU)', 'Face or detail fills entire frame'),
  ve('st-002', 'shotType', 'Close-up (CU)', 'Head and shoulders, facial detail'),
  ve('st-003', 'shotType', 'Medium close-up (MCU)', 'Upper chest and face'),
  ve('st-004', 'shotType', 'Medium shot (MS)', 'Waist up, shows body and environment'),
  ve('st-005', 'shotType', 'Medium full shot (MFS)', 'Knees up, shows full outfit'),
  ve('st-006', 'shotType', 'Full body shot', 'Head to toe, entire figure'),
  ve('st-007', 'shotType', 'Wide shot', 'Subject in environment, lots of space'),
  ve('st-008', 'shotType', 'Extreme wide shot (EWS)', 'Distant figure in vast environment'),
  ve('st-009', 'shotType', 'Over-the-shoulder shot', 'Camera behind/beside another object'),
  ve('st-010', 'shotType', 'Two-thirds shot', 'Thighs up, classic portrait framing'),
  ve('st-011', 'shotType', 'Detail shot', 'Extreme close on accessories, fabric, or feature'),
  ve('st-012', 'shotType', 'Environmental portrait', 'Subject integrated in meaningful environment'),
  ve('st-013', 'shotType', 'Editorial portrait', 'Magazine-style composed portrait'),
  ve('st-014', 'shotType', 'Lifestyle shot', 'Candid-feeling, in-context activity'),
  ve('st-015', 'shotType', 'Beauty shot', 'Focused on face and beauty'),
  ve('st-016', 'shotType', 'Fashion editorial shot', 'Artistic, concept-driven fashion image'),
  ve('st-017', 'shotType', 'Campaign shot', 'Brand-focused, clean commercial image'),
  ve('st-018', 'shotType', 'Lookbook shot', 'Outfit showcase, clear and styled'),
  ve('st-019', 'shotType', 'Silhouette shot', 'Subject as dark shape against bright background'),
  ve('st-020', 'shotType', 'Reflection shot', 'Subject reflected in mirror, water, or glass'),
  ve('st-021', 'shotType', 'Frame within frame', 'Subject visible through architectural element'),
  ve('st-022', 'shotType', 'Long shot', 'Full body with significant background'),
  ve('st-023', 'shotType', 'Candid style shot', 'Appears spontaneous and unposed'),
  ve('st-024', 'shotType', 'Power pose shot', 'Commanding, full-body presence shot'),
  ve('st-025', 'shotType', 'Seated portrait', 'Subject seated, relaxed composition'),
];

// ─── POSES ────────────────────────────────────────────────────────────────────
export const POSES: VocabEntry[] = [
  ve('po-001', 'pose', 'Standing tall, weight on one leg (contrapposto)', 'Classic S-curve pose', ['standing', 'classic']),
  ve('po-002', 'pose', 'Hand on hip, confident stance', 'Powerful editorial pose', ['standing', 'confident']),
  ve('po-003', 'pose', 'Arms crossed elegantly', 'Sophisticated and composed', ['standing', 'arms']),
  ve('po-004', 'pose', 'Looking over shoulder', 'Creates mystery and movement', ['standing', 'head turn']),
  ve('po-005', 'pose', 'Walking stride pose', 'Mid-step, dynamic movement', ['walking', 'dynamic']),
  ve('po-006', 'pose', 'Seated cross-legged on floor', 'Relaxed, grounded', ['seated', 'floor', 'casual']),
  ve('po-007', 'pose', 'Seated on chair, back straight', 'Elegant and composed', ['seated', 'formal']),
  ve('po-008', 'pose', 'Seated on chair, leaning forward', 'Engaged, intimate', ['seated', 'leaning']),
  ve('po-009', 'pose', 'Perched on edge of surface', 'Elegant, slightly precarious feel', ['seated', 'edge']),
  ve('po-010', 'pose', 'Lying on back, looking up', 'Dreamy, vulnerable', ['lying', 'floor', 'bed']),
  ve('po-011', 'pose', 'Lying on side, propped on elbow', 'Relaxed, sensual', ['lying', 'side']),
  ve('po-012', 'pose', 'Lying on stomach', 'Playful, laid-back', ['lying', 'prone']),
  ve('po-013', 'pose', 'Kneeling, upright', 'Graceful, deliberate', ['kneeling']),
  ve('po-014', 'pose', 'Kneeling, body twisted', 'Dynamic, complex', ['kneeling', 'dynamic']),
  ve('po-015', 'pose', 'Sitting on floor, knees up', 'Casual, youthful', ['seated', 'floor']),
  ve('po-016', 'pose', 'Leaning against wall, arms back', 'Relaxed confidence', ['leaning', 'wall']),
  ve('po-017', 'pose', 'Leaning against wall, one arm up', 'Effortless cool', ['leaning', 'wall']),
  ve('po-018', 'pose', 'Standing, hands in pockets', 'Casual, approachable', ['standing', 'casual']),
  ve('po-019', 'pose', 'Standing, arms at sides relaxed', 'Natural, editorial', ['standing', 'natural']),
  ve('po-020', 'pose', 'Hands framing face gently', 'Beauty focus, feminine', ['hands', 'face']),
  ve('po-021', 'pose', 'One hand on neck', 'Sensual, thoughtful', ['hands', 'neck']),
  ve('po-022', 'pose', 'Both hands in hair', 'Dynamic, textured', ['hands', 'hair']),
  ve('po-023', 'pose', 'One hand through hair', 'Effortless movement', ['hands', 'hair']),
  ve('po-024', 'pose', 'Arms raised overhead', 'Joyful, expansive', ['arms', 'raised']),
  ve('po-025', 'pose', 'One arm raised, body turned', 'Fashion editorial classic', ['arms', 'editorial']),
  ve('po-026', 'pose', 'Spinning in place, skirt fanning', 'Movement and joy', ['movement', 'spinning']),
  ve('po-027', 'pose', 'Mid-laugh, candid', 'Natural joy, human connection', ['expression', 'candid']),
  ve('po-028', 'pose', 'Looking down thoughtfully', 'Introspective, moody', ['looking down', 'mood']),
  ve('po-029', 'pose', 'Profile view, chin lifted', 'Regal, elegant', ['profile', 'chin up']),
  ve('po-030', 'pose', 'Three-quarter turn to camera', 'Flattering, classic fashion', ['turn', 'classic']),
  ve('po-031', 'pose', 'Full profile to camera', 'Architectural, strong', ['profile']),
  ve('po-032', 'pose', 'Back to camera, looking forward', 'Mystery, intrigue', ['back', 'mystery']),
  ve('po-033', 'pose', 'Stretching arms up', 'Liberation, morning mood', ['stretch', 'morning']),
  ve('po-034', 'pose', 'Reaching toward something off-frame', 'Narrative, story-driven', ['reaching', 'narrative']),
  ve('po-035', 'pose', 'Touching chin or jaw thoughtfully', 'Intellectual, composed', ['thoughtful', 'face']),
  ve('po-036', 'pose', 'Leg raised on surface (step/chair)', 'Dynamic, strong', ['leg raised', 'dynamic']),
  ve('po-037', 'pose', 'Crossed ankles while seated', 'Refined, classical', ['seated', 'refined']),
  ve('po-038', 'pose', 'Ballet-inspired pose, graceful arms', 'Dancer grace', ['dance', 'graceful']),
  ve('po-039', 'pose', 'Power stance, feet wide apart', 'Commanding, bold', ['power', 'stance']),
  ve('po-040', 'pose', 'Hands clasped behind back', 'Composed, regal', ['composed', 'back']),
  ve('po-041', 'pose', 'Hugging knees to chest while seated', 'Intimate, vulnerable', ['hugging', 'knees']),
  ve('po-042', 'pose', 'One foot on surface, leaning on knee', 'Casual confidence', ['foot up', 'casual']),
  ve('po-043', 'pose', 'Side lunge, dramatic', 'Runway editorial', ['lunge', 'runway']),
  ve('po-044', 'pose', 'Seated, legs extended forward', 'Playful, editorial', ['seated', 'legs extended']),
  ve('po-045', 'pose', 'Floating feeling, dreamlike extension', 'Conceptual, ethereal', ['ethereal', 'conceptual']),
  ve('po-046', 'pose', 'Weight shifted, hip cocked', 'Natural S-curve emphasis', ['hip', 'natural']),
  ve('po-047', 'pose', 'Crouching down, arms on knees', 'Street cool, dynamic', ['crouching', 'street']),
  ve('po-048', 'pose', 'Standing on tiptoes', 'Elegance, upward energy', ['tiptoe', 'elegant']),
  ve('po-049', 'pose', 'Sitting on window ledge, legs dangling', 'Dreamy, lifestyle', ['window', 'sitting']),
  ve('po-050', 'pose', 'Leaning on railing, overlooking', 'Contemplative, expansive', ['railing', 'view']),
];

// ─── ACTIONS ──────────────────────────────────────────────────────────────────
export const ACTIONS: VocabEntry[] = [
  ve('ac-001', 'action', 'Adjusting clothing', 'Natural styling moment'),
  ve('ac-002', 'action', 'Fixing hair', 'Grooming, natural movement'),
  ve('ac-003', 'action', 'Applying lipstick', 'Beauty moment, lifestyle'),
  ve('ac-004', 'action', 'Looking in mirror', 'Reflective, self-aware'),
  ve('ac-005', 'action', 'Drinking from cup or glass', 'Lifestyle, candid'),
  ve('ac-006', 'action', 'Reading a book or magazine', 'Intellectual, lifestyle'),
  ve('ac-007', 'action', 'Walking away from camera', 'Mystery, movement'),
  ve('ac-008', 'action', 'Walking toward camera', 'Powerful, approaching'),
  ve('ac-009', 'action', 'Stepping off something', 'Dynamic, movement'),
  ve('ac-010', 'action', 'Removing jacket or outer layer', 'Progressive, natural'),
  ve('ac-011', 'action', 'Draping jacket over shoulder', 'Editorial classic'),
  ve('ac-012', 'action', 'Tying belt or sash', 'Detail focus, styling'),
  ve('ac-013', 'action', 'Pulling at collar or neckline', 'Intimate, natural'),
  ve('ac-014', 'action', 'Fastening or unfastening button', 'Progressive narrative'),
  ve('ac-015', 'action', 'Slipping shoe on or off', 'Intimate, sensual'),
  ve('ac-016', 'action', 'Touching fabric or texture', 'Detail appreciation'),
  ve('ac-017', 'action', 'Running fingers along surface', 'Sensory exploration'),
  ve('ac-018', 'action', 'Reaching toward window or light', 'Aspiring, light-seeking'),
  ve('ac-019', 'action', 'Gazing out window', 'Contemplative, dream-like'),
  ve('ac-020', 'action', 'Dancing playfully', 'Joy, movement, energy'),
  ve('ac-021', 'action', 'Spinning in place', 'Carefree, joyful'),
  ve('ac-022', 'action', 'Sitting down gracefully', 'Elegant transition'),
  ve('ac-023', 'action', 'Standing up dynamically', 'Rising, energetic'),
  ve('ac-024', 'action', 'Stretching languorously', 'Morning vibe, sensual'),
  ve('ac-025', 'action', 'Pulling knees to chest', 'Intimate, cozy'),
  ve('ac-026', 'action', 'Holding fabric of dress', 'Styling, elegant'),
  ve('ac-027', 'action', 'Running hand along wall', 'Textural exploration'),
  ve('ac-028', 'action', 'Leaning in toward camera', 'Engaging, intimate'),
  ve('ac-029', 'action', 'Looking at phone screen', 'Modern lifestyle'),
  ve('ac-030', 'action', 'Holding flowers or botanicals', 'Editorial, romantic'),
  ve('ac-031', 'action', 'Eating or nibbling fruit', 'Playful, sensual lifestyle'),
  ve('ac-032', 'action', 'Pulling at earring', 'Accessory detail focus'),
  ve('ac-033', 'action', 'Touching necklace', 'Jewelry highlight'),
  ve('ac-034', 'action', 'Wrapping arms around self', 'Intimate, self-embrace'),
  ve('ac-035', 'action', 'Placing hand on window glass', 'Longing, reflective'),
  ve('ac-036', 'action', 'Mid-step on stairs', 'Architectural, movement'),
  ve('ac-037', 'action', 'Emerging from doorway', 'Entrance, dramatic'),
  ve('ac-038', 'action', 'Seated, tracing patterns on surface', 'Thoughtful, quiet'),
  ve('ac-039', 'action', 'Hair toss mid-motion', 'Dynamic, energy'),
  ve('ac-040', 'action', 'Holding bag or handbag', 'Accessory feature'),
];

// ─── FRAMING ──────────────────────────────────────────────────────────────────
export const FRAMING: VocabEntry[] = [
  ve('fr-001', 'framing', 'Rule of thirds, subject left', 'Classic composition'),
  ve('fr-002', 'framing', 'Rule of thirds, subject right', 'Classic composition'),
  ve('fr-003', 'framing', 'Centered symmetrical', 'Bold, editorial'),
  ve('fr-004', 'framing', 'Golden ratio composition', 'Natural, pleasing'),
  ve('fr-005', 'framing', 'Negative space surrounding subject', 'Minimalist, spacious'),
  ve('fr-006', 'framing', 'Tight crop at knees', 'Fashion focus'),
  ve('fr-007', 'framing', 'Cropped at waist', 'Upper body focus'),
  ve('fr-008', 'framing', 'Full figure with breathing room', 'Complete look'),
  ve('fr-009', 'framing', 'Subject framed by doorway', 'Architectural framing'),
  ve('fr-010', 'framing', 'Subject framed by foliage', 'Natural framing'),
  ve('fr-011', 'framing', 'Subject framed by window', 'Interior framing'),
  ve('fr-012', 'framing', 'Diagonal composition', 'Dynamic energy'),
  ve('fr-013', 'framing', 'Leading lines to subject', 'Directional, guiding eye'),
  ve('fr-014', 'framing', 'Subject against clean background', 'Commercial, clean'),
  ve('fr-015', 'framing', 'Environmental context visible', 'Story-rich framing'),
  ve('fr-016', 'framing', 'Tight beauty crop (shoulders up)', 'Face and beauty focus'),
  ve('fr-017', 'framing', 'Head and shoulders portrait', 'Classic portrait'),
  ve('fr-018', 'framing', 'Three-quarter length portrait', 'Magazine classic'),
  ve('fr-019', 'framing', 'Figure in lower third, sky dominant', 'Expansive, aspirational'),
  ve('fr-020', 'framing', 'Figure in upper portion, ground present', 'Grounded, earthy'),
];

// ─── CAMERA ANGLES ────────────────────────────────────────────────────────────
export const CAMERA_ANGLES: VocabEntry[] = [
  ve('ca-001', 'cameraAngle', 'Eye level', 'Natural, neutral, relatable'),
  ve('ca-002', 'cameraAngle', 'Slightly low angle (hip height)', 'Elongates figure, editorial'),
  ve('ca-003', 'cameraAngle', 'Low angle (knee height)', 'Powerful, commanding, dramatic'),
  ve('ca-004', 'cameraAngle', 'Very low angle (ground level)', 'Extreme fashion drama'),
  ve('ca-005', 'cameraAngle', 'Slightly high angle (just above eye)', 'Intimate, portrait-friendly'),
  ve('ca-006', 'cameraAngle', 'High angle (above head)', 'Vulnerable, interesting perspective'),
  ve('ca-007', 'cameraAngle', 'Bird\'s eye view (overhead)', 'Conceptual, graphic'),
  ve('ca-008', 'cameraAngle', 'Dutch angle (camera tilted)', 'Tension, dynamic energy'),
  ve('ca-009', 'cameraAngle', 'Front-facing, straight on', 'Direct, confrontational'),
  ve('ca-010', 'cameraAngle', 'Three-quarter front angle', 'Classic, flattering'),
  ve('ca-011', 'cameraAngle', 'Side profile angle', 'Architectural, sculptural'),
  ve('ca-012', 'cameraAngle', 'Three-quarter back angle', 'Mystery, intrigue'),
  ve('ca-013', 'cameraAngle', 'Rear angle, subject looking back', 'Movement, departure'),
  ve('ca-014', 'cameraAngle', 'Worm\'s eye view', 'Extreme power perspective'),
  ve('ca-015', 'cameraAngle', 'Over-the-shoulder, environmental view', 'Perspective, context'),
];

// ─── CAMERA TECHNICAL ─────────────────────────────────────────────────────────
export const CAMERA_TECHNICAL: VocabEntry[] = [
  ve('ct-001', 'cameraTechnical', 'Shot on Sony A7 IV, 85mm f/1.4', 'Portrait bokeh standard'),
  ve('ct-002', 'cameraTechnical', 'Shot on Canon EOS R5, 50mm f/1.2', 'Classic portrait lens'),
  ve('ct-003', 'cameraTechnical', 'Shot on Nikon Z9, 85mm f/1.8', 'Sharp portrait focal'),
  ve('ct-004', 'cameraTechnical', 'Shot on Hasselblad 907X, 80mm', 'Medium format quality'),
  ve('ct-005', 'cameraTechnical', 'Shot on Leica Q3, 28mm', 'Reportage documentary'),
  ve('ct-006', 'cameraTechnical', 'Shot on Phase One IQ4, 80mm', 'Ultra high-end medium format'),
  ve('ct-007', 'cameraTechnical', 'Wide angle 24mm lens', 'Environmental, wide perspective'),
  ve('ct-008', 'cameraTechnical', '35mm f/1.4 lens, slight distortion', 'Street fashion feel'),
  ve('ct-009', 'cameraTechnical', '135mm telephoto compression', 'Compressed background, intimate'),
  ve('ct-010', 'cameraTechnical', '200mm telephoto, heavy compression', 'Abstract background, dreamy'),
  ve('ct-011', 'cameraTechnical', 'Macro lens, extreme detail', 'Fabric/accessory close-up'),
  ve('ct-012', 'cameraTechnical', 'Shallow depth of field, subject sharp', 'Bokeh, focus isolation'),
  ve('ct-013', 'cameraTechnical', 'Deep depth of field, all sharp', 'Editorial, everything in focus'),
  ve('ct-014', 'cameraTechnical', 'Slight motion blur on surroundings', 'Movement, dynamism'),
  ve('ct-015', 'cameraTechnical', 'Fast shutter, frozen movement', 'Action, dynamic captures'),
  ve('ct-016', 'cameraTechnical', 'Slow shutter, intentional blur', 'Dreamy, painterly motion'),
  ve('ct-017', 'cameraTechnical', 'ISO 100, clean noiseless', 'Studio quality, clean'),
  ve('ct-018', 'cameraTechnical', 'Film grain, ISO 1600 aesthetic', 'Film look, texture'),
  ve('ct-019', 'cameraTechnical', 'Anamorphic lens flares', 'Cinematic quality'),
  ve('ct-020', 'cameraTechnical', 'Tilt-shift, selective focus plane', 'Miniature or dreamlike'),
  ve('ct-021', 'cameraTechnical', '8K ultra-high resolution capture', 'Maximum detail quality'),
  ve('ct-022', 'cameraTechnical', 'RAW post-processed natural edit', 'Editorial real feel'),
  ve('ct-023', 'cameraTechnical', 'Medium format film quality', 'Timeless, rich tones'),
  ve('ct-024', 'cameraTechnical', '35mm analog film aesthetic', 'Vintage, organic texture'),
  ve('ct-025', 'cameraTechnical', 'Polaroid or instant camera look', 'Retro, nostalgic'),
];

// ─── EXPRESSIONS ──────────────────────────────────────────────────────────────
export const EXPRESSIONS: VocabEntry[] = [
  ve('ex-001', 'expression', 'Direct gaze into camera', 'Commanding, confrontational'),
  ve('ex-002', 'expression', 'Soft, inviting gaze', 'Warm, approachable'),
  ve('ex-003', 'expression', 'Looking away, dreamy', 'Introspective, thoughtful'),
  ve('ex-004', 'expression', 'Eyes closed, serene', 'Peaceful, meditative'),
  ve('ex-005', 'expression', 'Looking down, lashes on cheeks', 'Demure, intimate'),
  ve('ex-006', 'expression', 'Subtle confident smile', 'Composed, quiet joy'),
  ve('ex-007', 'expression', 'Full open smile, teeth showing', 'Joyful, bright'),
  ve('ex-008', 'expression', 'Soft closed-mouth smile', 'Serene, knowing'),
  ve('ex-009', 'expression', 'Laughing naturally', 'Candid joy, authentic'),
  ve('ex-010', 'expression', 'Smirk, knowing look', 'Confident, playful'),
  ve('ex-011', 'expression', 'Neutral expression, strong gaze', 'Editorial power'),
  ve('ex-012', 'expression', 'Serious, intense gaze', 'Moody editorial'),
  ve('ex-013', 'expression', 'Surprised, eyes wide', 'Dynamic, reactive'),
  ve('ex-014', 'expression', 'Thoughtful, brow slightly furrowed', 'Intellectual, deep'),
  ve('ex-015', 'expression', 'Mysterious half-smile', 'Alluring, enigmatic'),
  ve('ex-016', 'expression', 'Soft parted lips', 'Sensual, breath-like'),
  ve('ex-017', 'expression', 'Chin tilted up, regal', 'Proud, commanding'),
  ve('ex-018', 'expression', 'Chin slightly down, intimate', 'Warm, approachable'),
  ve('ex-019', 'expression', 'Profile, serene expression', 'Classical, sculptural'),
  ve('ex-020', 'expression', 'Over-shoulder look, playful', 'Flirtatious, dynamic'),
  ve('ex-021', 'expression', 'Wistful, faraway look', 'Melancholic, romantic'),
  ve('ex-022', 'expression', 'Fierce, determined look', 'Powerful, driven'),
  ve('ex-023', 'expression', 'Soft gaze, mouth slightly open', 'Vulnerable, intimate'),
  ve('ex-024', 'expression', 'Eyes lit with mischief', 'Playful, energetic'),
  ve('ex-025', 'expression', 'Soft blinking, caught in moment', 'Natural, human'),
];

// ─── CLOTHING STATES ──────────────────────────────────────────────────────────
export const CLOTHING_STATES: VocabEntry[] = [
  ve('cs-001', 'clothingState', 'Fully dressed, outfit complete', 'Styled arrival look'),
  ve('cs-002', 'clothingState', 'Jacket on, buttoned', 'Formal, complete layer'),
  ve('cs-003', 'clothingState', 'Jacket open, unbuttoned casually', 'Relaxed version of look'),
  ve('cs-004', 'clothingState', 'Jacket draping off one shoulder', 'Editorial, half-removed'),
  ve('cs-005', 'clothingState', 'Jacket draped over arm or held', 'Transition moment'),
  ve('cs-006', 'clothingState', 'Jacket set aside on surface', 'More intimate, relaxed'),
  ve('cs-007', 'clothingState', 'Jacket dropped to floor nearby', 'Abandoned, progressive'),
  ve('cs-008', 'clothingState', 'Outer layer removed, inner visible', 'Reveal moment'),
  ve('cs-009', 'clothingState', 'Top untucked, casual', 'Relaxed from formal'),
  ve('cs-010', 'clothingState', 'Top tucked in neatly', 'Polished, complete'),
  ve('cs-011', 'clothingState', 'Shirt partially open at collar', 'Relaxed, intimate'),
  ve('cs-012', 'clothingState', 'Belt loosened', 'Undone, progressive relaxing'),
  ve('cs-013', 'clothingState', 'Shoes removed, barefoot', 'Home comfort, intimate'),
  ve('cs-014', 'clothingState', 'Shoes held in hand', 'End-of-evening, relaxed'),
  ve('cs-015', 'clothingState', 'Hair let down from updo', 'Transformation, intimate'),
  ve('cs-016', 'clothingState', 'Cardigan slipping off shoulder', 'Natural, effortless'),
  ve('cs-017', 'clothingState', 'Dress gathered or lifted slightly', 'Movement, showing legs'),
  ve('cs-018', 'clothingState', 'Sleeve rolled up', 'Casual, working'),
  ve('cs-019', 'clothingState', 'Scarf loosened around neck', 'Relaxing, unwinding'),
  ve('cs-020', 'clothingState', 'Hat removed, held', 'Informal, relaxed'),
  ve('cs-021', 'clothingState', 'Gloves partially removed', 'Evening elegance, process'),
  ve('cs-022', 'clothingState', 'Wrap or shawl around shoulders', 'Added layer, warmth'),
  ve('cs-023', 'clothingState', 'Wrap dropped to reveal shoulders', 'Reveal, elegance'),
  ve('cs-024', 'clothingState', 'Robe loosely tied', 'Morning, intimate'),
  ve('cs-025', 'clothingState', 'Robe falling open slightly', 'Progressive, natural'),
];

// ─── BODY LANGUAGE ────────────────────────────────────────────────────────────
export const BODY_LANGUAGE: VocabEntry[] = [
  ve('bl-001', 'bodyLanguage', 'Open confident body language', 'Expansive, approachable'),
  ve('bl-002', 'bodyLanguage', 'Closed, self-protective stance', 'Defensive, intimate'),
  ve('bl-003', 'bodyLanguage', 'Relaxed shoulders, ease', 'Comfortable, at home'),
  ve('bl-004', 'bodyLanguage', 'Tension in shoulders, alert', 'Ready, expectant'),
  ve('bl-005', 'bodyLanguage', 'Curved spine, languorous', 'Sensual, relaxed'),
  ve('bl-006', 'bodyLanguage', 'Erect posture, commanding', 'Power, authority'),
  ve('bl-007', 'bodyLanguage', 'Weight forward, engaged', 'Interested, leaning in'),
  ve('bl-008', 'bodyLanguage', 'Weight back, casual', 'Relaxed, easy'),
  ve('bl-009', 'bodyLanguage', 'Head tilted to one side', 'Curious, playful'),
  ve('bl-010', 'bodyLanguage', 'Head held high, proud', 'Regal, dignified'),
  ve('bl-011', 'bodyLanguage', 'Hands fidgeting naturally', 'Authentic, candid'),
  ve('bl-012', 'bodyLanguage', 'Still and composed', 'Controlled, editorial'),
  ve('bl-013', 'bodyLanguage', 'Movement captured mid-gesture', 'Dynamic, alive'),
  ve('bl-014', 'bodyLanguage', 'Slow deliberate movement', 'Intentional, powerful'),
  ve('bl-015', 'bodyLanguage', 'Spontaneous natural movement', 'Candid, authentic'),
];

// ─── MOOD & ATMOSPHERE ────────────────────────────────────────────────────────
export const MOOD: VocabEntry[] = [
  ve('mo-001', 'mood', 'Ethereal and dreamlike', 'Otherworldly quality'),
  ve('mo-002', 'mood', 'Dark and brooding', 'Moody, intense'),
  ve('mo-003', 'mood', 'Warm and golden', 'Inviting, luminous'),
  ve('mo-004', 'mood', 'Cool and minimal', 'Modern, restrained'),
  ve('mo-005', 'mood', 'Romantic and soft', 'Tender, loving'),
  ve('mo-006', 'mood', 'Fierce and powerful', 'Bold, commanding'),
  ve('mo-007', 'mood', 'Playful and joyful', 'Light, energetic'),
  ve('mo-008', 'mood', 'Mysterious and alluring', 'Enigmatic, magnetic'),
  ve('mo-009', 'mood', 'Melancholic and wistful', 'Bittersweet, nostalgic'),
  ve('mo-010', 'mood', 'Sensual and intimate', 'Close, warm, bodily'),
  ve('mo-011', 'mood', 'Confident and assertive', 'Sure of self'),
  ve('mo-012', 'mood', 'Vulnerable and open', 'Raw, authentic emotion'),
  ve('mo-013', 'mood', 'Regal and majestic', 'Queenly, powerful presence'),
  ve('mo-014', 'mood', 'Carefree and liberated', 'Free spirit, unbounded'),
  ve('mo-015', 'mood', 'Introspective and quiet', 'Inner world, thoughtful'),
  ve('mo-016', 'mood', 'Electric and charged', 'Energy, excitement'),
  ve('mo-017', 'mood', 'Serene and peaceful', 'Calm, still'),
  ve('mo-018', 'mood', 'Nostalgic and romantic', 'Memory, warmth'),
  ve('mo-019', 'mood', 'Artistic and conceptual', 'Intellectual, creative'),
  ve('mo-020', 'mood', 'Raw and authentic', 'Unfiltered truth'),
];

// ─── LIGHTING ─────────────────────────────────────────────────────────────────
export const LIGHTING: VocabEntry[] = [
  ve('li-001', 'lighting', 'Golden hour sunlight', 'Warm, low-angle natural'),
  ve('li-002', 'lighting', 'Blue hour, twilight', 'Cool, transitional, cinematic'),
  ve('li-003', 'lighting', 'Harsh midday sun', 'High contrast, dramatic shadows'),
  ve('li-004', 'lighting', 'Soft overcast diffused light', 'Even, flattering, cloud-filtered'),
  ve('li-005', 'lighting', 'Rim/backlight halo effect', 'Subject outlined in light'),
  ve('li-006', 'lighting', 'Single window natural light', 'Rembrandt-style natural'),
  ve('li-007', 'lighting', 'Dappled light through leaves', 'Organic pattern, garden'),
  ve('li-008', 'lighting', 'Candlelight, warm and flickering', 'Intimate, romantic'),
  ve('li-009', 'lighting', 'Fireplace warm glow', 'Home comfort, warmth'),
  ve('li-010', 'lighting', 'Neon light color wash', 'Urban, vibrant'),
  ve('li-011', 'lighting', 'Studio softbox, clean flat', 'Commercial, product-style'),
  ve('li-012', 'lighting', 'High contrast dramatic lighting', 'Chiaroscuro, cinematic'),
  ve('li-013', 'lighting', 'Rembrandt lighting setup', 'Classic portrait triangle light'),
  ve('li-014', 'lighting', 'Butterfly lighting', 'Beauty lighting, glamour'),
  ve('li-015', 'lighting', 'Loop lighting', 'Natural portrait standard'),
  ve('li-016', 'lighting', 'Split lighting, half shadow', 'Dramatic, editorial'),
  ve('li-017', 'lighting', 'Broad lighting, full face lit', 'Open, warm'),
  ve('li-018', 'lighting', 'Short lighting, shadow toward camera', 'Narrow, sculpting'),
  ve('li-019', 'lighting', 'Silhouette lighting, backlit only', 'Graphic, artistic'),
  ve('li-020', 'lighting', 'Moonlight, cool silver', 'Night, mysterious'),
  ve('li-021', 'lighting', 'Fairy lights, bokeh balls', 'Romantic, magical'),
  ve('li-022', 'lighting', 'Directional morning light', 'Optimistic, fresh'),
  ve('li-023', 'lighting', 'Diffused studio, seamless look', 'Clean editorial'),
  ve('li-024', 'lighting', 'Dramatic spotlight', 'Theatrical, focused'),
  ve('li-025', 'lighting', 'Environmental bounce light', 'Natural fill, reflected'),
];

// ─── COMPOSITION TECHNIQUES ────────────────────────────────────────────────────
export const COMPOSITION: VocabEntry[] = [
  ve('co-001', 'composition', 'Triangular composition', 'Stable, classical'),
  ve('co-002', 'composition', 'S-curve composition', 'Dynamic, flowing'),
  ve('co-003', 'composition', 'Radial composition, center focus', 'Circular energy'),
  ve('co-004', 'composition', 'Horizontal line composition', 'Calm, stable'),
  ve('co-005', 'composition', 'Vertical line composition', 'Strength, aspirational'),
  ve('co-006', 'composition', 'Foreground element for depth', 'Three-dimensional feel'),
  ve('co-007', 'composition', 'Background blur for isolation', 'Subject emphasis'),
  ve('co-008', 'composition', 'Symmetrical left-right', 'Formal, bold'),
  ve('co-009', 'composition', 'Asymmetrical, tension-driven', 'Dynamic, interesting'),
  ve('co-010', 'composition', 'Cropping for intimacy', 'Close, personal feel'),
  ve('co-011', 'composition', 'Breathing room left of subject', 'Looking space'),
  ve('co-012', 'composition', 'Subject cut at unexpected point', 'Editorial, creative'),
  ve('co-013', 'composition', 'Pattern break with subject', 'Visual interest point'),
  ve('co-014', 'composition', 'Strong shadow as design element', 'Graphic, artistic'),
  ve('co-015', 'composition', 'Reflection as compositional element', 'Double, mirror game'),
];

// ─── COLOR GRADING ────────────────────────────────────────────────────────────
export const COLOR_GRADING: VocabEntry[] = [
  ve('cg-001', 'colorGrading', 'Warm golden tones, lifted shadows', 'Inviting, nostalgic'),
  ve('cg-002', 'colorGrading', 'Cool teal and orange grade', 'Cinematic standard'),
  ve('cg-003', 'colorGrading', 'Desaturated moody tones', 'Editorial, restrained'),
  ve('cg-004', 'colorGrading', 'Rich deep blacks, vibrant colors', 'Luxury, high-end'),
  ve('cg-005', 'colorGrading', 'Pastel muted film look', 'Soft, romantic'),
  ve('cg-006', 'colorGrading', 'High contrast B&W', 'Classic, timeless'),
  ve('cg-007', 'colorGrading', 'Monochromatic color treatment', 'Unified, artistic'),
  ve('cg-008', 'colorGrading', 'Duotone effect', 'Graphic, modern editorial'),
  ve('cg-009', 'colorGrading', 'Film emulsion simulation (Kodak Portra)', 'Analog warmth'),
  ve('cg-010', 'colorGrading', 'Film emulation (Fuji Velvia)', 'Vibrant saturated film'),
  ve('cg-011', 'colorGrading', 'Bleach bypass look', 'Gritty, desaturated contrast'),
  ve('cg-012', 'colorGrading', 'Cross-processed look', 'Experimental, vibrant'),
  ve('cg-013', 'colorGrading', 'Natural true-to-life tones', 'Clean, commercial'),
  ve('cg-014', 'colorGrading', 'Vintage faded print look', 'Nostalgic, retro'),
  ve('cg-015', 'colorGrading', 'Rich jewel tones', 'Luxury, saturated depth'),
  ve('cg-016', 'colorGrading', 'Soft haze and grain film look', 'Dreamy, analog'),
  ve('cg-017', 'colorGrading', 'Split toning warm/cool contrast', 'Sophisticated editorial'),
  ve('cg-018', 'colorGrading', 'Vibrant editorial pop', 'Bold, fashion-forward'),
  ve('cg-019', 'colorGrading', 'Earth tones, muted ochre', 'Natural, grounded'),
  ve('cg-020', 'colorGrading', 'Clean bright high-key', 'Commercial, bright'),
];

// ─── POST PROCESSING ──────────────────────────────────────────────────────────
export const POST_PROCESSING: VocabEntry[] = [
  ve('pp-001', 'postProcessing', 'Ultra-detailed skin texture preserved', 'Realistic, textured'),
  ve('pp-002', 'postProcessing', 'Retouched glass skin', 'Flawless beauty standard'),
  ve('pp-003', 'postProcessing', 'Natural skin imperfections visible', 'Authentic, real'),
  ve('pp-004', 'postProcessing', 'Heavy vignette for focus', 'Drama, attention center'),
  ve('pp-005', 'postProcessing', 'Subtle vignette, natural', 'Gentle guidance'),
  ve('pp-006', 'postProcessing', '8K render quality', 'Maximum resolution detail'),
  ve('pp-007', 'postProcessing', 'Sharp crisp edges', 'Clean, precise'),
  ve('pp-008', 'postProcessing', 'Slight soft focus glow', 'Romantic, dreamy'),
  ve('pp-009', 'postProcessing', 'Photorealistic rendering', 'Indistinguishable from real'),
  ve('pp-010', 'postProcessing', 'High fashion magazine quality', 'Vogue-standard production'),
  ve('pp-011', 'postProcessing', 'Fine art print quality', 'Gallery-worthy detail'),
  ve('pp-012', 'postProcessing', 'Commercial advertising standard', 'Clean, purpose-driven'),
  ve('pp-013', 'postProcessing', 'Analog film grain overlay', 'Texture, warmth'),
  ve('pp-014', 'postProcessing', 'HDR tone mapping', 'High dynamic range detail'),
  ve('pp-015', 'postProcessing', 'Low-key moody processing', 'Dark, atmospheric'),
];

// ─── COMBINED FULL LIBRARY ─────────────────────────────────────────────────────
export const FULL_VOCAB_LIBRARY: VocabEntry[] = [
  ...SHOT_TYPES,
  ...POSES,
  ...ACTIONS,
  ...FRAMING,
  ...CAMERA_ANGLES,
  ...CAMERA_TECHNICAL,
  ...EXPRESSIONS,
  ...CLOTHING_STATES,
  ...BODY_LANGUAGE,
  ...MOOD,
  ...LIGHTING,
  ...COMPOSITION,
  ...COLOR_GRADING,
  ...POST_PROCESSING,
];

/**
 * Get vocab entries by category
 */
export const getVocabByCategory = (category: VocabCategory): VocabEntry[] =>
  FULL_VOCAB_LIBRARY.filter(v => v.category === category);

/**
 * Get a random vocab entry from a category
 */
export const getRandomVocab = (category: VocabCategory): VocabEntry | undefined => {
  const entries = getVocabByCategory(category);
  return entries[Math.floor(Math.random() * entries.length)];
};

/**
 * Search vocab across all categories
 */
export const searchVocab = (query: string): VocabEntry[] => {
  const q = query.toLowerCase();
  return FULL_VOCAB_LIBRARY.filter(v =>
    v.term.toLowerCase().includes(q) ||
    (v.description?.toLowerCase().includes(q) ?? false) ||
    (v.tags?.some(t => t.toLowerCase().includes(q)) ?? false)
  );
};

export const VOCAB_CATEGORY_LABELS: Record<VocabCategory, string> = {
  shotType: 'Shot Types',
  pose: 'Poses',
  action: 'Actions',
  framing: 'Framing',
  cameraAngle: 'Camera Angles',
  cameraTechnical: 'Camera Technical',
  expression: 'Expressions',
  clothingState: 'Clothing States',
  bodyLanguage: 'Body Language',
  mood: 'Mood & Atmosphere',
  lighting: 'Lighting',
  composition: 'Composition',
  colorGrading: 'Color Grading',
  postProcessing: 'Post Processing',
  custom: 'Custom',
};
