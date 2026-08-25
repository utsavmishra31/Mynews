'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Layers, 
  Megaphone, 
  Settings, 
  ExternalLink,
  LogOut,
  HelpCircle,
  ClipboardList,
  Images,
  MessageSquareText,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCmsAuth } from '@/components/auth/CmsAuthGuard';

export type NavTab = 'dashboard' | 'stories' | 'create-story' | 'layout' | 'campaigns' | 'surveys' | 'feedback' | 'analytics' | 'settings' | 'assets';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  isDbActive?: boolean;
}

export default function Sidebar({ currentTab, onSelectTab, isDbActive }: SidebarProps) {
  const router = useRouter();
  const { user, logout } = useCmsAuth();
  const role = user?.role || 'admin';

  // Role Permissions
  // - author: dashboard, stories, create-story, live
  // - editor: dashboard, stories (edit old), layout, campaigns, surveys, feedback, analytics, settings, live
  // - admin: all pages
  const canAccessDashboard = true;
  const canAccessStories = true;
  const canAccessCreateStory = role === 'admin' || role === 'author';
  const canAccessLayout = role === 'admin' || role === 'editor';
  const canAccessCampaigns = role === 'admin' || role === 'editor';
  const canAccessSurveys = role === 'admin' || role === 'editor';
  const canAccessFeedback = role === 'admin' || role === 'editor';
  const canAccessAnalytics = role === 'admin' || role === 'editor';
  const canAccessSettings = role === 'admin' || role === 'editor';

  const navigateTo = (tab: NavTab, path: string) => {
    if (onSelectTab) onSelectTab(tab);
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      router.push(path);
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col h-screen sticky top-0 shrink-0 select-none text-neutral-900 font-sans">
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-lg text-neutral-950 tracking-tight font-serif">
            MyNews
          </h1>
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-neutral-400 block">
            Editorial Platform
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-5 px-3 space-y-3 overflow-y-auto">
        {/* Newsroom (Authors & Admin) */}
        {(canAccessDashboard || canAccessStories || canAccessCreateStory) && (
          <>

            {canAccessDashboard && (
              <button
                onClick={() => navigateTo('dashboard', '/dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                  currentTab === 'dashboard'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Dashboard</span>
              </button>
            )}

            {canAccessStories && (
              <button
                onClick={() => navigateTo('stories', '/stories')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                  currentTab === 'stories'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>All Stories</span>
              </button>
            )}

            {canAccessCreateStory && (
              <button
                onClick={() => navigateTo('create-story', '/create-story')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                  currentTab === 'create-story'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                }`}
              >
                <PlusCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Create Story</span>
              </button>
            )}

            {/* Asset Library — accessible to all roles */}
            <button
              onClick={() => navigateTo('assets', '/assets')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'assets'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <Images className="w-4 h-4 shrink-0 text-sky-500" />
              <span>Asset Library</span>
            </button>
          </>
        )}

        {/* Visual Layouts (Editor, Admin) */}
        {canAccessLayout && (
          <>

            <button
              onClick={() => navigateTo('layout', '/pagebuilder')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'layout'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Page Builder</span>
            </button>
          </>
        )}

        {/* Monetization & Ads (Editor, Admin) */}
        {canAccessCampaigns && (
          <>

            <button
              onClick={() => navigateTo('campaigns', '/campaigns')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'campaigns'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <Megaphone className="w-4 h-4 shrink-0 text-violet-500" />
              <span>Campaign Manager</span>
            </button>
          </>
        )}

        {/* Audience & Research (Editor, Admin) */}
        {canAccessSurveys && (
          <>

            <button
              onClick={() => navigateTo('surveys', '/surveys')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'surveys'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <ClipboardList className="w-4 h-4 shrink-0 text-neutral-900" />
              <span>Surveys</span>
            </button>
          </>
        )}

        {/* Feedback & Inquiries (Editor, Admin) */}
        {canAccessFeedback && (
          <>
            <button
              onClick={() => navigateTo('feedback', '/feedback')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'feedback'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <MessageSquareText className="w-4 h-4 shrink-0 text-teal-600" />
              <span>Feedback</span>
            </button>
          </>
        )}

        {/* Analytics & Audience Reports (Editor, Admin) */}
        {canAccessAnalytics && (
          <>
            <button
              onClick={() => navigateTo('analytics', '/analytics')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'analytics'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Analytics</span>
            </button>
          </>
        )}

        {/* Settings (Editor, Admin) */}
        {canAccessSettings && (
          <>

            <button
              onClick={() => navigateTo('settings', '/settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold cursor-pointer ${
                currentTab === 'settings'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Setting</span>
            </button>
          </>
        )}

        <div className="pt-3" />

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 transition-colors"
        >
          <span className="flex items-center gap-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Site
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
        </Link>
      </div>

      {/* User Footer with Sign Out */}
      <div className="p-4 border-t border-neutral-200 bg-neutral-50/50 space-y-3">
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1 mr-2">
            <p className="text-xs font-bold text-neutral-900 truncate">
              {user?.name || 'Staff User'}
            </p>
            <p className="text-[10px] text-neutral-500 truncate">
              {user?.email || 'editorial@mynews.com'}
            </p>
          </div>
          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide bg-neutral-950 text-white shrink-0">
            {role.toUpperCase()}
          </span>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
