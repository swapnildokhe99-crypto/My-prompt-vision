import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LayoutDashboard, Sparkles, Chrome, Mail, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Login = () => {
  const { user, login, emailLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [user, navigate]);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await login();
    } catch (err: any) {
      console.error('Google Login Error:', err);
      if (err.message?.includes('provider_not_enabled')) {
        setError('Google login is not enabled in your Supabase project. Please go to your Supabase Dashboard > Authentication > Providers > Google and toggle it ON.');
      } else if (err.message?.includes('popup_closed_by_user') || err.code === 'auth/popup-closed-by-user') {
        setError('The login popup was closed. If you are in the AI Studio preview, please use the "Open in New Tab" button below to login safely.');
      } else if (err.message?.includes('Popup blocked')) {
        setError('The login popup was blocked by your browser. Please allow popups for this site or use the "Open in New Tab" button below.');
      } else if (err.message?.includes('Redirect URL')) {
        setError(`This URL (${window.location.origin}) is not allowed for redirects. Please add it to the "Redirect URLs" in your Supabase Auth settings.`);
      } else {
        setError(err.message || 'Google login failed. Please ensure Google provider is enabled in Supabase and you are not in a restricted iframe.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { error } = await emailLogin(email);
      if (error) {
        if (error.message.includes('Email provider is disabled') || error.message.includes('provider is not enabled')) {
          setError('Email login is not enabled in your Supabase project. Please go to your Supabase Dashboard > Authentication > Providers > Email and toggle it ON.');
        } else if (error.message.includes('Database error saving new user')) {
          setError('Supabase Database Error: This usually means a trigger or permission is failing. Please run the "SQL Fix" provided in the chat to fix your database permissions and profile sync.');
        } else if (error.message.includes('rate limit exceeded')) {
          setError('Email rate limit exceeded. Supabase free tier limits magic links to 3 per hour. Please wait a while or use Google Login instead.');
        } else if (error.message.includes('Redirect URL')) {
          setError(`This URL (${window.location.origin}) is not allowed for redirects. Please add it to the "Redirect URLs" in your Supabase Auth settings.`);
        } else {
          throw error;
        }
      } else {
        setSent(true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send magic link.');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md space-y-8 p-10 rounded-3xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl shadow-2xl text-center"
        >
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Verification Successful!</h1>
          <p className="text-zinc-400 leading-relaxed">
            Welcome back, <span className="text-white font-medium">{user.displayName}</span>. 
            You've been successfully verified. Redirecting to your dashboard...
          </p>
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-8">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2.5, ease: "linear" }}
              className="h-full bg-emerald-500"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-full max-w-md space-y-8 p-10 rounded-3xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl shadow-2xl text-center">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Mail className="text-emerald-400 w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white">Check your email</h1>
          <p className="text-zinc-400">We've sent a magic link to <span className="text-white font-medium">{email}</span>. Click the link to sign in.</p>
          <button 
            onClick={() => setSent(false)}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium"
          >
            Try another email
          </button>
        </div>
      </div>
    );
  }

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
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center flex flex-col gap-2">
            <span>{error}</span>
            <Link to="/setup" className="text-xs text-red-300 underline hover:text-red-200">
              View Database Setup Guide
            </Link>
          </div>
        )}

        {window.self !== window.top && (
          <div className={cn(
            "p-5 rounded-3xl border text-center space-y-3 transition-all",
            error.includes('Open in New Tab') 
              ? "bg-indigo-600/20 border-indigo-500/50 shadow-lg shadow-indigo-500/10" 
              : "bg-amber-500/10 border-amber-500/20 text-amber-400"
          )}>
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" />
              <p className="text-xs font-bold uppercase tracking-wider">Iframe Login Fix</p>
            </div>
            <p className="text-xs opacity-80 leading-relaxed">
              Google login is often blocked in preview windows. Open the app in a new tab to login securely.
            </p>
            <button 
              onClick={() => window.open(window.location.href, '_blank')}
              className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
            >
              <Chrome className="w-4 h-4" />
              Open in New Tab
            </button>
          </div>
        )}

        <div className="space-y-6">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider ml-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3.5 text-white placeholder:text-zinc-700 focus:outline-none focus:border-indigo-500/50 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !email}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-indigo-600/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
              Send Magic Link
            </button>
          </form>
          
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#050505] px-2 text-zinc-500 font-medium">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-4 bg-white hover:bg-zinc-100 text-black rounded-2xl font-bold transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            <Chrome className="w-5 h-5" />
            {loading ? 'Signing in...' : 'Google'}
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
