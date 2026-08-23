'use client';

import React from 'react';
import Link from 'next/link';
import { Globe, Clock } from 'lucide-react';
import { formatPublishTime } from '@/lib/dateUtils';
import { ARTICLES_DATA, Article } from '@/lib/articlesData';
import { PuckCategoryDropdownField, publishedBlogOptions, resolveStory, getCardLink } from '../fields/PuckFields';

export interface SectionPageLayoutProps {
  categoryName?: string;
  mode?: 'automatic' | 'off';
  sectionTitle?: string;
  sectionDescription?: string;
  featuredStory1?: string;
  featuredStory2?: string;
  story3?: string;
  story4?: string;
  story5?: string;
  story6?: string;
}

export const SectionPageLayoutBlock = {
  fields: {
    categoryName: {
      type: 'custom' as const,
      label: 'Category Name',
      render: ({ value, onChange }: { value: any; onChange: (v: string) => void }) => (
        <PuckCategoryDropdownField value={value as string} onChange={onChange} label="Category Name" />
      ),
    },
    mode: {
      type: 'custom' as const,
      label: 'Story Population Mode',
      render: ({ value, onChange }: { value: any; onChange: (v: string) => void }) => {
        const currentVal = value || 'automatic';
        return (
          <div className="space-y-1.5 pt-1 font-sans">
            <div className="text-xs font-semibold text-neutral-700">Story Population Mode</div>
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
                ? '• Automatic: Latest stories for this category populated automatically'
                : '• Off: Manually choose stories for each card from this category'}
            </p>
          </div>
        );
      },
    },
    featuredStory1: { type: 'select' as const, label: 'Card 1: Lead Feature', options: publishedBlogOptions },
    featuredStory2: { type: 'select' as const, label: 'Card 2: Secondary Feature', options: publishedBlogOptions },
    story3: { type: 'select' as const, label: 'Card 3 Story', options: publishedBlogOptions },
    story4: { type: 'select' as const, label: 'Card 4 Story', options: publishedBlogOptions },
    story5: { type: 'select' as const, label: 'Card 5 Story', options: publishedBlogOptions },
    story6: { type: 'select' as const, label: 'Card 6 Story', options: publishedBlogOptions },
  },
  resolveFields: (data: any) => {
    const isOff = data.props?.mode === 'off';
    const selectedCat = (data.props?.categoryName || 'World').toLowerCase().trim();

    const categoryStories = ARTICLES_DATA.filter((a) =>
      a.category.toLowerCase().includes(selectedCat) ||
      selectedCat.includes(a.category.toLowerCase())
    );

    const categoryStoryOptions = categoryStories.length > 0
      ? categoryStories.map((a) => ({
          label: a.title.slice(0, 50) + (a.title.length > 50 ? '...' : ''),
          value: a.slug,
        }))
      : publishedBlogOptions;

    const baseFields: any = {
      categoryName: {
        type: 'custom',
        label: 'Category Name',
        render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => (
          <PuckCategoryDropdownField value={value as string} onChange={onChange} label="Category Name" />
        ),
      },
      mode: {
        type: 'custom',
        label: 'Story Population Mode',
        render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => {
          const currentVal = value || 'automatic';
          return (
            <div className="space-y-1.5 pt-1 font-sans">
              <div className="text-xs font-semibold text-neutral-700">Story Population Mode</div>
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
                  ? '• Automatic: Latest stories for this category populated automatically'
                  : '• Off: Manually choose stories for each card from this category'}
              </p>
            </div>
          );
        },
      },
    };

    if (isOff) {
      return {
        ...baseFields,
        featuredStory1: {
          type: 'select',
          label: `Card 1: Lead Feature (${data.props?.categoryName || 'World'})`,
          options: categoryStoryOptions,
        },
        featuredStory2: {
          type: 'select',
          label: `Card 2: Secondary Feature (${data.props?.categoryName || 'World'})`,
          options: categoryStoryOptions,
        },
        story3: {
          type: 'select',
          label: `Card 3 Story (${data.props?.categoryName || 'World'})`,
          options: categoryStoryOptions,
        },
        story4: {
          type: 'select',
          label: `Card 4 Story (${data.props?.categoryName || 'World'})`,
          options: categoryStoryOptions,
        },
        story5: {
          type: 'select',
          label: `Card 5 Story (${data.props?.categoryName || 'World'})`,
          options: categoryStoryOptions,
        },
        story6: {
          type: 'select',
          label: `Card 6 Story (${data.props?.categoryName || 'World'})`,
          options: categoryStoryOptions,
        },
      };
    }

    return baseFields;
  },
  defaultProps: {
    categoryName: 'World',
    mode: 'automatic',
    sectionTitle: 'World Desk',
    sectionDescription: 'Continuous breaking global diplomacy, economic summits, and international conflict reporting.',
    featuredStory1: ARTICLES_DATA[0].slug,
    featuredStory2: ARTICLES_DATA[1].slug,
    story3: ARTICLES_DATA[2].slug,
    story4: ARTICLES_DATA[3].slug,
    story5: ARTICLES_DATA[4].slug,
    story6: ARTICLES_DATA[5].slug,
  },
  render: ({
    categoryName = 'World',
    mode = 'automatic',
    sectionTitle,
    sectionDescription,
    featuredStory1,
    featuredStory2,
    story3,
    story4,
    story5,
    story6,
  }: SectionPageLayoutProps) => {
    const cat = categoryName || 'World';
    const displayTitle = sectionTitle || `${cat} Desk`;
    const displayDesc = sectionDescription || `Continuous verified reporting, investigations, and field dispatches from the ${cat} Desk.`;

    const matchingStories = ARTICLES_DATA
      .filter((a) =>
        a.category.toLowerCase().includes(cat.toLowerCase()) ||
        cat.toLowerCase().includes(a.category.toLowerCase())
      )
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const pool = matchingStories.length > 0 ? matchingStories : ARTICLES_DATA;

    let s1: Article;
    let s2: Article;
    let restStories: Article[];

    if (mode === 'automatic') {
      s1 = pool[0] || ARTICLES_DATA[0];
      s2 = pool[1] || ARTICLES_DATA[1];
      restStories = [
        pool[2] || ARTICLES_DATA[2],
        pool[3] || ARTICLES_DATA[3],
        pool[4] || ARTICLES_DATA[4],
        pool[5] || ARTICLES_DATA[5],
      ];
    } else {
      s1 = resolveStory(featuredStory1, 0);
      s2 = resolveStory(featuredStory2, 1);
      restStories = [
        resolveStory(story3, 2),
        resolveStory(story4, 3),
        resolveStory(story5, 4),
        resolveStory(story6, 5),
      ];
    }

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-serif text-neutral-900 space-y-10">
        {/* Section Header */}
        <div className="border-b-2 border-neutral-950 pb-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500 font-sans">
            <Globe className="w-4 h-4" /> Section Coverage
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-neutral-950">{displayTitle}</h1>
          <p className="text-neutral-600 text-base max-w-2xl">{displayDesc}</p>
        </div>

        {/* Top 2 Featured Split Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-neutral-200 pb-10">
          {[s1, s2].map((story, i) => (
            <Link key={i} href={getCardLink(story)} className="group flex flex-col justify-between space-y-3">
              <div>
                <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 mb-3">
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-neutral-950 text-white text-[10px] font-bold uppercase px-2 py-0.5">
                    {story.category}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-neutral-950 group-hover:underline leading-tight">
                  {story.title}
                </h2>
                <p className="text-neutral-600 text-sm mt-2 line-clamp-2">{story.description}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium pt-2">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatPublishTime(story.publishedAt)}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* 4 Column Stories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {restStories.map((story, idx) => (
            <Link key={idx} href={getCardLink(story)} className="group flex flex-col justify-between space-y-2">
              <div>
                <div className="aspect-16/10 overflow-hidden bg-neutral-100 border border-neutral-200 mb-2.5">
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block mb-1">
                  {story.category}
                </span>
                <h3 className="text-sm font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-2">
                  {story.title}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 pt-1 font-medium">
                <Clock className="w-3 h-3" />
                <span>{formatPublishTime(story.publishedAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  },
};
