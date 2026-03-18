import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, History, Library, Home, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { cn } from '../lib/utils';
import { supabase, isConfigured } from '../lib/supabase';

const SidebarItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
        : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-indigo-400" : "text-zinc-500 group-hover:text-zinc-300")} />
    <span className="font-medium">{label}</span>
  </Link>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLogout = () => logout();

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800/50 flex flex-col p-6 gap-8 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            My promptvision AI
          </span>
        </div>

        <div className="px-2">
          <div className={cn(
            "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border",
            !isConfigured 
              ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
          )}>
            <div className={cn(
              "w-1.5 h-1.5 rounded-full",
              !isConfigured ? "bg-amber-400 animate-pulse" : "bg-emerald-400"
            )} />
            {!isConfigured ? 'Database Disconnected' : 'Database Connected'}
          </div>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <SidebarItem to="/" icon={Home} label="Home" active={location.pathname === '/'} />
          <SidebarItem to="/generate" icon={LayoutDashboard} label="Generator" active={location.pathname === '/generate'} />
          <SidebarItem to="/my-videos" icon={History} label="My Videos" active={location.pathname === '/my-videos'} />
          <SidebarItem to="/library" icon={Library} label="Prompt Library" active={location.pathname === '/library'} />
        </nav>

        <div className="mt-auto flex flex-col gap-4 border-t border-zinc-800/50 pt-6">
          {user ? (
            <>
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                  <UserIcon className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-sm font-medium truncate">{user.displayName || user.email}</span>
                  <span className="text-xs text-emerald-500">Free Account</span>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2 text-zinc-400 hover:text-red-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </>
          ) : (
            <Link 
              to="/login"
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-center font-medium transition-all shadow-lg shadow-indigo-600/20"
            >
              Sign In
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
};
