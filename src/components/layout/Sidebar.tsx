'use client';

import React from 'react';
import { LayoutDashboard, Layers, Globe, ChevronRight, FileText, PlusCircle, Sparkles, Settings, Megaphone } from 'lucide-react';
import Link from 'next/link';

export type NavTab = 'dashboard' | 'stories' | 'create-story' | 'layout' | 'campaigns' | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isDbActive?: boolean;
}

export default function Sidebar({ currentTab, onSelectTab, isDbActive }: SidebarProps) {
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
      <div className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1 text-[10px] text-neutral-400 font-bold tracking-wider uppercase">
          Newsroom
        </div>

        <button
          onClick={() => onSelectTab('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold ${
            currentTab === 'dashboard'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => onSelectTab('stories')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold ${
            currentTab === 'stories'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>All Stories</span>
        </button>

        <button
          onClick={() => onSelectTab('create-story')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold ${
            currentTab === 'create-story'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
          }`}
        >
          <PlusCircle className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Write / Create Story</span>
        </button>

        <div className="pt-6 pb-1 px-3 text-[10px] text-neutral-400 font-bold tracking-wider uppercase">
          Visual Layouts
        </div>

        <button
          onClick={() => onSelectTab('layout')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold ${
            currentTab === 'layout'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>Puck Layout Builder</span>
        </button>

        <div className="pt-6 pb-1 px-3 text-[10px] text-neutral-400 font-bold tracking-wider uppercase">
          Monetization &amp; Ads
        </div>

        <button
          onClick={() => onSelectTab('campaigns')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold ${
            currentTab === 'campaigns'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
          }`}
        >
          <Megaphone className="w-4 h-4 shrink-0 text-violet-500" />
          <span>Campaign Manager</span>
        </button>

        <div className="pt-6 pb-1 px-3 text-[10px] text-neutral-400 font-bold tracking-wider uppercase">
          Dynamic Fields
        </div>

        <button
          onClick={() => onSelectTab('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors text-xs font-semibold ${
            currentTab === 'settings'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0 text-amber-500" />
          <span>CMS Dropdown Settings</span>
        </button>

        <div className="pt-6 pb-1 px-3 text-[10px] text-neutral-400 font-bold tracking-wider uppercase">
          Public Website
        </div>

        <Link
          href="/"
          target="_blank"
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 transition-colors text-xs font-semibold"
        >
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-neutral-500" />
            <span>Live Home Site</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        </Link>
      </div>

      {/* Status Footer */}
      <div className="p-4 border-t border-neutral-200 bg-neutral-50 text-xs text-neutral-600 flex items-center justify-between font-sans">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isDbActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span>Database</span>
        </div>
        <span className="font-bold text-neutral-900">
          {isDbActive ? 'DynamoDB' : 'In-Memory'}
        </span>
      </div>
    </aside>
  );
}
