import React from 'react';
import { AuthProvider } from './AuthContext';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Generator } from './pages/Generator';
import { MyVideos } from './pages/MyVideos';
import { PromptLibrary } from './pages/PromptLibrary';
import { Login } from './pages/Login';
import { Setup } from './pages/Setup';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-zinc-400">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/setup" element={<Setup />} />
            <Route path="/generate" element={<ProtectedRoute><Generator /></ProtectedRoute>} />
            <Route path="/my-videos" element={<ProtectedRoute><MyVideos /></ProtectedRoute>} />
            <Route path="/library" element={<PromptLibrary />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
