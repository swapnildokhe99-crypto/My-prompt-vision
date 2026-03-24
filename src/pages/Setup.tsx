import React from 'react';
import { Shield, Database, Key, CheckCircle2, AlertCircle, Chrome } from 'lucide-react';
import { motion } from 'motion/react';

export const Setup = () => {
  const sqlCode = `-- 1. Create the videos table
create table if not exists videos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  video_url text not null,
  prompt text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security
alter table videos enable row level security;

-- 3. Create policies for user data protection
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'Users can view their own videos') then
    create policy "Users can view their own videos" on videos for select using (auth.uid() = user_id);
  end if;
  
  if not exists (select 1 from pg_policies where policyname = 'Users can insert their own videos') then
    create policy "Users can insert their own videos" on videos for insert with check (auth.uid() = user_id);
  end if;
end
$$;

-- 4. FIX: Database error saving new user
-- This ensures the authenticator role has correct permissions
ALTER ROLE authenticator SET search_path = 'public', 'auth';
GRANT USAGE ON SCHEMA auth TO postgres, anon, authenticated, service_role;`;

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-4xl font-bold tracking-tight">Database Setup Guide</h1>
        <p className="text-zinc-400 max-w-2xl mx-auto">
          Follow these steps to connect your application to your Supabase project.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Step 1: Environment Variables */}
        <div className="p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center">
              <Key className="text-indigo-400 w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold">Step 1: AI Studio Settings</h2>
          </div>
          <p className="text-sm text-zinc-400">
            Go to your **AI Studio Settings** (gear icon) and add these two **Environment Variables**:
          </p>
          <div className="space-y-3 font-mono text-xs">
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
              <div className="text-indigo-400 font-bold">VITE_SUPABASE_URL</div>
              <div className="text-zinc-500">Your Supabase Project URL</div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
              <div className="text-indigo-400 font-bold">VITE_SUPABASE_ANON_KEY</div>
              <div className="text-zinc-500">Your Supabase Anon Public Key</div>
            </div>
          </div>
          <p className="text-[10px] text-zinc-500 italic">
            Find these in your Supabase Dashboard under **Project Settings &gt; API**.
          </p>
        </div>

        {/* Step 2: SQL Editor */}
        <div className="p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/10 flex items-center justify-center">
              <Database className="text-emerald-400 w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold">Step 2: Supabase SQL</h2>
          </div>
          <p className="text-sm text-zinc-400">
            Go to your **Supabase SQL Editor** and run this script to create your tables:
          </p>
          <div className="relative group">
            <pre className="p-4 rounded-xl bg-black/40 border border-white/5 text-[10px] text-zinc-300 overflow-x-auto max-h-[200px]">
              {sqlCode}
            </pre>
            <button 
              onClick={() => navigator.clipboard.writeText(sqlCode)}
              className="absolute top-2 right-2 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-[10px] rounded border border-zinc-700 transition-colors"
            >
              Copy SQL
            </button>
          </div>
          <div className="flex items-start gap-2 text-[10px] text-amber-400/80 bg-amber-400/5 p-3 rounded-xl border border-amber-400/10">
            <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
            <p>If you see "relation already exists", it means the table is already there. You can skip the "create table" part.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Step 3: Google Auth */}
        <div className="p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 flex items-center justify-center">
              <Chrome className="text-red-400 w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold">Step 3: Google Auth</h2>
          </div>
          <p className="text-sm text-zinc-400">
            To enable Google Login, you must configure it in your Supabase Dashboard:
          </p>
          <ul className="text-xs text-zinc-500 space-y-2 list-disc ml-4">
            <li>Go to **Authentication &gt; Providers &gt; Google**.</li>
            <li>Toggle **Enabled** to ON.</li>
            <li>Add your Google Client ID and Secret (from Google Cloud Console).</li>
            <li>Add this URL to your **Redirect URLs** in Supabase:</li>
          </ul>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 font-mono text-[10px] text-indigo-400 break-all">
            {window.location.origin}
          </div>
        </div>

        {/* Step 4: Storage */}
        <div className="p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
              <Shield className="text-blue-400 w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold">Step 4: Storage Bucket</h2>
          </div>
          <p className="text-sm text-zinc-400">
            Create a bucket to store your generated videos:
          </p>
          <ul className="text-xs text-zinc-500 space-y-2 list-disc ml-4">
            <li>Go to **Storage** in Supabase.</li>
            <li>Create a new bucket named **"videos"**.</li>
            <li>Set it to **Public** (or add RLS policies for uploads).</li>
          </ul>
        </div>
      </div>

      {/* Verification */}
      <div className="p-8 rounded-3xl bg-indigo-600/5 border border-indigo-600/20 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
        <div className="w-16 h-16 rounded-full bg-indigo-600/10 flex items-center justify-center shrink-0">
          <CheckCircle2 className="text-indigo-400 w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">Verify Connection</h3>
          <p className="text-sm text-zinc-400">
            Once you've added the variables, return to the **Home** page. You should see a green badge that says **"Supabase Connected"**.
          </p>
        </div>
      </div>
    </div>
  );
};
