'use client';

import React from 'react';
import { 
  Eye, 
  FileText, 
  PlusCircle, 
} from 'lucide-react';
import Link from 'next/link';
import { ARTICLES_DATA, getArticleHref } from '@/lib/articlesData';
import { useCmsAuth } from '@/components/auth/CmsAuthGuard';

interface DashboardViewProps {
  onOpenLayout: (initialPath?: string) => void;
  onNavigateToStories?: () => void;
  onNavigateToCreateStory?: (slug?: string) => void;
  isDbActive: boolean;
}

export default function DashboardView({
  onOpenLayout,
  onNavigateToStories,
  onNavigateToCreateStory,
}: DashboardViewProps) {
  const { user } = useCmsAuth();
  const canCreate = (user?.role || 'admin') !== 'editor';

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-8 bg-neutral-50 min-h-screen text-neutral-900 font-serif">
      {/* Header Banner */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-800 text-[10px] font-bold uppercase tracking-wider font-sans">
              Editorial Control Center
            </span>
            <h1 className="text-3xl font-extrabold text-neutral-950">
              Newsroom Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 font-sans">
            {canCreate && onNavigateToCreateStory && (
              <button
                onClick={() => onNavigateToCreateStory()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" /> Write News Story
              </button>
            )}

            {onNavigateToStories && (
              <button
                onClick={onNavigateToStories}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-900 text-xs font-semibold transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-neutral-600" /> All Stories
              </button>
            )}

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-semibold transition-colors"
            >
              <Eye className="w-4 h-4 text-neutral-700" /> Live Site
            </Link>
          </div>
        </div>
      </div>

      {/* Individual News Blog Stories */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-neutral-950">Recent Editorial Stories</h2>
            <p className="text-neutral-500 text-xs font-sans mt-0.5">
              Edit stories in the dedicated CMS or open them in the visual builder
            </p>
          </div>
          {onNavigateToStories && (
            <button
              onClick={onNavigateToStories}
              className="text-xs font-bold text-neutral-900 hover:underline font-sans cursor-pointer"
            >
              View All Stories →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARTICLES_DATA.slice(0, 6).map((article, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors flex flex-col justify-between space-y-3 bg-neutral-50/50 font-sans"
            >
              <div className="flex gap-3 items-start">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-16 h-16 object-cover shrink-0 bg-neutral-200 border border-neutral-200"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600 block">
                    {article.category}
                  </span>
                  <h4 className="font-bold text-xs text-neutral-950 line-clamp-2 leading-snug font-serif">
                    {article.title}
                  </h4>
                  <span className="text-[11px] text-neutral-500 block mt-0.5">By {article.authorName}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-200/80">
                <Link
                  href={getArticleHref(article)}
                  target="_blank"
                  className="text-xs text-neutral-600 hover:text-neutral-950 font-semibold inline-flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" /> View Story
                </Link>

                <div className="flex items-center gap-2">
                  {onNavigateToCreateStory && (
                    <button
                      onClick={() => onNavigateToCreateStory(article.slug)}
                      className="px-2.5 py-1 rounded-md bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Edit CMS
                    </button>
                  )}

                  <button
                    onClick={() => onOpenLayout(article.slug)}
                    className="px-2.5 py-1 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Puck
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
