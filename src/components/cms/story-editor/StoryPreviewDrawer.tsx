'use client';

import React from 'react';
import { X, Clock, ExternalLink } from 'lucide-react';
import ShareButton from '@/components/blog/ShareButton';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import { ArticleRecord } from '@/lib/db/types';

interface InlineImageItem {
  id: string;
  imageUrl: string;
  caption: string;
  paragraphIndex: number;
}

interface StoryPreviewDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  category: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  imageUrl: string;
  imageCaption: string;
  paragraphs: string[];
  inlineImages: InlineImageItem[];
  availableArticles: ArticleRecord[];
  sidebarStory1?: string;
  sidebarStory2?: string;
  sidebarStory3?: string;
  sidebarStory4?: string;
  sidebarStory5?: string;
}

export default function StoryPreviewDrawer({
  isOpen,
  onClose,
  title,
  category,
  authorName,
  authorRole,
  authorAvatar,
  publishedAt,
  updatedAt,
  readTime,
  imageUrl,
  imageCaption,
  paragraphs,
  inlineImages,
  availableArticles,
  sidebarStory1,
  sidebarStory2,
  sidebarStory3,
  sidebarStory4,
  sidebarStory5,
}: StoryPreviewDrawerProps) {
  if (!isOpen) return null;

  const sidebarStories = [sidebarStory1, sidebarStory2, sidebarStory3, sidebarStory4, sidebarStory5]
    .map((slug) => availableArticles.find((a) => a.slug === slug))
    .filter(Boolean) as ArticleRecord[];

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto font-serif">
      <div className="bg-white rounded-2xl max-w-5xl w-full my-8 shadow-2xl overflow-hidden border border-neutral-200">
        {/* Preview Top Bar */}
        <div className="bg-neutral-950 text-white px-6 py-3.5 flex items-center justify-between font-sans">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Live Article Preview Simulation
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Article Preview Content */}
        <div className="p-6 sm:p-12 max-w-4xl mx-auto space-y-8 bg-white">
          {/* Category */}
          <span className="inline-block px-3 py-1 bg-neutral-950 text-white text-xs font-extrabold uppercase tracking-widest font-sans">
            {category || 'News'}
          </span>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 leading-tight font-serif">
            {title || 'Untitled Story Headline'}
          </h1>

          {/* Byline */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-neutral-200 font-sans text-xs text-neutral-600">
            <div className="flex items-center gap-3">
              <img
                src={authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                alt={authorName}
                className="w-11 h-11 rounded-full object-cover border border-neutral-300"
              />
              <div>
                <div className="font-bold text-neutral-950 text-sm">{authorName}</div>
                <div className="text-[11px] text-neutral-500">{authorRole}</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-neutral-400" />
                <span>{readTime}</span>
              </div>
              <ShareButton title={title} imageUrl={imageUrl} />
            </div>
          </div>

          {/* Featured Image */}
          {imageUrl && (
            <div className="space-y-2">
              <img
                src={imageUrl}
                alt={title}
                className="w-full aspect-16/9 object-cover rounded-xl shadow-xs"
              />
              {imageCaption && (
                <p className="text-xs text-neutral-500 italic font-sans">{imageCaption}</p>
              )}
            </div>
          )}

          {/* Article Layout Grid (Content + Sidebar) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
            {/* Main Text */}
            <div className="lg:col-span-8 space-y-6 text-base leading-relaxed text-neutral-900 font-serif">
              {paragraphs.map((p, idx) => {
                const attachedImg = inlineImages.find((img) => img.paragraphIndex === idx);
                return (
                  <div key={idx} className="space-y-4">
                    <p className="first-letter:text-3xl first-letter:font-bold first-letter:float-left first-letter:mr-1.5 first-letter:leading-none">
                      {p}
                    </p>
                    {attachedImg && (
                      <div className="my-6 space-y-1.5">
                        <img
                          src={attachedImg.imageUrl}
                          alt="Inline Asset"
                          className="w-full rounded-xl aspect-16/9 object-cover"
                        />
                        {attachedImg.caption && (
                          <p className="text-xs text-neutral-500 italic font-sans">
                            {attachedImg.caption}
                          </p>
                        )}
                      </div>
                    )}
                    {/* In-Article Ad Slot at paragraph 2 */}
                    {idx === 1 && (
                      <div className="my-6">
                        <DynamicAdSlot slot="in_article" matchParagraphIndex={2} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 space-y-6 font-sans">
              <DynamicAdSlot slot="sidebar" />

              {sidebarStories.length > 0 && (
                <div className="border border-neutral-200 rounded-xl p-4 space-y-3 bg-neutral-50">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-900 border-b border-neutral-200 pb-2">
                    Top Related Stories
                  </h3>
                  <div className="divide-y divide-neutral-200">
                    {sidebarStories.map((story) => (
                      <div key={story.slug} className="py-2.5 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                          {story.category}
                        </span>
                        <h4 className="text-xs font-bold text-neutral-900 hover:text-neutral-700 leading-snug line-clamp-2">
                          {story.title}
                        </h4>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
