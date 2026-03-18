import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Sparkles, Chrome } from 'lucide-react';

export const Login = () => {
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      // Mock login
      await new Promise(resolve => setTimeout(resolve, 800));
      login();
      navigate('/generate');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-md space-y-8 p-10 rounded-3xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20">
            <LayoutDashboard className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-zinc-400">Sign in to start generating cinematic videos</p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-4 bg-white hover:bg-zinc-100 text-black rounded-2xl font-bold transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            <Chrome className="w-5 h-5" />
            {loading ? 'Signing in...' : 'Continue with Google'}
          </button>
          
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#050505] px-2 text-zinc-500 font-medium">Coming Soon</span>
            </div>
          </div>

          <button
            disabled
            className="w-full py-4 bg-zinc-800 text-zinc-500 rounded-2xl font-bold cursor-not-allowed flex items-center justify-center gap-3"
          >
            Email & Password
          </button>
        </div>

        <p className="text-center text-xs text-zinc-500 pt-6">
          By signing in, you agree to our <br />
          <span className="text-zinc-400 underline cursor-pointer">Terms of Service</span> and <span className="text-zinc-400 underline cursor-pointer">Privacy Policy</span>.
        </p>

        <div className="flex items-center justify-center gap-2 pt-4 text-indigo-400 text-sm font-medium">
          <Sparkles className="w-4 h-4" />
          <span>Get 10 free credits on signup</span>
        </div>
      </div>
    </div>
  );
};
