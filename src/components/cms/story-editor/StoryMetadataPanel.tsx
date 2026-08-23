'use client';

import React from 'react';
import { Settings, Tag, User, Star, Clock } from 'lucide-react';
import { AuthorItem } from '@/lib/db/types';

interface StoryMetadataPanelProps {
  slug: string;
  setSlug: (val: string) => void;
  isSlugManual: boolean;
  setIsSlugManual: (val: boolean) => void;
  category: string;
  setCategory: (val: string) => void;
  dynamicCategories: string[];
  selectedAuthorId: string;
  setSelectedAuthorId: (val: string) => void;
  dynamicAuthors: AuthorItem[];
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  setAuthorName: (val: string) => void;
  setAuthorRole: (val: string) => void;
  setAuthorAvatar: (val: string) => void;
  isTopStory: boolean;
  setIsTopStory: (val: boolean) => void;
  readTime: string;
  onOpenSettings?: () => void;
}

export default function StoryMetadataPanel({
  slug,
  setSlug,
  isSlugManual,
  setIsSlugManual,
  category,
  setCategory,
  dynamicCategories,
  selectedAuthorId,
  setSelectedAuthorId,
  dynamicAuthors,
  authorName,
  authorRole,
  authorAvatar,
  setAuthorName,
  setAuthorRole,
  setAuthorAvatar,
  isTopStory,
  setIsTopStory,
  readTime,
  onOpenSettings,
}: StoryMetadataPanelProps) {
  const handleAuthorChange = (id: string) => {
    setSelectedAuthorId(id);
    const found = dynamicAuthors.find((a) => a.id === id);
    if (found) {
      setAuthorName(found.name);
      setAuthorRole(found.role);
      setAuthorAvatar(found.avatar);
    }
  };

  return (
    <aside className="lg:col-span-4 space-y-6">
      {/* Editorial Placement */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-xs space-y-4 font-sans">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-neutral-800" />
            <h3 className="font-bold text-sm text-neutral-950">Editorial Category Desk</h3>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 cursor-pointer flex items-center gap-1"
              title="Manage Categories"
            >
              <Settings className="w-3 h-3" />
              <span>Manage</span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Category Desk</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            {dynamicCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Top Story Feature */}
        <label className="flex items-start gap-3 p-3 bg-neutral-50 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100/70 transition-colors">
          <input
            type="checkbox"
            checked={isTopStory}
            onChange={(e) => setIsTopStory(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded-sm text-neutral-950 focus:ring-neutral-950"
          />
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-900">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Featured Top Story</span>
            </div>
            <p className="text-[11px] text-neutral-500">
              Pin to top headline lead slot on home page &amp; category desk.
            </p>
          </div>
        </label>
      </div>

      {/* Author Details */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-xs space-y-4 font-sans">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-neutral-800" />
            <h3 className="font-bold text-sm text-neutral-950">Staff Author &amp; Byline</h3>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 cursor-pointer flex items-center gap-1"
              title="Manage Authors"
            >
              <Settings className="w-3 h-3" />
              <span>Manage</span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Select Staff Journalist</label>
          <select
            value={selectedAuthorId}
            onChange={(e) => handleAuthorChange(e.target.value)}
            className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            {dynamicAuthors.map((auth) => (
              <option key={auth.id} value={auth.id}>
                {auth.name} — {auth.role}
              </option>
            ))}
          </select>
        </div>

        {/* Selected Author Preview */}
        <div className="flex items-center gap-3 p-3 bg-neutral-50 border border-neutral-200 rounded-xl">
          <img
            src={authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
            alt={authorName}
            className="w-10 h-10 rounded-full object-cover border border-neutral-300 bg-white"
          />
          <div className="space-y-0.5 overflow-hidden">
            <div className="text-xs font-bold text-neutral-900 truncate">{authorName}</div>
            <div className="text-[11px] text-neutral-500 truncate">{authorRole}</div>
          </div>
        </div>
      </div>

      {/* URL Slug & Read Time */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-xs space-y-4 font-sans">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-neutral-700">URL Slug</label>
            <button
              type="button"
              onClick={() => setIsSlugManual(!isSlugManual)}
              className="text-[10px] text-neutral-500 hover:text-neutral-900 underline cursor-pointer"
            >
              {isSlugManual ? 'Reset Auto-slug' : 'Edit Manually'}
            </button>
          </div>
          <div className="flex items-center bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-600">
            <span className="text-neutral-400">/blog/</span>
            <input
              type="text"
              value={slug}
              disabled={!isSlugManual}
              onChange={(e) => setSlug(e.target.value)}
              className="flex-1 bg-transparent font-mono text-neutral-900 font-bold focus:outline-hidden disabled:opacity-80"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs text-neutral-500">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Estimated Read Time:</span>
          </div>
          <span className="font-bold text-neutral-900">{readTime}</span>
        </div>
      </div>
    </aside>
  );
}
