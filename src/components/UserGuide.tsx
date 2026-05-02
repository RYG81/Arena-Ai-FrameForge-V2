/**
 * User Guide — Comprehensive guide for using FrameForge
 */

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, Camera, Layers, Lock, Zap } from 'lucide-react';

interface GuideSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  content: React.ReactNode;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'overview',
    title: 'What is FrameForge?',
    icon: Sparkles,
    color: 'text-violet-400',
    content: (
      <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <p>FrameForge is an AI-powered fashion photoset creator that helps you generate hundreds of <strong className="text-white">consistent, story-driven image prompts</strong> for AI image generation models.</p>
        <p>The key insight behind FrameForge is that a great photoset isn't just a collection of random images — it's a <strong className="text-white">visual story</strong> with a beginning, middle, and end. Every image should feel like it was taken in the same session, with the same model, in the same location, under the same lighting.</p>
        <p><strong className="text-white">Anchor Tokens</strong> are the secret weapon: specific descriptors that appear in every single prompt, ensuring visual consistency across 200+ images.</p>
        <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-4">
          <p className="text-violet-300 font-semibold mb-2">Why Flux Klein is recommended:</p>
          <p>Flux Klein is an <strong className="text-white">edit model</strong> — it takes a reference image and transforms it based on your instruction. This means each new image in your photoset can use the previous as reference, naturally maintaining consistency in the model's appearance, clothing, and location. It's the ideal tool for photoset creation.</p>
        </div>
      </div>
    ),
  },
  {
    id: 'workflow',
    title: 'Recommended Workflow',
    icon: Zap,
    color: 'text-yellow-400',
    content: (
      <div className="space-y-4 text-sm text-slate-300">
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
          <div>
            <div className="font-semibold text-white mb-1">Create Model Profile</div>
            <p>Go to Model Builder. Choose from 100+ presets or create a custom model using AI. The model profile becomes your primary anchor token — every detail (skin tone, hair, eyes) must appear in every prompt.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
          <div>
            <div className="font-semibold text-white mb-1">Design Outfit</div>
            <p>Go to Cloth Designer. Create the outfit for your photoset. Be specific about fabric, color, cut, and details. The outfit description anchors the visual consistency of clothing across images.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
          <div>
            <div className="font-semibold text-white mb-1">Create Location</div>
            <p>Go to Location Creator. Define your shooting location with all details — architecture, available surfaces, props, and crucially, the lighting setup. Consistent lighting is essential for photoset cohesion.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold flex-shrink-0">4</div>
          <div>
            <div className="font-semibold text-white mb-1">Create Project</div>
            <p>Go to Projects → New Project. Select your model, outfit, and location. Set your total image count, choose your target AI model, and configure the 7-phase distribution. The system auto-generates anchor tokens from your selections.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs font-bold flex-shrink-0">5</div>
          <div>
            <div className="font-semibold text-white mb-1">Generate Prompts</div>
            <p>Open your project and click "Generate Prompts". The system creates prompts for every image across all 7 phases. Use Template-based for instant results, or AI-based for more creative variation (requires Ollama).</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold flex-shrink-0">6</div>
          <div>
            <div className="font-semibold text-white mb-1">Review & Export</div>
            <p>Review all prompts, approve your favorites, regenerate any you don't like, then export either as a structured JSON file or plain text. Feed these prompts into your AI image generation tool of choice.</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'phases',
    title: 'The 7-Phase System',
    icon: Layers,
    color: 'text-pink-400',
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <p>The 7-phase system creates a natural narrative arc for your photoset. Think of it like a real photography session that unfolds over time:</p>
        <div className="space-y-2">
          {[
            { icon: '🌅', name: 'Phase 1: Arrival & Opening', desc: 'Fresh, confident, fully styled. Establishing shots. The model arrives and the story begins. Think magazine cover energy.', pct: '12%' },
            { icon: '🔥', name: 'Phase 2: Build', desc: 'Settling in, exploring the space. More dynamic and varied poses. Still complete look but energy is building.', pct: '16%' },
            { icon: '⚡', name: 'Phase 3: Peak', desc: 'Maximum editorial energy. The hero shots. Most dramatic poses, most intense expressions. These are the cover images.', pct: '18%' },
            { icon: '🌸', name: 'Phase 4: Intimate', desc: 'A breath in the narrative. Closer frames, quieter energy. Beauty shots, detail shots. The story slows to appreciate.', pct: '15%' },
            { icon: '✨', name: 'Phase 5: Playful', desc: 'Natural joy emerges. Laughter, movement, spontaneity. The model is fully comfortable. Candid and human moments.', pct: '15%' },
            { icon: '🌙', name: 'Phase 6: Wind Down', desc: 'Exploratory and experimental. Slower pace, more conceptual. Clothing begins to relax. Beautiful quiet discoveries.', pct: '14%' },
            { icon: '🌠', name: 'Phase 7: Closing', desc: 'The final images. A sense of completion. The narrative comes full circle. Farewell and departure energy.', pct: '10%' },
          ].map(p => (
            <div key={p.name} className="flex gap-3 p-3 bg-slate-700/30 rounded-xl">
              <span className="text-xl flex-shrink-0">{p.icon}</span>
              <div>
                <div className="font-semibold text-white text-xs">{p.name} <span className="text-slate-500 font-normal">(Default: {p.pct})</span></div>
                <p className="text-xs text-slate-400 mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'anchors',
    title: 'Anchor Tokens — The Key to Consistency',
    icon: Lock,
    color: 'text-orange-400',
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <p>Anchor tokens are the foundation of photoset consistency. These are specific text descriptors that appear in <strong className="text-white">every single prompt</strong> you generate.</p>
        <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
          <p className="text-white font-semibold text-xs">What to anchor:</p>
          <ul className="space-y-1.5 text-xs">
            <li className="flex items-start gap-2"><span className="text-violet-400 mt-0.5">•</span> <span><strong className="text-white">Model identity:</strong> Ethnicity, skin tone, eye color, hair color/length/texture, body type, height</span></li>
            <li className="flex items-start gap-2"><span className="text-violet-400 mt-0.5">•</span> <span><strong className="text-white">Location:</strong> Setting name, key architectural details, atmosphere</span></li>
            <li className="flex items-start gap-2"><span className="text-violet-400 mt-0.5">•</span> <span><strong className="text-white">Lighting:</strong> Type, direction, quality, color temperature — this is critical</span></li>
            <li className="flex items-start gap-2"><span className="text-violet-400 mt-0.5">•</span> <span><strong className="text-white">Style consistency:</strong> "same model throughout photoset", "continuous fashion session"</span></li>
            <li className="flex items-start gap-2"><span className="text-violet-400 mt-0.5">•</span> <span><strong className="text-white">Quality:</strong> "professional fashion photography, magazine quality, photorealistic"</span></li>
          </ul>
        </div>
        <p className="text-xs text-slate-400">What changes across prompts: pose, expression, camera angle, framing, clothing state (jacket on/off), specific action, and mood nuance.</p>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3">
          <p className="text-orange-300 text-xs font-semibold">For Flux Klein specifically:</p>
          <p className="text-xs text-slate-400 mt-1">Since Flux Klein is an edit model, your anchor tokens are implicit in the reference image. You only need to specify what changes. The reference image IS your anchor. This is why it's so powerful for photosets.</p>
        </div>
      </div>
    ),
  },
  {
    id: 'models',
    title: 'AI Model Guide',
    icon: Camera,
    color: 'text-blue-400',
    content: (
      <div className="space-y-3 text-sm text-slate-300">
        <div className="space-y-3">
          {[
            { model: 'Flux Klein 9B ★ Recommended', why: 'Edit model with reference image chain. Each image uses previous as reference. Maximum consistency for photosets. Only 4 steps = ultra fast.', format: 'Edit instructions: "Keep everything identical, change the pose to..."' },
            { model: 'SDXL', why: 'Classic stable diffusion. Good control, needs negative prompts. 77-token limit. Use for large community support and style flexibility.', format: 'Comma-separated keywords: "Italian female, olive skin, (brown wavy hair:1.2), editorial fashion..."' },
            { model: 'Flux', why: 'Excellent prompt following, natural language. Great for creative freedom. Needs full anchor block in every prompt.', format: 'Natural language sentences with all anchor details repeated each prompt.' },
            { model: 'Midjourney', why: 'Best artistic quality. Use --seed parameter for consistency. Image reference with --oref adds extra consistency.', format: 'Short phrases + parameters: "fashion editorial, Italian model... --ar 3:4 --seed 12345"' },
            { model: 'ChatGPT Image', why: 'Detailed paragraph descriptions work very well. Excellent instruction following. Easy to maintain consistency with full description.', format: 'Multi-paragraph detailed description of every element.' },
          ].map(({ model, why, format }) => (
            <div key={model} className="bg-slate-700/30 rounded-xl p-3">
              <div className="font-semibold text-white text-xs mb-1">{model}</div>
              <p className="text-xs text-slate-400 mb-1.5">{why}</p>
              <div className="text-xs bg-slate-800/50 rounded-lg p-2 font-mono text-slate-300">{format}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

const AccordionItem: React.FC<{ section: GuideSection }> = ({ section }) => {
  const [open, setOpen] = useState(section.id === 'overview');
  const Icon = section.icon;

  return (
    <div className="bg-slate-800/50 border border-white/5 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon className={`w-5 h-5 ${section.color}`} />
          <span className="text-sm font-semibold text-white">{section.title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-white/5 pt-3">
          {section.content}
        </div>
      )}
    </div>
  );
};

export const UserGuide: React.FC = () => {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-slate-400" />
          User Guide
        </h1>
        <p className="text-slate-400 text-sm mt-1">Everything you need to create consistent, stunning AI fashion photosets</p>
      </div>
      <div className="space-y-3">
        {GUIDE_SECTIONS.map(section => (
          <AccordionItem key={section.id} section={section} />
        ))}
      </div>
    </div>
  );
};
