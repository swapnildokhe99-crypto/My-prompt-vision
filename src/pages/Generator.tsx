import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Play, Download, Share2, Copy, Loader2, Wand2, Music, Mic, Settings2, Zap, Film } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { supabase } from '../lib/supabase';

const STYLES = [
  { id: 'cinematic', label: 'Cinematic', icon: '🎬' },
  { id: 'anime', label: 'Anime', icon: '🎌' },
  { id: 'realistic', label: 'Realistic', icon: '📸' },
  { id: 'cartoon', label: 'Cartoon', icon: '🎨' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: '🌃' },
  { id: 'educational', label: 'Educational', icon: '📚' },
];

export const Generator = () => {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(() => localStorage.getItem('pref_style') || 'cinematic');
  const [resolution, setResolution] = useState(() => localStorage.getItem('pref_resolution') || '720p');
  const [duration, setDuration] = useState('10');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  const ffmpegRef = useRef(new FFmpeg());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    localStorage.setItem('pref_style', style);
  }, [style]);

  useEffect(() => {
    localStorage.setItem('pref_resolution', resolution);
  }, [resolution]);

  const isPreview = () => {
    return window.self !== window.top;
  };

  useEffect(() => {
    if (isPreview() && !window.crossOriginIsolated) {
      setStatus("⚠️ You are in preview mode. Some features may not work.");
    }
    loadFFmpeg();
  }, []);

  const loadFFmpeg = async () => {
    try {
      // Using jsdelivr as it often has better availability and CORS support than unpkg
      const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';
      const ffmpeg = ffmpegRef.current;
      
      ffmpeg.on('log', ({ message }) => {
        console.log(message);
      });

      setStatus('Checking environment...');
      
      // Explicit check for iframe environment as requested by user
      if (isPreview() && !window.crossOriginIsolated) {
        console.warn("App is running in an iframe and is not cross-origin isolated.");
        setStatus("⚠️ Error: Preview mode blocked secure video engine.");
        return;
      }
      
      // Wait a moment for coi-serviceworker to potentially initialize or reload
      await new Promise(resolve => setTimeout(resolve, 500));

      setStatus('Loading video engine components...');
      
      const loadWithTimeout = async () => {
        console.log("Starting to load FFmpeg assets...");
        const coreURL = await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
        console.log("Core JS loaded");
        const wasmURL = await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
        console.log("WASM loaded");
        
        await ffmpeg.load({
          coreURL,
          wasmURL,
        });
        console.log("FFmpeg load complete");
      };

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Loading timed out after 45 seconds')), 45000)
      );

      await Promise.race([loadWithTimeout(), timeoutPromise]);
      
      setLoaded(true);
      setStatus('');
    } catch (error) {
      console.error("Failed to load FFmpeg:", error);
      
      // If it fails, we show the security error message with the "Open in New Tab" button
      if (!window.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined') {
        setStatus("Security Error: Browser isolation is blocked in this preview. This is a common restriction in iframes. Please click the button below to open the app in a new tab where it will work correctly.");
      } else if (error instanceof Error && error.message.includes('timeout')) {
        setStatus("Loading timed out. The video engine is taking too long to initialize. Please try again or open in a new tab for better performance.");
      } else {
        setStatus("Failed to load video engine. Please try opening the app in a new tab.");
      }
    }
  };

  const handleEnhance = async () => {
    if (!prompt) return;
    setIsEnhancing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Enhance this video prompt for an AI video generator. Make it more descriptive, cinematic, and detailed. Keep it under 100 words. Prompt: ${prompt}`,
      });
      setPrompt(response.text || prompt);
    } catch (error) {
      console.error(error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;

    if (isPreview() && !window.crossOriginIsolated) {
      setStatus("⚠️ Error: Preview mode blocked secure video engine.");
      setLoaded(false);
      return;
    }

    if (!loaded) return;

    setIsGenerating(true);
    setGeneratedVideo(null);
    setStatus('Analyzing story and generating scenes...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      // 1. Generate Scene Descriptions
      const sceneResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Break down this story into 5 distinct visual scenes for a video. For each scene, provide a highly descriptive visual prompt. 
        Story: ${prompt}
        Style: ${style}
        Return as a JSON array of strings.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });

      const scenes = JSON.parse(sceneResponse.text);
      setStatus(`Generating ${scenes.length} cinematic scenes...`);

      // 2. Generate Images for each scene
      const imageBlobs: Blob[] = [];
      for (let i = 0; i < scenes.length; i++) {
        setStatus(`Generating scene ${i + 1}/${scenes.length}...`);
        const imgResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `${style} style, high quality, cinematic: ${scenes[i]}` }] },
          config: {
            imageConfig: {
              aspectRatio: "16:9",
              imageSize: "1K"
            }
          }
        });

        const part = imgResponse.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (part?.inlineData) {
          const byteCharacters = atob(part.inlineData.data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          imageBlobs.push(new Blob([byteArray], { type: 'image/png' }));
        }
      }

      if (imageBlobs.length === 0) throw new Error('No images generated');

      // 3. Assemble Video with FFmpeg
      setStatus('Assembling video scenes...');
      const ffmpeg = ffmpegRef.current;
      
      // Write images to FFmpeg FS
      for (let i = 0; i < imageBlobs.length; i++) {
        await ffmpeg.writeFile(`input${i}.png`, await fetchFile(imageBlobs[i]));
      }

      // Create a concat file for FFmpeg
      // Each image for 3 seconds
      let concatStr = '';
      for (let i = 0; i < imageBlobs.length; i++) {
        concatStr += `file 'input${i}.png'\nduration 3\n`;
      }
      // FFmpeg quirk: last file needs to be repeated or have duration set differently
      concatStr += `file 'input${imageBlobs.length - 1}.png'\n`;
      
      await ffmpeg.writeFile('concat.txt', concatStr);

      setStatus('Encoding final video...');
      // Run FFmpeg command
      // -f concat: use concat demuxer
      // -i concat.txt: input file list
      // -vsync vfr: variable frame rate
      // -pix_fmt yuv420p: compatibility
      await ffmpeg.exec([
        '-f', 'concat',
        '-safe', '0',
        '-i', 'concat.txt',
        '-vsync', 'vfr',
        '-pix_fmt', 'yuv420p',
        'output.mp4'
      ]);

      const data = await ffmpeg.readFile('output.mp4');
      const videoBlob = new Blob([(data as any).buffer], { type: 'video/mp4' });
      const videoUrl = URL.createObjectURL(videoBlob);
      setGeneratedVideo(videoUrl);
      setStatus('Video ready!');

      // Start narration
      speak(prompt);

      // Save to Supabase if user is logged in
      if (user) {
        setStatus('Saving to cloud...');
        const fileName = `${user.uid}/${Date.now()}.mp4`;
        
        // 1. Upload to Storage
        const { error: uploadError } = await supabase.storage
          .from('videos')
          .upload(fileName, videoBlob);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          setStatus('Video ready! (Cloud save failed)');
        } else {
          // 2. Get Public URL
          const { data: { publicUrl } } = supabase.storage
            .from('videos')
            .getPublicUrl(fileName);

          // 3. Get or Create a Default Project
          let projectId = null;
          try {
            const { data: projects } = await supabase
              .from('projects')
              .select('id')
              .eq('user_id', user.uid)
              .limit(1);
            
            if (projects && projects.length > 0) {
              projectId = projects[0].id;
            } else {
              const { data: newProject } = await supabase
                .from('projects')
                .insert({
                  user_id: user.uid,
                  title: 'Default Project',
                  description: 'Automatically created for My promptvision AI'
                })
                .select()
                .single();
              if (newProject) projectId = newProject.id;
            }
          } catch (err) {
            console.error('Error handling project:', err);
          }

          // 4. Save to Database
          const { error: dbError } = await supabase
            .from('videos')
            .insert({
              user_id: user.uid,
              project_id: projectId,
              prompt,
              video_url: publicUrl,
              status: 'completed',
            });

          if (dbError) {
            console.error('Database error:', dbError);
            setStatus('Video ready! (Database save failed)');
          } else {
            setStatus('Video saved to cloud!');
          }
        }
      } else {
        setStatus('Video ready! (Login to save to cloud)');
      }

    } catch (error) {
      console.error(error);
      setStatus('Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedVideo) return;
    const a = document.createElement('a');
    a.href = generatedVideo;
    a.download = `ai-video-${Date.now()}.mp4`;
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My promptvision AI</h1>
          <p className="text-zinc-400">Transform your imagination into cinematic reality</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-400">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Unlimited Free Generations</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-8">
          <section className="space-y-4">
            <label className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Visual Style
            </label>
            <div className="grid grid-cols-2 gap-3">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={cn(
                    "p-3 rounded-xl border text-left transition-all group",
                    style === s.id 
                      ? "bg-indigo-600/20 border-indigo-500 text-indigo-300" 
                      : "bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                  )}
                >
                  <span className="text-xl mb-1 block">{s.icon}</span>
                  <span className="text-xs font-medium">{s.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <label className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-indigo-400" />
              Video Settings
            </label>
            <div className="space-y-4 p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/50">
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Resolution</span>
                  <span className="text-zinc-300">{resolution}</span>
                </div>
                <div className="flex gap-2">
                  {['480p', '720p'].map((r) => (
                    <button
                      key={r}
                      onClick={() => setResolution(r)}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-xs font-medium border transition-all",
                        resolution === r ? "bg-zinc-800 border-zinc-600 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Estimated Duration</span>
                  <span className="text-zinc-300">~15s (5 scenes)</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="w-1/3 h-full bg-indigo-500" />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Music className="w-3 h-3" />
                  Auto-Narration (TTS)
                </div>
                <div className="w-8 h-4 bg-indigo-600 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-2 h-2 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Generator Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your story... (e.g., A lonely robot finds a flower on a desolate planet)"
              className="w-full h-40 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 text-lg text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all resize-none"
            />
            <button
              onClick={handleEnhance}
              disabled={isEnhancing || !prompt}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/10 text-indigo-400 text-sm font-medium hover:bg-indigo-600/20 transition-all disabled:opacity-50"
            >
              {isEnhancing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              AI Enhance
            </button>
          </div>

          {(!loaded || isGenerating) ? (
            <div
              className={cn(
                "w-full py-6 px-8 bg-zinc-900/80 border border-zinc-800 text-white rounded-3xl font-bold transition-all flex flex-col items-center justify-center gap-4",
                isGenerating && "bg-gradient-to-r from-emerald-600/50 to-indigo-600/50 border-transparent"
              )}
            >
              {isGenerating ? (
                <div className="flex items-center gap-3 text-xl">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  {status}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="flex items-center gap-3 text-lg font-semibold text-zinc-300">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{status || 'Initializing Video Engine...'}</span>
                  </div>
                  
                  {status.includes('Error') || status.includes('blocked') || status.includes('preview mode') || !loaded ? (
                    <div className="flex flex-col gap-4 w-full max-w-md p-6 bg-zinc-950/50 rounded-2xl border border-zinc-800/50 text-center">
                      <div className="text-sm text-zinc-400 leading-relaxed">
                        {status.includes('Error') ? (
                          <>
                            <p className="font-bold text-zinc-200 mb-2">⚠️ Error: Preview mode blocked secure video engine.</p>
                            <p>The secure video engine is blocked in the preview iframe.</p>
                          </>
                        ) : status.includes('preview mode') ? (
                          <>
                            <p className="font-bold text-zinc-200 mb-2">⚠️ You are in preview mode.</p>
                            <p>Some features may not work correctly in this environment.</p>
                          </>
                        ) : (
                          <p>This app requires a secure, isolated browser environment for high-performance video generation.</p>
                        )}
                      </div>
                      <button 
                        onClick={(e) => { 
                          e.preventDefault();
                          e.stopPropagation(); 
                          window.open(window.location.href, '_blank');
                        }}
                        className="px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-2xl font-bold transition-all shadow-xl shadow-violet-600/30 w-full flex items-center justify-center gap-2 text-lg"
                      >
                        <Share2 className="w-5 h-5" />
                        Open in New Tab to Fix
                      </button>
                      <button 
                        onClick={(e) => { 
                          e.preventDefault();
                          e.stopPropagation(); 
                          loadFFmpeg(); 
                        }}
                        className="text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-all"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={!prompt}
              className="w-full py-5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white rounded-3xl font-bold text-xl transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <Film className="w-6 h-6" />
              Generate Free Video
            </button>
          )}

          {/* Preview Area */}
          <div className="aspect-video bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden relative group">
            <AnimatePresence mode="wait">
              {generatedVideo ? (
                <motion.video
                  key="video"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={generatedVideo}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : isGenerating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-zinc-500"
                >
                  <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                  <p className="text-sm font-medium animate-pulse">{status}</p>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-zinc-600"
                >
                  <Play className="w-16 h-16 opacity-20" />
                  <p className="text-sm font-medium">Your free AI video will appear here</p>
                </motion.div>
              )}
            </AnimatePresence>

            {generatedVideo && !isGenerating && (
              <div className="absolute bottom-6 right-6 flex gap-3">
                <button 
                  onClick={handleDownload}
                  className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all"
                >
                  <Download className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all">
                  <Copy className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
