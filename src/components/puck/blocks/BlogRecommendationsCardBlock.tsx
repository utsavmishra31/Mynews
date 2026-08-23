'use client';

import React from 'react';
import RelatedNewsGrid from '@/components/blog/RelatedNewsGrid';
import { parseRelativeOrIsoTimestamp } from '@/lib/dateUtils';
import { ARTICLES_DATA, Article } from '@/lib/articlesData';
import { publishedBlogOptions, resolveStory } from '../fields/PuckFields';

export interface BlogRecommendationsCardProps {
  heading?: string;
  subheading?: string;
  mode?: 'off' | 'automatic';
  story1?: string;
  story2?: string;
  story3?: string;
  story4?: string;
  story5?: string;
  story6?: string;
  story7?: string;
  story8?: string;
  story9?: string;
  story10?: string;
}

export const BlogRecommendationsCardBlock = {
  fields: {
    heading: { type: 'text' as const, label: 'Section Heading' },
    subheading: { type: 'textarea' as const, label: 'Section Subheading' },
    mode: {
      type: 'custom' as const,
      label: 'Recommendations Mode',
      render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => {
        const currentVal = value || 'automatic';
        return (
          <div className="space-y-1.5 pt-1">
            <div className="text-xs font-semibold text-neutral-700">Recommendations Mode</div>
            <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
              <button
                type="button"
                onClick={() => onChange('off')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                  currentVal === 'off'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                }`}
              >
                Off
              </button>
              <button
                type="button"
                onClick={() => onChange('automatic')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                  currentVal === 'automatic'
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                }`}
              >
                Automatic
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 italic pt-0.5">
              {currentVal === 'automatic'
                ? '• Automatic: Latest published stories shown first'
                : '• Off: Select stories manually from dropdowns below'}
            </p>
          </div>
        );
      },
    },
    story1: { type: 'select' as const, label: 'Published Blog 1', options: publishedBlogOptions },
    story2: { type: 'select' as const, label: 'Published Blog 2', options: publishedBlogOptions },
    story3: { type: 'select' as const, label: 'Published Blog 3', options: publishedBlogOptions },
    story4: { type: 'select' as const, label: 'Published Blog 4', options: publishedBlogOptions },
    story5: { type: 'select' as const, label: 'Published Blog 5', options: publishedBlogOptions },
    story6: { type: 'select' as const, label: 'Published Blog 6', options: publishedBlogOptions },
    story7: { type: 'select' as const, label: 'Published Blog 7', options: publishedBlogOptions },
    story8: { type: 'select' as const, label: 'Published Blog 8', options: publishedBlogOptions },
    story9: { type: 'select' as const, label: 'Published Blog 9', options: publishedBlogOptions },
    story10: { type: 'select' as const, label: 'Published Blog 10', options: publishedBlogOptions },
  },
  resolveFields: (data: any) => {
    const isOff = data.props?.mode === 'off';
    const baseFields: any = {
      heading: { type: 'text', label: 'Section Heading' },
      subheading: { type: 'textarea', label: 'Section Subheading' },
      mode: {
        type: 'custom',
        label: 'Recommendations Mode',
        render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => {
          const currentVal = value || 'automatic';
          return (
            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-semibold text-neutral-700">Recommendations Mode</div>
              <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                <button
                  type="button"
                  onClick={() => onChange('off')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                    currentVal === 'off'
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                  }`}
                >
                  Off
                </button>
                <button
                  type="button"
                  onClick={() => onChange('automatic')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                    currentVal === 'automatic'
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                  }`}
                >
                  Automatic
                </button>
              </div>
              <p className="text-[11px] text-neutral-500 italic pt-0.5">
                {currentVal === 'automatic'
                  ? '• Automatic: Latest published stories shown first (dropdowns hidden)'
                  : '• Off: Select stories manually from dropdowns below'}
              </p>
            </div>
          );
        },
      },
    };

    if (isOff) {
      baseFields.story1 = { type: 'select', label: 'Published Blog 1', options: publishedBlogOptions };
      baseFields.story2 = { type: 'select', label: 'Published Blog 2', options: publishedBlogOptions };
      baseFields.story3 = { type: 'select', label: 'Published Blog 3', options: publishedBlogOptions };
      baseFields.story4 = { type: 'select', label: 'Published Blog 4', options: publishedBlogOptions };
      baseFields.story5 = { type: 'select', label: 'Published Blog 5', options: publishedBlogOptions };
      baseFields.story6 = { type: 'select', label: 'Published Blog 6', options: publishedBlogOptions };
      baseFields.story7 = { type: 'select', label: 'Published Blog 7', options: publishedBlogOptions };
      baseFields.story8 = { type: 'select', label: 'Published Blog 8', options: publishedBlogOptions };
      baseFields.story9 = { type: 'select', label: 'Published Blog 9', options: publishedBlogOptions };
      baseFields.story10 = { type: 'select', label: 'Published Blog 10', options: publishedBlogOptions };
    }

    return baseFields;
  },
  defaultProps: {
    heading: 'More From MyNews',
    subheading: 'Explore in-depth analysis, world events, and special investigations',
    mode: 'automatic',
    story1: ARTICLES_DATA[1].slug,
    story2: ARTICLES_DATA[2].slug,
    story3: ARTICLES_DATA[3].slug,
    story4: ARTICLES_DATA[4].slug,
    story5: ARTICLES_DATA[5].slug,
    story6: ARTICLES_DATA[6].slug,
    story7: ARTICLES_DATA[7].slug,
    story8: ARTICLES_DATA[8].slug,
    story9: ARTICLES_DATA[9].slug,
    story10: ARTICLES_DATA[10].slug,
  },
  render: ({
    heading,
    subheading,
    mode = 'automatic',
    story1,
    story2,
    story3,
    story4,
    story5,
    story6,
    story7,
    story8,
    story9,
    story10,
  }: BlogRecommendationsCardProps) => {
    let articles: Article[] = [];

    if (mode === 'automatic') {
      articles = [...ARTICLES_DATA].sort((a, b) => {
        const timeA = parseRelativeOrIsoTimestamp(a.publishedAt);
        const timeB = parseRelativeOrIsoTimestamp(b.publishedAt);
        return timeB - timeA;
      });
    } else {
      const selectedSlugs = [
        story1, story2, story3, story4, story5,
        story6, story7, story8, story9, story10
      ].filter(Boolean) as string[];

      articles = selectedSlugs.length > 0
        ? selectedSlugs.map((s, idx) => resolveStory(s, idx))
        : ARTICLES_DATA.slice(1, 11);
    }

    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-12 border-t-2 border-neutral-900 space-y-8 font-serif text-neutral-900">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
            {heading || 'More From MyNews'}
          </h2>
          {subheading && (
            <p className="text-sm text-neutral-500 mt-1">{subheading}</p>
          )}
        </div>

        <RelatedNewsGrid articles={articles} initialCount={10} batchSize={5} />
      </section>
    );
  },
};
