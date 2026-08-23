'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import CmsSignInView from './CmsSignInView';

export interface CmsUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: CmsUser | null;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  logout: async () => {},
});

export const useCmsAuth = () => useContext(AuthContext);

interface CmsAuthGuardProps {
  children: React.ReactNode;
}

export default function CmsAuthGuard({ children }: CmsAuthGuardProps) {
  const [user, setUser] = useState<CmsUser | null>(null);
  const [checking, setChecking] = useState<boolean>(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        // 1. First probe active session API
        const res = await fetch('/api/auth/session');
        const data = await res.json();

        if (res.ok && data.authenticated && data.user) {
          setUser(data.user);
          if (typeof window !== 'undefined') {
            localStorage.setItem('mynews_cms_user', JSON.stringify(data.user));
          }
        } else {
          // 2. Check localStorage fallback
          const local = typeof window !== 'undefined' ? localStorage.getItem('mynews_cms_user') : null;
          if (local) {
            try {
              const parsed = JSON.parse(local);
              if (parsed && parsed.email) {
                setUser(parsed);
              } else {
                setUser(null);
              }
            } catch {
              setUser(null);
            }
          } else {
            setUser(null);
          }
        }
      } catch (err) {
        console.warn('Auth session check failed:', err);
        // Fallback to local storage
        const local = typeof window !== 'undefined' ? localStorage.getItem('mynews_cms_user') : null;
        if (local) {
          try {
            setUser(JSON.parse(local));
          } catch {}
        }
      } finally {
        setChecking(false);
      }
    }

    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mynews_cms_user');
    }
    setUser(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 font-sans">
        <div className="flex items-center gap-3 text-sm text-neutral-400">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>Verifying newsroom credentials...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <CmsSignInView onSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <AuthContext.Provider value={{ user, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
}
