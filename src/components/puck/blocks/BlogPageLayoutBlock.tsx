'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, User } from 'lucide-react';
import ShareButton from '@/components/blog/ShareButton';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import { formatPublishTime, calculateReadTime } from '@/lib/dateUtils';
import { slugify, ARTICLES_DATA } from '@/lib/articlesData';
import { useNewsAnalytics } from '@/lib/analytics/useNewsAnalytics';
import { PuckImageUploadField, publishedBlogOptions, resolveStory } from '../fields/PuckFields';

export interface BlogPageLayoutProps {
  category?: string;
  title?: string;
  authorName?: string;
  authorAvatar?: string;
  publishedAt?: string;
  updatedAt?: string;
  readTime?: string;
  imageUrl?: string;
  imageCaption?: string;
  paragraphs?: { text: string }[];
  inlineImages?: { imageUrl: string; caption?: string; paragraphIndex?: number }[];
  bodyContent1?: string;
  inlineParagraphImage?: string;
  inlineImageCaption?: string;
  bodyContent2?: string;
  bodyContent3?: string;
  sidebarStory1?: string;
  sidebarStory2?: string;
  sidebarStory3?: string;
  sidebarStory4?: string;
  sidebarStory5?: string;
  puck?: any;
}

const BlogPageLayoutComponent = ({
  category,
  title,
  authorName,
  authorAvatar,
  publishedAt,
  updatedAt,
  readTime,
  imageUrl,
  imageCaption,
  paragraphs,
  inlineImages,
  bodyContent1,
  inlineParagraphImage,
  inlineImageCaption,
  bodyContent2,
  bodyContent3,
  sidebarStory1,
  sidebarStory2,
  sidebarStory3,
  sidebarStory4,
  sidebarStory5,
}: BlogPageLayoutProps) => {
  const [publishedAuthorSlugs, setPublishedAuthorSlugs] = useState<string[]>(['author-sarah-jenkins']);

  useEffect(() => {
    async function checkPublishedAuthors() {
      if (typeof window === 'undefined') return;
      try {
        const origin = window.location?.origin?.startsWith('http') ? window.location.origin : '';
        if (!origin) return;
        const res = await fetch(`${origin}/api/puck?list=published-authors`);
        const json = await res.json();
        if (json.status === 'success' && Array.isArray(json.authors)) {
          setPublishedAuthorSlugs(json.authors.map((a: any) => a.slug));
        }
      } catch (err) {
        console.warn('BlogPageLayout: failed to load published authors:', err);
      }
    }
    checkPublishedAuthors();
  }, []);

  const safeAuthorName = typeof authorName === 'string' ? authorName : (typeof (authorName as any)?.name === 'string' ? (authorName as any).name : '');
  const authorSlug = safeAuthorName ? slugify(safeAuthorName) : '';
  const fullAuthorSlug = `author-${authorSlug}`;
  const isAuthorPublished = Boolean(authorSlug && publishedAuthorSlugs.includes(fullAuthorSlug));

  // Determine active article slug for analytics
  const articleSlug = title ? slugify(title) : 'news-story';
  const { trackShare } = useNewsAnalytics({
    slug: articleSlug,
    title,
    category,
    authorName: safeAuthorName,
  });

  const selectedSidebarSlugs = [
    sidebarStory1 || ARTICLES_DATA[1].slug,
    sidebarStory2 || ARTICLES_DATA[2].slug,
    sidebarStory3 || ARTICLES_DATA[3].slug,
    sidebarStory4 || ARTICLES_DATA[4].slug,
    sidebarStory5 || ARTICLES_DATA[15].slug,
  ];

  const sidebarStories = selectedSidebarSlugs.map((slug) => resolveStory(slug));

  const resolvedParagraphs = Array.isArray(paragraphs) && paragraphs.length > 0
    ? paragraphs.map((p) => (typeof p === 'string' ? p : p.text)).filter(Boolean)
    : [bodyContent1, bodyContent2, bodyContent3].filter(Boolean) as string[];

  const resolvedInlineImages = Array.isArray(inlineImages) && inlineImages.length > 0
    ? inlineImages.filter((img) => Boolean(img?.imageUrl))
    : inlineParagraphImage
    ? [{ imageUrl: inlineParagraphImage, caption: inlineImageCaption }]
    : [];

  return (
    <div className="bg-white text-neutral-900 font-serif max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Main Article Column */}
        <article className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded bg-neutral-100 border border-neutral-200 text-neutral-900 text-xs font-bold uppercase tracking-wider">
              {category || 'News'}
            </span>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-snug tracking-tight">
              {title}
            </h1>
          </div>

          {/* Author, Dates, Read Time */}
          <div className="border-y border-neutral-200 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {isAuthorPublished ? (
                <Link href={`/author/${authorSlug}`} className="group flex items-center gap-3">
                  {authorAvatar ? (
                    <img
                      src={authorAvatar}
                      alt={authorName}
                      className="w-11 h-11 rounded-full object-cover border border-neutral-200 group-hover:ring-2 group-hover:ring-neutral-950 transition-all"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-700 group-hover:bg-neutral-200 transition-colors">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <div className="font-bold text-sm text-neutral-950 group-hover:underline">{authorName || 'Staff Reporter'}</div>
                  </div>
                </Link>
              ) : (
                <>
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
                  </div>
                </>
              )}
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="text-xs text-neutral-600 space-y-0.5">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Published: <strong>{formatPublishTime(publishedAt || 'Recently')}</strong></span>
                  </div>
                  {updatedAt && (
                    <div className="text-neutral-500 text-[11px]">
                      Updated: {formatPublishTime(updatedAt)}
                    </div>
                  )}
                </div>

                <div className="h-6 w-px bg-neutral-200 hidden sm:block" />

                {(() => {
                  const dynamicReadTime = calculateReadTime(resolvedParagraphs);
                  return (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-neutral-100 text-neutral-700">
                      {dynamicReadTime}
                    </span>
                  );
                })()}

                <ShareButton title={title || 'News Story'} imageUrl={imageUrl} onShare={trackShare} />
              </div>
            </div>

            {/* Main Featured Image */}
            <figure className="space-y-2">
              <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                <img
                  src={imageUrl || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80'}
                  alt={title || 'News Image'}
                  className="w-full h-full object-cover"
                />
              </div>
              {imageCaption && (
                <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1">
                  {imageCaption}
                </figcaption>
              )}
            </figure>

            {/* Story Paragraphs & Inlines */}
            <div className="prose max-w-none text-neutral-800 space-y-5 text-base sm:text-lg leading-relaxed pt-2">
              {resolvedParagraphs.map((paraText, pIdx) => {
                const matchedInlines = resolvedInlineImages.filter((img, idx) =>
                  img.paragraphIndex !== undefined ? img.paragraphIndex === pIdx : idx === pIdx
                );

                return (
                  <React.Fragment key={pIdx}>
                    <p className="text-neutral-900 font-medium leading-relaxed">{paraText}</p>
                    
                    <DynamicAdSlot
                      slot="in_article"
                      matchParagraphIndex={pIdx + 1}
                      className="my-6"
                    />

                    {matchedInlines.map((img, imgIdx) => (
                      <figure key={`inline-${pIdx}-${imgIdx}`} className="my-6 space-y-2">
                        <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                          <img
                            src={img.imageUrl}
                            alt={img.caption || 'Story Inline Image'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {img.caption && (
                          <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </React.Fragment>
                );
              })}

              {resolvedInlineImages.slice(resolvedParagraphs.length).map((img, extraIdx) => (
                <figure key={`extra-img-${extraIdx}`} className="my-6 space-y-2">
                  <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                    <img
                      src={img.imageUrl}
                      alt={img.caption || 'Story Inline Image'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {img.caption && (
                    <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>

            <div className="border-t border-neutral-200 pt-6 mt-8 flex items-center justify-end">
              <ShareButton title={title || 'News Story'} />
            </div>
          </article>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h3 className="text-base font-extrabold text-neutral-950 uppercase tracking-wide">
                  Top Stories Right Now
                </h3>
              </div>

              <div className="space-y-4 divide-y divide-neutral-200">
                {sidebarStories.map((story, sIdx) => {
                  if (!story) return null;
                  const section = (story.category || 'news').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-') || 'news';
                  return (
                    <Link
                      key={sIdx}
                      href={`/${section}/${story.slug}`}
                      className="group block pt-4 first:pt-0 space-y-2"
                    >
                      <div className="flex gap-3.5 items-start">
                        <div className="w-24 h-16 shrink-0 overflow-hidden bg-neutral-200 border border-neutral-200">
                          <img
                            src={story.imageUrl}
                            alt={story.title}
                            className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block">
                            {story.category}
                          </span>
                          <h4 className="text-xs font-bold text-neutral-950 group-hover:underline line-clamp-2 leading-snug">
                            {story.title}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 pt-1 font-medium">
                            <Clock className="w-2.5 h-2.5" />
                            <span>{formatPublishTime(story.publishedAt)}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <DynamicAdSlot slot="sidebar" />
          </aside>
        </div>
      </div>
    );
  };

export const BlogPageLayoutBlock = {
  fields: {
    category: { type: 'text' as const, label: 'Category Tag (e.g. World, Tech)', contentEditable: true },
    title: { type: 'text' as const, label: 'Story Headline / Title', contentEditable: true },
    authorName: { type: 'text' as const, label: 'Author Name', contentEditable: true },
    authorAvatar: {
      type: 'custom' as const,
      label: 'Author Avatar Photo (Upload from Device)',
      render: ({ value, onChange }: { value: any; onChange: (v: string) => void }) => (
        <PuckImageUploadField value={value as string} onChange={onChange} label="Author Avatar Photo" />
      ),
    },
    imageUrl: {
      type: 'custom' as const,
      label: 'Main Feature Image (Upload from Device)',
      render: ({ value, onChange }: { value: any; onChange: (v: string) => void }) => (
        <PuckImageUploadField value={value as string} onChange={onChange} label="Main Feature Image" />
      ),
    },
    imageCaption: { type: 'text' as const, label: 'Image Caption', contentEditable: true },
    paragraphs: {
      type: 'array' as const,
      label: 'Story Paragraphs (Add / Delete Paragraphs)',
      getItemSummary: (item: { text?: string }, index?: number) =>
        item?.text ? `Paragraph ${Number(index || 0) + 1}: ${item.text.slice(0, 40)}...` : `Paragraph ${Number(index || 0) + 1}`,
      defaultItemProps: {
        text: 'Write detailed story analysis, contextual background, or expert quotes here...',
      },
      arrayFields: {
        text: {
          type: 'textarea' as const,
          label: 'Paragraph Content',
          contentEditable: true,
        },
      },
    },
    inlineImages: {
      type: 'array' as const,
      label: 'Inline Images inside Story (Add / Delete Images)',
      getItemSummary: (item: { caption?: string; imageUrl?: string }, index?: number) =>
        item?.caption ? `Image ${Number(index || 0) + 1}: ${item.caption.slice(0, 30)}...` : `Image ${Number(index || 0) + 1}`,
      defaultItemProps: {
        imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
        caption: 'Add photo caption and attribution credits here...',
      },
      arrayFields: {
        imageUrl: {
          type: 'custom' as const,
          label: 'Inline Image (Upload from Device)',
          render: ({ value, onChange }: { value: any; onChange: (v: string) => void }) => (
            <PuckImageUploadField value={value as string} onChange={onChange} label="Inline Image File" />
          ),
        },
        caption: {
          type: 'text' as const,
          label: 'Image Caption',
          contentEditable: true,
        },
      },
    },
    sidebarStory1: { type: 'select' as const, label: 'Sidebar Published Blog 1', options: publishedBlogOptions },
    sidebarStory2: { type: 'select' as const, label: 'Sidebar Published Blog 2', options: publishedBlogOptions },
    sidebarStory3: { type: 'select' as const, label: 'Sidebar Published Blog 3', options: publishedBlogOptions },
    sidebarStory4: { type: 'select' as const, label: 'Sidebar Published Blog 4', options: publishedBlogOptions },
    sidebarStory5: { type: 'select' as const, label: 'Sidebar Published Blog 5', options: publishedBlogOptions },
  },
  defaultProps: {
    category: 'General',
    title: 'New Story Headline',
    authorName: 'Author Full Name',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    publishedAt: 'Just now',
    updatedAt: 'Just now',
    readTime: '3 min read',
    imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
    imageCaption: 'Add image caption or credit here...',
    paragraphs: [
      { text: 'Start writing your story introduction, key context, and background details here...' },
      { text: 'Add additional paragraphs, analysis, expert statements, and investigation findings.' },
    ],
    inlineImages: [
      {
        imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
        caption: 'Add inline image caption and credits here...',
      },
    ],
    sidebarStory1: ARTICLES_DATA[0]?.slug,
    sidebarStory2: ARTICLES_DATA[1]?.slug,
    sidebarStory3: ARTICLES_DATA[2]?.slug,
    sidebarStory4: ARTICLES_DATA[3]?.slug,
    sidebarStory5: ARTICLES_DATA[4]?.slug,
  },
  render: (props: BlogPageLayoutProps) => <BlogPageLayoutComponent {...props} />,
};
