'use client';

import React from 'react';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  Check,
  ExternalLink,
  AlertCircle,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { slugify } from '@/lib/articlesData';

export interface StoryEditorHeaderProps {
  initialSlug?: string;
  status: 'published' | 'draft';
  onExit: () => void;
  onOpenSettings?: () => void;
  isPreviewOpen: boolean;
  setIsPreviewOpen: (val: boolean) => void;
  saving: boolean;
  isStoryEdited: boolean;
  handleSave: (status: 'published' | 'draft') => void;
  saveSuccess: string | null;
  errorMessage: string | null;
  category: string;
  slug: string;
  onOpenPuckEditor?: (slug: string) => void;
}

export default function StoryEditorHeader({
  initialSlug,
  status,
  onExit,
  onOpenSettings,
  isPreviewOpen,
  setIsPreviewOpen,
  saving,
  isStoryEdited,
  handleSave,
  saveSuccess,
  errorMessage,
  category,
  slug,
  onOpenPuckEditor,
}: StoryEditorHeaderProps) {
  return (
    <>
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onExit}
              className="p-2 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
              title="Back to Stories"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-neutral-950 font-serif">
                {initialSlug ? 'Edit News Story' : 'Create New Story'}
              </span>
              {status === 'published' ? (
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                  PUBLISHED
                </span>
              ) : (
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 bg-amber-100 text-amber-800 rounded">
                  DRAFT
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 border border-neutral-200 transition-colors cursor-pointer rounded-lg"
                title="Manage Dropdown Dynamic Fields"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Dropdown Settings</span>
              </button>
            )}

            <button
              onClick={() => setIsPreviewOpen(!isPreviewOpen)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer rounded-lg ${
                isPreviewOpen
                  ? 'bg-neutral-950 text-white border-neutral-950'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isPreviewOpen ? 'Return to Editor' : 'Live Preview'}</span>
            </button>

            {/* Save as Draft Button (Only visible for new stories or unpublished drafts) */}
            {status !== 'published' && (
              <button
                onClick={() => handleSave('draft')}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white text-neutral-800 border border-neutral-300 hover:bg-neutral-100 hover:border-neutral-400 transition-all cursor-pointer shadow-xs disabled:opacity-50 rounded-lg"
              >
                {saving ? (
                  <div className="w-3.5 h-3.5 border-2 border-neutral-800 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5 text-neutral-700" />
                )}
                <span>Save as Draft</span>
              </button>
            )}

            {/* Publish / Update Story Button */}
            <button
              onClick={() => handleSave('published')}
              disabled={saving || (status === 'published' && Boolean(initialSlug) && !isStoryEdited)}
              className={`inline-flex items-center gap-2 px-5 py-2 text-xs font-bold transition-all rounded-lg shadow-xs ${
                status === 'published' && Boolean(initialSlug) && !isStoryEdited
                  ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed border border-neutral-200'
                  : 'bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer'
              } disabled:opacity-60`}
              title={status === 'published' && Boolean(initialSlug) && !isStoryEdited ? 'No changes made to update' : undefined}
            >
              {saving ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{status === 'published' ? 'Update Story' : 'Publish Story'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Notifications */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {saveSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
            <div className="flex items-center gap-3">
              {status === 'published' && (
                <Link
                  href={`/${category ? slugify(category) : 'news'}/${slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-900 underline hover:text-emerald-950"
                >
                  View Live Page <ExternalLink className="w-3 h-3" />
                </Link>
              )}
              {onOpenPuckEditor && (
                <button
                  onClick={() => onOpenPuckEditor(slug)}
                  className="px-2.5 py-1 bg-emerald-900 text-white text-xs font-medium hover:bg-emerald-800 transition-colors cursor-pointer"
                >
                  Open in Puck
                </button>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </>
  );
}
