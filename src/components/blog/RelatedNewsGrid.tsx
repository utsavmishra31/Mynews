'use client';

import React, { useState } from 'react';
import { Article, getArticleHref } from '@/lib/articlesData';
import { Clock, Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatPublishTime } from '@/lib/dateUtils';

interface RelatedNewsGridProps {
  articles: Article[];
  initialCount?: number;
  batchSize?: number;
}

export default function RelatedNewsGrid({
  articles,
  initialCount = 10,
  batchSize = 5,
}: RelatedNewsGridProps) {
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  const handleLoadMore = () => {
    setLoading(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + batchSize);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="space-y-8">
      {/* Horizontal News Cards: 1 in a row */}
      <div className="space-y-4 max-w-4xl">
        {visibleArticles.map((item, idx) => (
          <Link
            key={idx}
            href={getArticleHref(item)}
            className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 bg-white border border-neutral-200/80 rounded-xl p-4 hover:border-neutral-400 hover:shadow-xs transition-all"
          >
            {/* Left Thumbnail */}
            <div className="w-full sm:w-56 aspect-16/10 shrink-0 overflow-hidden bg-neutral-100 border border-neutral-200">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
              />
            </div>

            {/* Middle Content */}
            <div className="flex-1 min-w-0 space-y-1.5">
              <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wider block">
                {item.category}
              </span>

              <h4 className="text-base sm:text-lg font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-2">
                {item.title}
              </h4>

              <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed line-clamp-2">
                {item.description}
              </p>

              <div className="flex items-center gap-4 text-xs text-neutral-500 font-medium pt-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {formatPublishTime(item.publishedAt)}
                </span>
                <span>•</span>
                <span>{item.readTime}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Load More Button */}
      {hasMore && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handleLoadMore}
            disabled={loading}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-bold tracking-wide transition-all shadow-xs active:scale-[0.99] disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading more stories...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Load more news</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
