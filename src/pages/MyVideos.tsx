import React, { useEffect, useState } from 'react';
import { Play, Calendar, Video, Trash2, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../AuthContext';
import { supabase } from '../lib/supabase';

interface VideoData {
  id: string;
  prompt: string;
  video_url: string;
  created_at: string;
}

export const MyVideos = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setVideos([]);
      setLoading(false);
      return;
    }

    const fetchVideos = async () => {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('user_id', user.uid)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching videos:', error);
      } else {
        setVideos(data || []);
      }
      setLoading(false);
    };

    fetchVideos();

    // Real-time subscription
    const channel = supabase
      .channel('videos_changes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'videos',
        filter: `user_id=eq.${user.uid}`
      }, () => {
        fetchVideos();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('videos')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } catch (error) {
      console.error('Error deleting video:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-zinc-500">
        <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p>Loading your creations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">My Creations</h1>
        <p className="text-zinc-400">Manage and revisit your AI-generated videos</p>
      </header>

      {videos.length === 0 ? (
        <div className="py-32 text-center space-y-4 rounded-3xl border border-dashed border-zinc-800">
          <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto">
            <Video className="text-zinc-700 w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-medium text-zinc-300">No videos yet</h3>
            <p className="text-zinc-500 text-sm">Start generating your first cinematic masterpiece!</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {videos.map((video) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              key={video.id}
              className="group bg-zinc-900/50 border border-zinc-800/50 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-all"
            >
              <div className="aspect-video bg-zinc-800 relative">
                <img 
                  src={`https://picsum.photos/seed/${video.id}/600/337`} 
                  alt={video.prompt}
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                    <Play className="text-white fill-white w-5 h-5 ml-0.5" />
                  </div>
                </div>
                <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider">
                  Video
                </div>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm text-zinc-300 line-clamp-2 font-medium leading-relaxed">
                  {video.prompt}
                </p>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(video.created_at).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-3">
                    <a 
                      href={video.video_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="hover:text-zinc-300 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button 
                      onClick={() => handleDelete(video.id)}
                      className="hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
