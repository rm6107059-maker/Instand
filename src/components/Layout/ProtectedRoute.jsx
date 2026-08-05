import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Sparkles } from 'lucide-react';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-base-950">
        <div className="flex flex-col items-center gap-3 animate-pulse-soft">
          <Sparkles className="h-8 w-8 text-accent-cyan" />
          <p className="text-sm text-slate-400">Loading Instant AI…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
}
