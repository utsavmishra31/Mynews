'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Sparkles, BookOpen } from 'lucide-react';
import { formatPublishTime } from '@/lib/dateUtils';
import { ARTICLES_DATA } from '@/lib/articlesData';
import { publishedBlogOptions, resolveStory, getCardLink } from '../fields/PuckFields';

export interface HomeBlockProps {
  sectionHeading?: string;
  card1: string;
  card2: string;
  card3: string;
  card4: string;
  card5: string;
}

// BLOCK 1 (Hero + 4 Supporting Side Stories)
export const Block1 = {
  fields: {
    sectionHeading: { type: 'text' as const, label: 'Section Heading' },
    card1: { type: 'select' as const, label: 'Published Blog (Hero Lead)', options: publishedBlogOptions },
    card2: { type: 'select' as const, label: 'Published Blog (Top Right 1)', options: publishedBlogOptions },
    card3: { type: 'select' as const, label: 'Published Blog (Top Right 2)', options: publishedBlogOptions },
    card4: { type: 'select' as const, label: 'Published Blog (Bottom Right 1)', options: publishedBlogOptions },
    card5: { type: 'select' as const, label: 'Published Blog (Bottom Right 2)', options: publishedBlogOptions },
  },
  defaultProps: {
    sectionHeading: 'Top Stories',
    card1: ARTICLES_DATA[0].slug,
    card2: ARTICLES_DATA[1].slug,
    card3: ARTICLES_DATA[2].slug,
    card4: ARTICLES_DATA[3].slug,
    card5: ARTICLES_DATA[4].slug,
  },
  render: ({ sectionHeading, card1, card2, card3, card4, card5 }: HomeBlockProps) => {
    const c1 = resolveStory(card1, 0);
    const c2 = resolveStory(card2, 1);
    const c3 = resolveStory(card3, 2);
    const c4 = resolveStory(card4, 3);
    const c5 = resolveStory(card5, 4);

    return (
      <section className="my-8 max-w-7xl mx-auto px-4 sm:px-6">
        {sectionHeading && (
          <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
            <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Hero Lead Card */}
          <Link
            href={getCardLink(c1)}
            className="lg:col-span-7 bg-white group cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="relative overflow-hidden aspect-16/9 bg-neutral-100 border border-neutral-200">
                <img
                  src={c1.imageUrl}
                  alt={c1.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-neutral-950 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                  {c1.category || 'Lead Story'}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-tight group-hover:underline">
                  {c1.title}
                </h3>
                <p className="text-neutral-600 text-sm sm:text-base leading-relaxed line-clamp-3">
                  {c1.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 pt-3 border-t border-neutral-100 mt-4">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatPublishTime(c1.publishedAt)}</span>
              <span>•</span>
              <span className="text-neutral-900 font-bold">{c1.category}</span>
            </div>
          </Link>

          {/* 4 Supporting Cards in 2x2 Grid */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[c2, c3, c4, c5].map((card, idx) => (
              <Link
                key={idx}
                href={getCardLink(card)}
                className="group cursor-pointer flex flex-col justify-between space-y-2 border-b sm:border-b-0 pb-4 sm:pb-0 border-neutral-100"
              >
                <div>
                  <div className="relative overflow-hidden aspect-16/10 bg-neutral-100 border border-neutral-200 mb-2.5">
                    <img
                      src={card.imageUrl}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block mb-1">
                    {card.category}
                  </span>
                  <h4 className="text-sm font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-3">
                    {card.title}
                  </h4>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatPublishTime(card.publishedAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  },
};

// BLOCK 2 (2 Featured + 3 Row Cards)
export const Block2 = {
  fields: {
    sectionHeading: { type: 'text' as const, label: 'Section Heading' },
    card1: { type: 'select' as const, label: 'Published Blog (Top Left 1)', options: publishedBlogOptions },
    card2: { type: 'select' as const, label: 'Published Blog (Top Right 2)', options: publishedBlogOptions },
    card3: { type: 'select' as const, label: 'Published Blog (Bottom Row 1)', options: publishedBlogOptions },
    card4: { type: 'select' as const, label: 'Published Blog (Bottom Row 2)', options: publishedBlogOptions },
    card5: { type: 'select' as const, label: 'Published Blog (Bottom Row 3)', options: publishedBlogOptions },
  },
  defaultProps: {
    sectionHeading: 'In Depth & Analysis',
    card1: ARTICLES_DATA[5].slug,
    card2: ARTICLES_DATA[6].slug,
    card3: ARTICLES_DATA[7].slug,
    card4: ARTICLES_DATA[8].slug,
    card5: ARTICLES_DATA[9].slug,
  },
  render: ({ sectionHeading, card1, card2, card3, card4, card5 }: HomeBlockProps) => {
    const c1 = resolveStory(card1, 5);
    const c2 = resolveStory(card2, 6);
    const c3 = resolveStory(card3, 7);
    const c4 = resolveStory(card4, 8);
    const c5 = resolveStory(card5, 9);

    return (
      <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
        {sectionHeading && (
          <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
            <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
          </div>
        )}

        {/* Row 1: 2 Big Highlight Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-neutral-200">
          {[c1, c2].map((card, i) => (
            <Link
              key={i}
              href={getCardLink(card)}
              className="group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative overflow-hidden aspect-16/9 bg-neutral-100 border border-neutral-200 mb-4">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <span className="absolute bottom-3 left-3 bg-white/95 text-neutral-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow-xs">
                    {card.category}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-950 leading-tight group-hover:underline mb-2">
                  {card.title}
                </h3>
                <p className="text-neutral-600 text-sm leading-relaxed line-clamp-2 mb-3">
                  {card.description}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatPublishTime(card.publishedAt)}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Row 2: 3 Supporting Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[c3, c4, c5].map((card, idx) => (
            <Link
              key={idx}
              href={getCardLink(card)}
              className="group cursor-pointer flex flex-col justify-between space-y-2"
            >
              <div>
                <div className="relative overflow-hidden aspect-16/10 bg-neutral-100 border border-neutral-200 mb-3">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block mb-1">
                  {card.category}
                </span>
                <h4 className="text-base font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-2">
                  {card.title}
                </h4>
                <p className="text-neutral-600 text-xs mt-1 leading-relaxed line-clamp-2">
                  {card.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-2">
                <Clock className="w-3 h-3" />
                <span>{formatPublishTime(card.publishedAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  },
};

// BLOCK 3 (5-Column Editorial Row Grid)
export const Block3 = {
  fields: {
    sectionHeading: { type: 'text' as const, label: 'Section Heading' },
    card1: { type: 'select' as const, label: 'Published Blog (Column 1)', options: publishedBlogOptions },
    card2: { type: 'select' as const, label: 'Published Blog (Column 2)', options: publishedBlogOptions },
    card3: { type: 'select' as const, label: 'Published Blog (Column 3)', options: publishedBlogOptions },
    card4: { type: 'select' as const, label: 'Published Blog (Column 4)', options: publishedBlogOptions },
    card5: { type: 'select' as const, label: 'Published Blog (Column 5)', options: publishedBlogOptions },
  },
  defaultProps: {
    sectionHeading: 'World & Business Pulse',
    card1: ARTICLES_DATA[10].slug,
    card2: ARTICLES_DATA[11].slug,
    card3: ARTICLES_DATA[12].slug,
    card4: ARTICLES_DATA[13].slug,
    card5: ARTICLES_DATA[14].slug,
  },
  render: ({ sectionHeading, card1, card2, card3, card4, card5 }: HomeBlockProps) => {
    const cards = [
      resolveStory(card1, 10),
      resolveStory(card2, 11),
      resolveStory(card3, 12),
      resolveStory(card4, 13),
      resolveStory(card5, 14),
    ];

    return (
      <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
        {sectionHeading && (
          <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
            <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 divide-y sm:divide-y-0 divide-neutral-100">
          {cards.map((card, idx) => (
            <Link
              key={idx}
              href={getCardLink(card)}
              className="group cursor-pointer flex flex-col justify-between pt-4 sm:pt-0"
            >
              <div>
                <div className="relative overflow-hidden aspect-4/3 bg-neutral-100 border border-neutral-200 mb-3">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wider block mb-1">
                  {card.category}
                </span>
                <h4 className="text-sm font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-3 mb-1">
                  {card.title}
                </h4>
                <p className="text-neutral-500 text-xs leading-relaxed line-clamp-2">
                  {card.description}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-3 mt-auto">
                <Clock className="w-3 h-3" />
                <span>{formatPublishTime(card.publishedAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  },
};

// BLOCK 4 (1 Major Showcase + 4 Horizontal List Stories)
export const Block4 = {
  fields: {
    sectionHeading: { type: 'text' as const, label: 'Section Heading' },
    card1: { type: 'select' as const, label: 'Published Blog (Left Showcase)', options: publishedBlogOptions },
    card2: { type: 'select' as const, label: 'Published Blog (List Story 1)', options: publishedBlogOptions },
    card3: { type: 'select' as const, label: 'Published Blog (List Story 2)', options: publishedBlogOptions },
    card4: { type: 'select' as const, label: 'Published Blog (List Story 3)', options: publishedBlogOptions },
    card5: { type: 'select' as const, label: 'Published Blog (List Story 4)', options: publishedBlogOptions },
  },
  defaultProps: {
    sectionHeading: 'Special Reports & Features',
    card1: ARTICLES_DATA[15].slug,
    card2: ARTICLES_DATA[16].slug,
    card3: ARTICLES_DATA[17].slug,
    card4: ARTICLES_DATA[18].slug,
    card5: ARTICLES_DATA[19].slug,
  },
  render: ({ sectionHeading, card1, card2, card3, card4, card5 }: HomeBlockProps) => {
    const c1 = resolveStory(card1, 15);
    const listCards = [
      resolveStory(card2, 16),
      resolveStory(card3, 17),
      resolveStory(card4, 18),
      resolveStory(card5, 19),
    ];

    return (
      <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
        {sectionHeading && (
          <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
            <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Big Showcase Card */}
          <Link
            href={getCardLink(c1)}
            className="lg:col-span-5 bg-neutral-950 text-white rounded-xl p-6 sm:p-7 flex flex-col justify-between group cursor-pointer shadow-xs"
          >
            <div className="space-y-4">
              <span className="inline-block bg-white text-neutral-950 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded">
                {c1.category || 'Spotlight'}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white group-hover:text-neutral-200">
                {c1.title}
              </h3>
              <div className="relative overflow-hidden aspect-16/9 bg-neutral-900 border border-neutral-800 my-4">
                <img
                  src={c1.imageUrl}
                  alt={c1.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                />
              </div>
              <p className="text-neutral-400 text-sm leading-relaxed">{c1.description}</p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 pt-4 border-t border-neutral-800 mt-4">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatPublishTime(c1.publishedAt)}</span>
            </div>
          </Link>

          {/* Right 4 Horizontal Stacked List Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between divide-y divide-neutral-200">
            {listCards.map((card, idx) => (
              <Link
                key={idx}
                href={getCardLink(card)}
                className="py-4 first:pt-0 last:pb-0 group cursor-pointer flex gap-4 sm:gap-6 items-center"
              >
                <div className="w-28 sm:w-40 shrink-0 aspect-16/10 overflow-hidden bg-neutral-100 border border-neutral-200">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block">
                    {card.category}
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-2">
                    {card.title}
                  </h4>
                  <p className="text-neutral-600 text-xs line-clamp-1 hidden sm:block">
                    {card.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>{formatPublishTime(card.publishedAt)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  },
};

// BLOCK 5 (Must Read Highlights)
export const Block5 = {
  fields: {
    sectionHeading: { type: 'text' as const, label: 'Section Heading' },
    card1: { type: 'select' as const, label: 'Published Blog (Feature 1)', options: publishedBlogOptions },
    card2: { type: 'select' as const, label: 'Published Blog (Feature 2)', options: publishedBlogOptions },
    card3: { type: 'select' as const, label: 'Published Blog (Feature 3)', options: publishedBlogOptions },
    card4: { type: 'select' as const, label: 'Published Blog (Feature 4)', options: publishedBlogOptions },
    card5: { type: 'select' as const, label: 'Published Blog (Feature 5)', options: publishedBlogOptions },
  },
  defaultProps: {
    sectionHeading: 'Must Watch',
    card1: ARTICLES_DATA[1].slug,
    card2: ARTICLES_DATA[2].slug,
    card3: ARTICLES_DATA[0].slug,
    card4: ARTICLES_DATA[9].slug,
    card5: ARTICLES_DATA[7].slug,
  },
  render: ({ sectionHeading, card1, card2, card3, card4, card5 }: HomeBlockProps) => {
    const cards = [
      resolveStory(card1, 1),
      resolveStory(card2, 2),
      resolveStory(card3, 0),
      resolveStory(card4, 9),
      resolveStory(card5, 7),
    ];

    return (
      <section className="my-12 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-neutral-950 text-white rounded-2xl p-6 sm:p-8">
          {sectionHeading && (
            <div className="flex items-center gap-3 border-b border-neutral-800 pb-3 mb-6">
              <Sparkles className="w-4 h-4 text-white" />
              <h2 className="text-lg sm:text-xl font-black tracking-tight uppercase text-white">{sectionHeading}</h2>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {cards.map((card, idx) => (
              <Link
                key={idx}
                href={getCardLink(card)}
                className="group cursor-pointer flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="relative overflow-hidden aspect-16/10 bg-neutral-900 border border-neutral-800 mb-3 rounded-lg">
                    <img
                      src={card.imageUrl}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                    />
                  </div>

                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    {card.category}
                  </span>
                  <h4 className="text-sm font-bold text-white leading-snug group-hover:text-neutral-300 line-clamp-3">
                    {card.title}
                  </h4>
                </div>

                <div className="flex items-center justify-between text-[11px] text-neutral-400 font-medium pt-1">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    <span>{formatPublishTime(card.publishedAt)}</span>
                  </div>
                  {card.readTime && (
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-neutral-400" />
                      <span>{card.readTime}</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  },
};
