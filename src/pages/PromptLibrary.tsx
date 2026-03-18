import React from 'react';
import { Search, Sparkles, Copy, Play, Filter } from 'lucide-react';
import { motion } from 'motion/react';

const TEMPLATES = [
  {
    title: "Cyberpunk Cityscape",
    prompt: "A neon-drenched cyberpunk city at night, flying vehicles weaving through massive skyscrapers, heavy rain reflecting neon signs on wet asphalt, cinematic lighting, 8k resolution.",
    category: "Cyberpunk",
    plays: "12.4k"
  },
  {
    title: "Enchanted Forest",
    prompt: "A mystical enchanted forest with glowing flora, ethereal fireflies dancing between ancient trees, soft morning mist, studio ghibli style, vibrant colors.",
    category: "Anime",
    plays: "8.2k"
  },
  {
    title: "Space Exploration",
    prompt: "An astronaut floating in deep space near a colorful nebula, stars twinkling in the background, cinematic wide shot, realistic textures, epic scale.",
    category: "Realistic",
    plays: "15.1k"
  },
  {
    title: "Underwater Kingdom",
    prompt: "A majestic underwater city made of bioluminescent coral, schools of exotic fish swimming through arches, sun rays piercing through the water surface, high detail.",
    category: "Cinematic",
    plays: "6.7k"
  },
  {
    title: "Ancient Temple",
    prompt: "A hidden ancient temple deep in the jungle, overgrown with vines, golden artifacts reflecting sunlight, cinematic drone shot, realistic lighting.",
    category: "Cinematic",
    plays: "9.3k"
  },
  {
    title: "Future Robot",
    prompt: "A sleek white humanoid robot walking through a minimalist futuristic laboratory, soft lighting, 4k, realistic metal textures.",
    category: "Realistic",
    plays: "11.8k"
  }
];

export const PromptLibrary = () => {
  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">Prompt Library</h1>
          <p className="text-zinc-400">Discover and use trending AI video prompts</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search prompts..." 
              className="bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500/50 w-64"
            />
          </div>
          <button className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TEMPLATES.map((template, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx}
            className="group bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 hover:border-indigo-500/30 transition-all flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="px-2 py-1 rounded-lg bg-indigo-600/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                {template.category}
              </span>
              <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-medium">
                <Play className="w-3 h-3 fill-zinc-500" />
                {template.plays}
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-3 group-hover:text-indigo-400 transition-colors">
              {template.title}
            </h3>
            <p className="text-sm text-zinc-400 line-clamp-3 mb-6 leading-relaxed italic">
              "{template.prompt}"
            </p>
            <div className="mt-auto flex gap-2">
              <button className="flex-1 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2">
                <Copy className="w-3.5 h-3.5" />
                Copy Prompt
              </button>
              <button className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                Use
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <section className="py-12 border-t border-zinc-800/50">
        <div className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 rounded-3xl p-12 text-center space-y-6 border border-indigo-500/20">
          <h2 className="text-3xl font-bold text-white">Have a great prompt?</h2>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Share your best prompts with the community and get featured in our library. Help others create amazing cinematic videos.
          </p>
          <button className="px-8 py-3 bg-white text-black rounded-2xl font-bold hover:bg-zinc-200 transition-all">
            Submit Prompt
          </button>
        </div>
      </section>
    </div>
  );
};
