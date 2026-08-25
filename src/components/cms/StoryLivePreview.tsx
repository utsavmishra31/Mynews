'use client';

import React from 'react';
import { Sparkles, User, Clock } from 'lucide-react';
import ShareButton from '@/components/blog/ShareButton';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import { ArticleRecord } from '@/lib/db/types';
import { formatPublishTime } from '@/lib/dateUtils';
import { slugify } from '@/lib/articlesData';

export interface InlineImageItem {
  id: string;
  imageUrl: string;
  caption: string;
  paragraphIndex: number;
}

export interface StoryLivePreviewProps {
  title: string;
  slug: string;
  category: string;
  paragraphs: string[];
  imageUrl: string;
  imageCaption: string;
  inlineImages: InlineImageItem[];
  authorName: string;
  authorRole?: string;
  authorAvatar?: string;
  dynamicReadTime: string;
  curatedPreviewStories: ArticleRecord[];
  previewDisplaySidebarStories: ArticleRecord[];
  onClosePreview: () => void;
}

export default function StoryLivePreview({
  title,
  slug,
  category,
  paragraphs,
  imageUrl,
  imageCaption,
  inlineImages,
  authorName,
  authorRole,
  authorAvatar,
  dynamicReadTime,
  curatedPreviewStories,
  previewDisplaySidebarStories,
  onClosePreview,
}: StoryLivePreviewProps) {
  return (
    <div className="bg-white border border-neutral-200 p-6 sm:p-10 shadow-xs space-y-8 font-serif">
      {/* Top Preview Banner */}
      <div className="bg-neutral-100 border border-neutral-200 p-3 text-xs text-neutral-600 flex items-center justify-between font-sans">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-neutral-800" />
          <span>
            <strong>Preview Mode:</strong> This shows how your article renders when published at{' '}
            <code>/{category ? slugify(category) : 'news'}/{slug || 'story-preview'}</code>
          </span>
        </div>
        <button
          onClick={onClosePreview}
          className="font-bold underline text-neutral-900 hover:text-neutral-950 cursor-pointer"
        >
          Return to Editor
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Main Article Column (8 Cols) */}
        <article className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded bg-neutral-100 border border-neutral-200 text-neutral-900 text-xs font-bold uppercase tracking-wider font-sans">
              {category || 'News'}
            </span>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-snug tracking-tight font-serif">
              {title || 'Untitled Breaking News Story'}
            </h1>
          </div>

          {/* Author, Dates, Read Time & Share Toolbar */}
          <div className="border-y border-neutral-200 py-4 flex flex-wrap items-center justify-between gap-4 font-sans">
            <div className="flex items-center gap-3">
              {authorAvatar ? (
                <img
                  src={authorAvatar}
                  alt={authorName}
                  className="w-11 h-11 rounded-full object-cover border border-neutral-200"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-700">
                  <User className="w-5 h-5" />
                </div>
              )}
              <div>
                <div className="font-bold text-sm text-neutral-950">{authorName || 'Staff Reporter'}</div>
                {authorRole && <div className="text-xs text-neutral-500">{authorRole}</div>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="text-xs text-neutral-600 space-y-0.5">
                <div className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-neutral-500" />
                  <span>
                    Published: <strong>{formatPublishTime(new Date().toISOString())}</strong>
                  </span>
                </div>
              </div>

              <div className="h-6 w-px bg-neutral-200 hidden sm:block" />

              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-neutral-100 text-neutral-700">
                {dynamicReadTime}
              </span>

              <ShareButton title={title || 'News Story'} imageUrl={imageUrl} />
            </div>
          </div>

          {/* Main Featured Cover Image */}
          {imageUrl && (
            <figure className="space-y-2">
              <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                <img
                  src={imageUrl}
                  alt={title || 'Featured News Image'}
                  className="w-full h-full object-cover"
                />
              </div>
              {imageCaption && (
                <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1 font-sans">
                  {imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {/* Story Description & Full Dynamic Body Content */}
          <div className="prose max-w-none text-neutral-800 space-y-5 text-base sm:text-lg leading-relaxed pt-2">
            {paragraphs.map((pText, pIdx) => {
              const matchedInlines = inlineImages.filter((img) => img.paragraphIndex === pIdx);
              return (
                <React.Fragment key={pIdx}>
                  {pText && <p className="text-neutral-900 font-medium leading-relaxed">{pText}</p>}

                  {/* Dynamic In-Article Ad Slot */}
                  <DynamicAdSlot
                    slot="in_article"
                    matchParagraphIndex={pIdx + 1}
                    className="my-6"
                  />

                  {matchedInlines.map((matchedInline) => (
                    <figure key={matchedInline.id} className="my-6 space-y-2">
                      <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                        <img
                          src={matchedInline.imageUrl}
                          alt={matchedInline.caption || 'Inline Image'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {matchedInline.caption && (
                        <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1 font-sans">
                          {matchedInline.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </React.Fragment>
              );
            })}
          </div>

          {/* Article Footer Share Toolbar */}
          <div className="border-t border-neutral-200 pt-6 mt-8 flex items-center justify-end font-sans">
            <ShareButton title={title || 'News Story'} />
          </div>
        </article>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6 font-sans">
          <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-base font-extrabold text-neutral-950 uppercase tracking-wide">
                {curatedPreviewStories.length > 0 ? 'Curated Companion Stories' : 'Top Stories Right Now'}
              </h3>
            </div>
            <div className="space-y-4 divide-y divide-neutral-200">
              {previewDisplaySidebarStories.map((story, sIdx) => (
                <div key={sIdx} className="pt-4 first:pt-0 flex gap-3.5 items-start">
                  <div className="w-24 h-16 shrink-0 overflow-hidden bg-neutral-200 border border-neutral-200">
                    <img
                      src={story.imageUrl}
                      alt={story.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block">
                      {story.category}
                    </span>
                    <h4 className="text-xs font-bold text-neutral-950 line-clamp-2 leading-snug font-serif">
                      {story.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Sidebar Ad Slot */}
          <DynamicAdSlot slot="sidebar" />
        </aside>
      </div>
    </div>
  );
}
