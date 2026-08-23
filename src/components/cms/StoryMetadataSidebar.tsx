'use client';

import React from 'react';
import { Check, Star, ListFilter } from 'lucide-react';
import { ArticleRecord, AuthorItem } from '@/lib/db/types';
import { slugify } from '@/lib/articlesData';

export interface StoryMetadataSidebarProps {
  category: string;
  setCategory: (val: string) => void;
  dynamicCategories: string[];
  selectedAuthorId: string;
  handleAuthorSelect: (authorId: string) => void;
  dynamicAuthors: AuthorItem[];
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  onOpenSettings?: () => void;

  // Curated 5 slots
  availableArticles: ArticleRecord[];
  slug: string;
  sidebarStory1: string;
  setSidebarStory1: (val: string) => void;
  sidebarStory2: string;
  setSidebarStory2: (val: string) => void;
  sidebarStory3: string;
  setSidebarStory3: (val: string) => void;
  sidebarStory4: string;
  setSidebarStory4: (val: string) => void;
  sidebarStory5: string;
  setSidebarStory5: (val: string) => void;

  // Publishing
  status: 'published' | 'draft';
  isTopStory: boolean;
  setIsTopStory: (val: boolean) => void;
  isSlugManual: boolean;
  setIsSlugManual: (val: boolean) => void;
  setSlug: (val: string) => void;
}

export default function StoryMetadataSidebar({
  category,
  setCategory,
  dynamicCategories,
  selectedAuthorId,
  handleAuthorSelect,
  dynamicAuthors,
  authorName,
  authorRole,
  authorAvatar,
  onOpenSettings,

  availableArticles,
  slug,
  sidebarStory1,
  setSidebarStory1,
  sidebarStory2,
  setSidebarStory2,
  sidebarStory3,
  setSidebarStory3,
  sidebarStory4,
  setSidebarStory4,
  sidebarStory5,
  setSidebarStory5,

  status,
  isTopStory,
  setIsTopStory,
  isSlugManual,
  setIsSlugManual,
  setSlug,
}: StoryMetadataSidebarProps) {
  return (
    <div className="lg:col-span-4 space-y-6">
      {/* Card 1: Desk & Author Selection */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-950">
            Desk &amp; Author
          </h3>
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="text-[11px] text-neutral-500 hover:text-neutral-950 font-semibold underline cursor-pointer"
            >
              Edit Dropdowns
            </button>
          )}
        </div>

        {/* Category Dropdown */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">
            Category / Editorial Desk:
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            {dynamicCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Author Dropdown */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">
            Staff Journalist / Author:
          </label>
          <select
            value={selectedAuthorId}
            onChange={(e) => handleAuthorSelect(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            {dynamicAuthors.map((auth) => (
              <option key={auth.id} value={auth.id}>
                {auth.name} ({auth.role.split('&')[0]})
              </option>
            ))}
          </select>
        </div>

        {/* Selected Author Preview */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 border border-neutral-200/80">
          <img
            src={authorAvatar}
            alt={authorName}
            className="w-10 h-10 rounded-full object-cover border border-neutral-200 bg-white shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-xs text-neutral-950 truncate">{authorName}</div>
            <div className="text-[11px] text-neutral-500 truncate">{authorRole}</div>
          </div>
        </div>
      </div>

      {/* Card 2: Sidebar Curated Recommendations (Manual 5 Story Picker) */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2">
            <ListFilter className="w-4 h-4 text-neutral-900" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-950">
              Sidebar Curated Recommendations
            </h3>
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">
            Manually select 5 companion stories to display in this article&apos;s right sidebar.
          </p>
        </div>

        <div className="space-y-3">
          {[
            { label: 'Companion Story 1', val: sidebarStory1, set: setSidebarStory1 },
            { label: 'Companion Story 2', val: sidebarStory2, set: setSidebarStory2 },
            { label: 'Companion Story 3', val: sidebarStory3, set: setSidebarStory3 },
            { label: 'Companion Story 4', val: sidebarStory4, set: setSidebarStory4 },
            { label: 'Companion Story 5', val: sidebarStory5, set: setSidebarStory5 },
          ].map((slotItem, slotIdx) => (
            <div key={slotIdx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                <label>{slotItem.label}</label>
                {slotItem.val && (
                  <button
                    type="button"
                    onClick={() => slotItem.set('')}
                    className="text-[10px] text-rose-500 hover:text-rose-700 font-semibold cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <select
                value={slotItem.val}
                onChange={(e) => slotItem.set(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium text-neutral-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
              >
                <option value="">-- Automatic Top Story --</option>
                {availableArticles
                  .filter((art) => !slug || art.slug !== slug)
                  .map((art) => (
                    <option key={art.slug} value={art.slug}>
                      [{art.category}] {art.title}
                    </option>
                  ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Card 3: Publishing Controls & URL Slug */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5 shadow-xs">
        <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-950 border-b border-neutral-200 pb-3">
          Publishing Settings
        </h3>

        {/* Status Indicator */}
        {status === 'published' ? (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between font-sans">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">Status: Published Story</span>
            </div>
            <Check className="w-4 h-4 text-emerald-600" />
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between font-sans">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">Status: Draft (Unpublished)</span>
            </div>
            <span className="text-[11px] font-bold text-amber-800">Draft</span>
          </div>
        )}

        {/* Top Story / Breaking Toggle */}
        <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-900">
              <Star className={`w-4 h-4 ${isTopStory ? 'text-amber-500 fill-amber-500' : 'text-neutral-400'}`} />
              <span>Top / Breaking Story</span>
            </div>
            <p className="text-[11px] text-neutral-500">
              Priority feature in sidebars &amp; feeds
            </p>
          </div>
          <input
            type="checkbox"
            checked={isTopStory}
            onChange={(e) => setIsTopStory(e.target.checked)}
            className="w-4 h-4 accent-neutral-950 cursor-pointer"
          />
        </div>

        {/* URL Slug */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-neutral-600">
            <span className="font-semibold text-neutral-800">Article URL:</span>
            <button
              type="button"
              onClick={() => setIsSlugManual(!isSlugManual)}
              className="text-neutral-900 underline text-[11px] font-medium cursor-pointer"
            >
              {isSlugManual ? 'Reset Auto' : 'Edit Slug'}
            </button>
          </div>
          {isSlugManual ? (
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg text-xs font-mono text-neutral-900 focus:outline-hidden"
            />
          ) : (
            <div className="p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg font-mono text-[11px] text-neutral-700 break-all leading-relaxed">
              /{category ? slugify(category) : 'news'}/<strong>{slug || 'headline-slug'}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
