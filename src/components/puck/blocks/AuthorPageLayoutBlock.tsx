'use client';

import React from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { formatPublishTime } from '@/lib/dateUtils';
import { ARTICLES_DATA, Article } from '@/lib/articlesData';
import {
  PuckAuthorDropdownField,
  getAuthorProfile,
  publishedBlogOptions,
  resolveStory,
  getCardLink,
} from '../fields/PuckFields';

export interface AuthorPageLayoutProps {
  authorName?: string;
  authorBio?: string;
  authorAvatar?: string;
  mode?: 'automatic' | 'off';
  featuredStory1?: string;
  featuredStory2?: string;
  featuredStory3?: string;
  featuredStory4?: string;
}

export const AuthorPageLayoutBlock = {
  fields: {
    authorName: {
      type: 'custom' as const,
      label: 'Select CMS Author',
      render: ({ value, onChange }: { value: any; onChange: (v: string) => void }) => (
        <PuckAuthorDropdownField value={value as string} onChange={onChange} label="Select CMS Author" />
      ),
    },
    mode: {
      type: 'custom' as const,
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
                ? '• Automatic: Latest stories by this author populated automatically'
                : '• Off: Manually choose stories for each card published by this author'}
            </p>
          </div>
        );
      },
    },
    featuredStory1: { type: 'select' as const, label: 'Story Card 1', options: publishedBlogOptions },
    featuredStory2: { type: 'select' as const, label: 'Story Card 2', options: publishedBlogOptions },
    featuredStory3: { type: 'select' as const, label: 'Story Card 3', options: publishedBlogOptions },
    featuredStory4: { type: 'select' as const, label: 'Story Card 4', options: publishedBlogOptions },
  },
  resolveFields: (data: any) => {
    const isOff = data.props?.mode === 'off';
    const selectedAuthor = (data.props?.authorName || '').toLowerCase().trim();

    const authorStories = ARTICLES_DATA.filter((a) =>
      a.authorName.toLowerCase().includes(selectedAuthor) ||
      (selectedAuthor && selectedAuthor.includes(a.authorName.toLowerCase()))
    );

    const authorStoryOptions = authorStories.length > 0
      ? authorStories.map((a) => ({
          label: a.title.slice(0, 50) + (a.title.length > 50 ? '...' : ''),
          value: a.slug,
        }))
      : publishedBlogOptions;

    const baseFields: any = {
      authorName: {
        type: 'custom',
        label: 'Select CMS Author',
        render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => (
          <PuckAuthorDropdownField value={value as string} onChange={onChange} label="Select CMS Author" />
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
                  ? '• Automatic: Latest stories by this author populated automatically'
                  : '• Off: Manually choose stories for each card published by this author'}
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
          label: `Story Card 1 (${data.props?.authorName || 'Author'})`,
          options: authorStoryOptions,
        },
        featuredStory2: {
          type: 'select',
          label: `Story Card 2 (${data.props?.authorName || 'Author'})`,
          options: authorStoryOptions,
        },
        featuredStory3: {
          type: 'select',
          label: `Story Card 3 (${data.props?.authorName || 'Author'})`,
          options: authorStoryOptions,
        },
        featuredStory4: {
          type: 'select',
          label: `Story Card 4 (${data.props?.authorName || 'Author'})`,
          options: authorStoryOptions,
        },
      };
    }

    return baseFields;
  },
  defaultProps: {
    authorName: 'New Author Name',
    mode: 'automatic',
    featuredStory1: ARTICLES_DATA[0].slug,
    featuredStory2: ARTICLES_DATA[1].slug,
    featuredStory3: ARTICLES_DATA[2].slug,
    featuredStory4: ARTICLES_DATA[3].slug,
  },
  render: ({
    authorName = 'New Author Name',
    authorBio,
    authorAvatar,
    mode = 'automatic',
    featuredStory1,
    featuredStory2,
    featuredStory3,
    featuredStory4,
  }: AuthorPageLayoutProps) => {
    const authorProfile = getAuthorProfile(authorName);
    const resolvedAvatar = authorAvatar || authorProfile.avatar;
    const resolvedBio = authorBio || authorProfile.bio;

    const authorStories = ARTICLES_DATA
      .filter((a) =>
        a.authorName.toLowerCase().includes(authorName.toLowerCase()) ||
        authorName.toLowerCase().includes(a.authorName.toLowerCase())
      )
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const pool = authorStories.length > 0 ? authorStories : ARTICLES_DATA;

    let stories: Article[];

    if (mode === 'automatic') {
      stories = [
        pool[0] || ARTICLES_DATA[0],
        pool[1] || ARTICLES_DATA[1],
        pool[2] || ARTICLES_DATA[2],
        pool[3] || ARTICLES_DATA[3],
      ];
    } else {
      stories = [
        resolveStory(featuredStory1, 0),
        resolveStory(featuredStory2, 1),
        resolveStory(featuredStory3, 2),
        resolveStory(featuredStory4, 3),
      ];
    }

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-serif text-neutral-900 space-y-12">
        {/* Author Profile Header */}
        <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-xs">
          <img
            src={resolvedAvatar}
            alt={authorName}
            className="w-32 h-32 rounded-full object-cover border-2 border-neutral-300 shadow-xs shrink-0"
          />
          <div className="space-y-3 text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 font-sans">
              Author
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-950">{authorName}</h1>
            <p className="text-neutral-600 text-sm sm:text-base leading-relaxed max-w-2xl">{resolvedBio}</p>
          </div>
        </div>

        {/* Stories Authored */}
        <div className="space-y-6">
          <div className="border-b-2 border-neutral-950 pb-3">
            <h2 className="text-2xl font-bold text-neutral-950">Published Investigations &amp; Stories</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stories.map((story, idx) => (
              <Link key={idx} href={getCardLink(story)} className="group flex flex-col justify-between space-y-2">
                <div>
                  <div className="aspect-16/10 overflow-hidden bg-neutral-100 border border-neutral-200 mb-2.5">
                    <img
                      src={story.imageUrl}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-900 uppercase block mb-1">
                    {story.category}
                  </span>
                  <h3 className="text-sm font-bold text-neutral-950 group-hover:underline line-clamp-2 leading-snug">
                    {story.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatPublishTime(story.publishedAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  },
};
