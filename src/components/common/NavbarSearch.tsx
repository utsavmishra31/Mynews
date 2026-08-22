'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight, Calendar, User, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { ARTICLES_DATA, getArticleHref, Article } from '@/lib/articlesData';

interface NavbarSearchProps {
  iconOnly?: boolean;
}

export default function NavbarSearch({ iconOnly = true }: NavbarSearchProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [allArticles, setAllArticles] = useState<Article[]>(ARTICLES_DATA);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load latest live published articles from API
  useEffect(() => {
    async function loadArticles() {
      try {
        const res = await fetch('/api/articles?status=published');
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'success' && Array.isArray(data.articles)) {
            const published = data.articles.filter((a: Article) => a.status !== 'draft');
            setAllArticles(published.length > 0 ? published : ARTICLES_DATA.filter((a) => a.status !== 'draft'));
          }
        }
      } catch {
        // Fallback to ARTICLES_DATA seed (excluding drafts)
        setAllArticles(ARTICLES_DATA.filter((a) => a.status !== 'draft'));
      }
    }
    loadArticles();
  }, []);

  // Auto focus input on modal open & handle Escape key
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  // Filter articles by Title, Author Name, Category, or Keywords (case-insensitive)
  const trimmed = query.trim().toLowerCase();
  const searchResults = trimmed
    ? allArticles.filter((article) =>
        article.title.toLowerCase().includes(trimmed) ||
        (article.authorName && article.authorName.toLowerCase().includes(trimmed)) ||
        (article.authorRole && article.authorRole.toLowerCase().includes(trimmed)) ||
        (article.category && article.category.toLowerCase().includes(trimmed)) ||
        (article.subtitle && article.subtitle.toLowerCase().includes(trimmed)) ||
        (article.description && article.description.toLowerCase().includes(trimmed))
      )
    : [];

  const handleClose = () => {
    setIsOpen(false);
    setQuery('');
  };

  return (
    <>
      {/* Navbar Search Trigger Icon Button (Bigger & Bolder) */}
      {iconOnly ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center p-2 rounded-xl text-neutral-900 hover:text-black hover:bg-neutral-200/90 transition-all cursor-pointer group"
          aria-label="Search news stories by title or author"
          title="Search stories"
        >
          <Search className="w-5 h-5 text-neutral-900 group-hover:scale-110 transition-transform" strokeWidth={2.75} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 transition-colors text-xs font-bold cursor-pointer shadow-2xs font-sans"
          aria-label="Search news stories by title or author"
        >
          <Search className="w-5 h-5 text-neutral-800 shrink-0" strokeWidth={2.5} />
          <span className="hidden md:inline">Search stories...</span>
        </button>
      )}

      {/* Live Search Modal Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-neutral-950/60 backdrop-blur-xs font-sans"
          onClick={handleClose}
        >
          <div
            className="w-full max-w-2xl bg-white border border-neutral-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Header */}
            <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center gap-3 bg-neutral-50/70">
              <Search className="w-5 h-5 text-neutral-400 shrink-0 ml-1" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles by title, author name, or keyword..."
                className="w-full bg-transparent text-sm sm:text-base font-semibold text-neutral-950 placeholder:text-neutral-400 focus:outline-hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="px-2.5 py-1 text-xs font-bold text-neutral-500 hover:text-neutral-900 bg-neutral-200/60 hover:bg-neutral-200 rounded-lg cursor-pointer transition-colors"
              >
                ESC
              </button>
            </div>

            {/* Search Results List */}
            <div className="overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-neutral-100">
              {trimmed ? (
                searchResults.length > 0 ? (
                  <>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 pb-1">
                      Found {searchResults.length} {searchResults.length === 1 ? 'Article' : 'Articles'}
                    </div>
                    {searchResults.map((article) => (
                      <Link
                        key={article.id || article.slug}
                        href={getArticleHref(article)}
                        onClick={handleClose}
                        className="pt-3 pb-2 first:pt-0 flex items-start gap-4 p-2.5 hover:bg-neutral-50 rounded-2xl cursor-pointer transition-colors group block"
                      >
                        {article.imageUrl && (
                          <img
                            src={article.imageUrl}
                            alt={article.title}
                            className="w-20 h-16 sm:w-24 sm:h-18 object-cover rounded-xl shrink-0 bg-neutral-200 border border-neutral-200"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded">
                              {article.category || 'News'}
                            </span>
                            {article.readTime && (
                              <span className="text-[10px] text-neutral-400 font-medium">
                                {article.readTime}
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-xs sm:text-sm text-neutral-950 font-serif line-clamp-2 mt-1 group-hover:text-red-700 transition-colors">
                            {article.title}
                          </h4>
                          <div className="flex items-center gap-3 text-[11px] text-neutral-500 mt-1.5">
                            {article.authorName && (
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3 text-neutral-400" />
                                <span>{article.authorName}</span>
                              </span>
                            )}
                            {article.publishedAt && (
                              <span className="flex items-center gap-1 hidden sm:flex">
                                <Calendar className="w-3 h-3 text-neutral-400" />
                                <span>{article.publishedAt}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all shrink-0 self-center" />
                      </Link>
                    ))}
                  </>
                ) : (
                  <div className="py-12 text-center space-y-2">
                    <BookOpen className="w-8 h-8 text-neutral-300 mx-auto" />
                    <p className="text-sm font-bold text-neutral-800">
                      No articles found matching &quot;{query}&quot;
                    </p>
                    <p className="text-xs text-neutral-500">
                      Try searching with another keyword or headline topic.
                    </p>
                  </div>
                )
              ) : (
                <div className="py-6 text-center text-xs text-neutral-400">
                  Type any story title, keyword, or category above to instantly find articles...
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
