import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, Zap, Shield, Globe, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';

const DatabaseStatus = () => {
  const [status, setStatus] = React.useState<'checking' | 'connected' | 'error'>('checking');

  React.useEffect(() => {
    const checkConnection = async () => {
      try {
        const { error } = await supabase.from('videos').select('id').limit(1);
        if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows found" which is fine
          // Check for specific auth/permission errors that still mean we're connected
          if (error.code === '42501' || error.message?.includes('permission denied')) {
            setStatus('connected');
          } else {
            throw error;
          }
        } else {
          setStatus('connected');
        }
      } catch (err: any) {
        console.error('Database connection error:', err);
        setStatus('error');
      }
    };
    checkConnection();
  }, []);

  if (status === 'checking') return <div className="text-xs text-zinc-500">Checking database connection...</div>;
  
  if (status === 'error') return (
    <div className="inline-flex flex-col items-center gap-4 p-6 rounded-3xl bg-red-500/5 border border-red-500/20 max-w-md mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-medium">
        <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
        Supabase Connection Required
      </div>
      <div className="text-left space-y-3">
        <p className="text-sm text-zinc-400">To connect your database, please add these **Environment Variables** in the AI Studio Settings:</p>
        <div className="space-y-2 font-mono text-[10px] bg-black/40 p-3 rounded-xl border border-white/5">
          <div className="flex justify-between items-center text-zinc-300">
            <span>VITE_SUPABASE_URL</span>
            <span className="text-zinc-600">Your Project URL</span>
          </div>
          <div className="flex justify-between items-center text-zinc-300">
            <span>VITE_SUPABASE_ANON_KEY</span>
            <span className="text-zinc-600">Your Anon Key</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-zinc-500 italic">You can find these in your Supabase Dashboard under **Project Settings &gt; API**.</p>
          <Link to="/setup" className="text-[10px] text-indigo-400 hover:underline">View Full Setup Guide</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      Supabase Connected
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-indigo-500/30 transition-all group">
    <div className="w-12 h-12 rounded-xl bg-indigo-600/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
      <Icon className="text-indigo-400 w-6 h-6" />
    </div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
  </div>
);

export const Home = () => {
  return (
    <div className="space-y-24 py-12">
      {/* Hero Section */}
      <section className="text-center space-y-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>100% Free & Open Source</span>
          </div>
          <div className="mb-4">
            <DatabaseStatus />
          </div>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight leading-[1.1]">
            My promptvision AI <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
              Vision to Video
            </span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mt-6 leading-relaxed">
            Turn your prompts into cinematic visions. Create stunning videos from text using advanced AI models right in your browser.
          </p>
          <div className="flex items-center justify-center gap-4 mt-10">
            <Link
              to="/generate"
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-semibold text-lg transition-all shadow-xl shadow-indigo-600/20 flex items-center gap-2 group"
            >
              Start Generating
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/library"
              className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-2xl font-semibold text-lg transition-all border border-zinc-800"
            >
              Explore Library
            </Link>
          </div>
        </motion.div>

        {/* Video Preview Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-20 relative max-w-5xl mx-auto rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl shadow-indigo-500/10"
        >
          <div className="aspect-video bg-zinc-900 flex items-center justify-center group cursor-pointer">
            <img 
              src="https://picsum.photos/seed/cinematic/1200/675" 
              alt="Preview" 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play className="text-white fill-white w-8 h-8 ml-1" />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FeatureCard 
          icon={Zap} 
          title="No API Keys" 
          description="Forget about paid subscriptions. Our app uses free Gemini models and browser-based processing."
        />
        <FeatureCard 
          icon={Shield} 
          title="Privacy First" 
          description="Videos are generated and processed locally in your browser using FFmpeg.wasm technology."
        />
        <FeatureCard 
          icon={Globe} 
          title="Open Source" 
          description="Built with open-source models and libraries to ensure AI accessibility for everyone."
        />
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-zinc-800/50 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
        <div>
          <div className="text-4xl font-bold text-white mb-2">1M+</div>
          <div className="text-zinc-500 text-sm uppercase tracking-widest font-semibold">Videos Generated</div>
        </div>
        <div>
          <div className="text-4xl font-bold text-white mb-2">50k+</div>
          <div className="text-zinc-500 text-sm uppercase tracking-widest font-semibold">Active Users</div>
        </div>
        <div>
          <div className="text-4xl font-bold text-white mb-2">1080p</div>
          <div className="text-zinc-500 text-sm uppercase tracking-widest font-semibold">Max Resolution</div>
        </div>
        <div>
          <div className="text-4xl font-bold text-white mb-2">99.9%</div>
          <div className="text-zinc-500 text-sm uppercase tracking-widest font-semibold">Uptime</div>
        </div>
      </section>
    </div>
  );
};
