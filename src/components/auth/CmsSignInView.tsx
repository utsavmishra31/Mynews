'use client';

import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface CmsSignInViewProps {
  onSuccess: (user: { id: string; name: string; email: string; role: string }) => void;
}

export default function CmsSignInView({ onSuccess }: CmsSignInViewProps) {
  const [email, setEmail] = useState<string>('utsav@gmail.com');
  const [password, setPassword] = useState<string>('12345678');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email address and password');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        if (typeof window !== 'undefined') {
          localStorage.setItem('mynews_cms_user', JSON.stringify(data.user));
        }
        onSuccess(data.user);
      } else {
        setError(data.message || 'Invalid credentials. Please verify your email & password.');
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between font-sans selection:bg-neutral-800">
      {/* Top Bar with Brand Link */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-neutral-900">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-white text-neutral-950 flex items-center justify-center font-serif font-extrabold text-base">
            M
          </div>
          <span className="font-serif font-black text-lg tracking-tight text-white group-hover:text-neutral-300 transition-colors">
            MyNews
          </span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-neutral-400 font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Encrypted Editorial Gateway</span>
        </div>
      </header>

      {/* Main Sign In Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-800 border border-neutral-700 text-neutral-300 rounded-full text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Newsroom &amp; CMS Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-serif tracking-tight">
              Author Sign In
            </h1>
            <p className="text-xs text-neutral-400 max-w-xs mx-auto">
              Private access for authorized journalists, editors, and publishers.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-300">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="author@mynews.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-700 rounded-xl text-xs font-semibold text-white placeholder-neutral-500 focus:outline-hidden focus:border-white focus:ring-1 focus:ring-white transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-neutral-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-700 rounded-xl text-xs font-semibold text-white placeholder-neutral-500 focus:outline-hidden focus:border-white focus:ring-1 focus:ring-white transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 bg-white hover:bg-neutral-200 text-neutral-950 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md disabled:opacity-70"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Access Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Initial Access Notice */}
          <div className="pt-4 border-t border-neutral-800 text-center text-[11px] text-neutral-500 space-y-1">
            <p>Public readers can browse stories freely without signing in.</p>
            <p className="text-neutral-400 font-mono text-[10px]">
              Default Admin: <span className="text-white font-bold">utsav@gmail.com</span> / <span className="text-white font-bold">12345678</span>
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-neutral-900 text-center text-xs text-neutral-600">
        <span>© 2026 MyNews Media Group • Editorial &amp; Publishing Portal</span>
      </footer>
    </div>
  );
}
