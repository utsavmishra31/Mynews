'use client';

import React from 'react';
import { ArrowLeft, Save, Send, Eye, Sparkles } from 'lucide-react';

interface StoryEditorHeaderProps {
  initialSlug?: string;
  slug: string;
  saving: boolean;
  onExit: () => void;
  onPreview: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onOpenPuckEditor?: (slug: string) => void;
}

export default function StoryEditorHeader({
  initialSlug,
  slug,
  saving,
  onExit,
  onPreview,
  onSaveDraft,
  onPublish,
  onOpenPuckEditor,
}: StoryEditorHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-neutral-200 hover:bg-neutral-100 rounded-xl text-xs font-bold text-neutral-700 transition-colors cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Articles</span>
        </button>
        <div>
          <h1 className="text-lg font-extrabold text-neutral-950 font-serif">
            {initialSlug ? 'Edit Article Story' : 'Create New Article Story'}
          </h1>
          <p className="text-xs text-neutral-500 font-sans">
            Write content, attach inline media, and assign editorial desk placement.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {onOpenPuckEditor && (
          <button
            type="button"
            onClick={() => onOpenPuckEditor(slug || 'blog-article')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            title="Open in Puck Visual Drag-and-Drop Editor"
          >
            <Sparkles className="w-3.5 h-3.5 text-neutral-700" />
            <span>Puck Visual Editor</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPreview}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Draft</span>
        </button>

        <button
          type="button"
          onClick={onPublish}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
        >
          {saving ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          <span>Publish Story</span>
        </button>
      </div>
    </div>
  );
}
