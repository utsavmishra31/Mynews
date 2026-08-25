'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Zap,
  BookmarkCheck,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Lock,
} from 'lucide-react';

export interface SignInPageLayoutProps {
  brandName?: string;
  title?: string;
  subtitle?: string;
  googleButtonText?: string;
  microsoftButtonText?: string;
  disclaimerText?: string;
  feature1Title?: string;
  feature1Desc?: string;
  feature2Title?: string;
  feature2Desc?: string;
  feature3Title?: string;
  feature3Desc?: string;
  puck?: any;
}

const SignInPageLayoutComponent = ({
  brandName = 'MyNews',
  title = 'Sign in to MyNews',
  subtitle = 'Access breaking global investigations, save stories to read later, and customize your personal news briefing.',
  googleButtonText = 'Continue with Google',
  microsoftButtonText = 'Continue with Microsoft',
  disclaimerText = 'By continuing, you agree to our Terms of Service and acknowledge our Privacy Statement.',
  feature1Title = 'Verified Global Reporting',
  feature1Desc = 'Real-time investigations, live market telemetry, and unbiased editorial desks.',
  feature2Title = 'Personalized Newsroom',
  feature2Desc = 'Follow your favorite authors, categories, and save deep-dives across devices.',
  feature3Title = 'Zero Password Hassle',
  feature3Desc = 'Secure, instantaneous 1-click Single Sign-On powered by Google & Microsoft OAuth.',
}: SignInPageLayoutProps) => {
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);

  const handleSsoClick = (provider: 'google' | 'microsoft') => {
    setLoadingProvider(provider);
    // Simulating / Triggering SSO OAuth redirect
    setTimeout(() => {
      window.location.href = `/?auth_success=${provider}`;
    }, 1200);
  };

  return (
    <div className="min-h-[85vh] bg-gradient-to-b from-neutral-50 via-white to-neutral-100 flex items-center justify-center p-4 sm:p-8 font-sans">
      <div className="w-full max-w-5xl bg-white border border-neutral-200 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Brand & Editorial Value Props */}
        <div className="lg:col-span-6 bg-neutral-950 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Ambient Background Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-8 relative z-10">
            {/* Top Brand Logo & Back to Home */}
            <div className="flex items-center justify-between">
              <Link
                href="/"
                className="text-2xl sm:text-3xl font-black font-serif tracking-tight text-white hover:opacity-90 transition-opacity"
              >
                {brandName}
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to News</span>
              </Link>
            </div>

            {/* Headline */}
            <div className="space-y-3 pt-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-emerald-400 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Reader Membership</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-serif leading-tight">
                Independent Journalism for Curious Minds.
              </h2>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
                Join over 2.4 million daily readers receiving unbiased global coverage, deep-dive investigations, and instant breaking news.
              </p>
            </div>

            {/* Feature Checkpoints */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{feature1Title}</h4>
                  <p className="text-[11px] text-neutral-400 leading-normal mt-0.5">{feature1Desc}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <BookmarkCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{feature2Title}</h4>
                  <p className="text-[11px] text-neutral-400 leading-normal mt-0.5">{feature2Desc}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{feature3Title}</h4>
                  <p className="text-[11px] text-neutral-400 leading-normal mt-0.5">{feature3Desc}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Security Badge */}
          <div className="pt-8 border-t border-neutral-900 flex items-center gap-2 text-[11px] text-neutral-400 relative z-10">
            <Lock className="w-3.5 h-3.5 text-neutral-400" />
            <span>Encrypted 256-bit OAuth 2.0 Single Sign-On</span>
          </div>
        </div>

        {/* Right Column: Fast 1-Click SSO Buttons */}
        <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center bg-white">
          <div className="max-w-md mx-auto w-full space-y-8">
            <div className="space-y-2 text-center lg:text-left">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 font-serif">
                {title}
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* SSO Action Buttons */}
            <div className="space-y-3.5">
              {/* 1. Continue with Google */}
              <button
                type="button"
                onClick={() => handleSsoClick('google')}
                disabled={Boolean(loadingProvider)}
                className="w-full flex items-center justify-center gap-3.5 px-5 py-3.5 rounded-2xl border-2 border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-900 text-sm font-bold transition-all cursor-pointer shadow-xs group disabled:opacity-60"
              >
                {loadingProvider === 'google' ? (
                  <div className="w-5 h-5 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />
                ) : (
                  /* Official Google G Logo SVG */
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>{googleButtonText}</span>
              </button>

              {/* 2. Continue with Microsoft */}
              <button
                type="button"
                onClick={() => handleSsoClick('microsoft')}
                disabled={Boolean(loadingProvider)}
                className="w-full flex items-center justify-center gap-3.5 px-5 py-3.5 rounded-2xl border-2 border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-900 text-sm font-bold transition-all cursor-pointer shadow-xs group disabled:opacity-60"
              >
                {loadingProvider === 'microsoft' ? (
                  <div className="w-5 h-5 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />
                ) : (
                  /* Official Microsoft 4-Color Squares Logo */
                  <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 21 21">
                    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                    <rect x="1" y="10" width="9" height="9" fill="#00a4ef" />
                    <rect x="11" y="10" width="9" height="9" fill="#ffb900" />
                  </svg>
                )}
                <span>{microsoftButtonText}</span>
              </button>
            </div>

            {/* Disclaimer & Policy Notice */}
            <div className="space-y-4 text-center">
              <p className="text-[11px] text-neutral-400 leading-relaxed max-w-sm mx-auto">
                {disclaimerText}
              </p>

              <div className="pt-2 border-t border-neutral-100 flex items-center justify-center gap-4 text-xs text-neutral-500 font-semibold">
                <Link href="/" className="hover:text-neutral-950 transition-colors">
                  Home
                </Link>
                <span>•</span>
                <Link href="/contact" className="hover:text-neutral-950 transition-colors">
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SignInPageLayoutBlock = {
  label: 'Sign In Page Layout (SSO)',
  render: (props: SignInPageLayoutProps) => <SignInPageLayoutComponent {...props} />,
  fields: {
    brandName: { type: 'text', label: 'Brand Name' },
    title: { type: 'text', label: 'Page Title' },
    subtitle: { type: 'textarea', label: 'Subtitle' },
    googleButtonText: { type: 'text', label: 'Google Button Text' },
    microsoftButtonText: { type: 'text', label: 'Microsoft Button Text' },
    disclaimerText: { type: 'textarea', label: 'Disclaimer & Terms' },
    feature1Title: { type: 'text', label: 'Feature 1 Heading' },
    feature1Desc: { type: 'textarea', label: 'Feature 1 Description' },
    feature2Title: { type: 'text', label: 'Feature 2 Heading' },
    feature2Desc: { type: 'textarea', label: 'Feature 2 Description' },
    feature3Title: { type: 'text', label: 'Feature 3 Heading' },
    feature3Desc: { type: 'textarea', label: 'Feature 3 Description' },
  },
};
