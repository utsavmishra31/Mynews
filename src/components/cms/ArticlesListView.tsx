'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Eye, 
  Edit3, 
  Trash2, 
  Layers, 
  Star, 
  Clock, 
  Filter, 
  Check, 
  FileText, 
  RefreshCw,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';
import { getArticleHref, Article } from '@/lib/articlesData';
import { ArticleRecord } from '@/lib/db/types';
import { formatPublishTime } from '@/lib/dateUtils';
import { useCmsAuth } from '@/components/auth/CmsAuthGuard';

interface ArticlesListViewProps {
  onCreateNew: () => void;
  onEditArticle: (slug: string) => void;
  onOpenPuckEditor?: (slug: string) => void;
}

const CATEGORY_TABS = [
  'All',
  'World',
  'Science',
  'Technology',
  'Business',
  'Environment',
  'Innovation',
  'Food Tech',
  'Deep Dive',
  'Security',
  'Transport',
  'Architecture',
  'Politics',
  'Markets',
];

export default function ArticlesListView({
  onCreateNew,
  onEditArticle,
  onOpenPuckEditor,
}: ArticlesListViewProps) {
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const canCreate = role !== 'editor';
  const canAccessLayout = role === 'admin' || role === 'editor';
  const [articles, setArticles] = useState<Article[]>([]);
  const [allMasterArticles, setAllMasterArticles] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Fetch full list of all articles for constant global newsroom metrics
  const fetchMasterStats = async () => {
    try {
      const res = await fetch('/api/articles?status=all');
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.articles)) {
        setAllMasterArticles(json.articles);
      }
    } catch (err) {
      console.error('Failed to load master stats', err);
    }
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      let url = `/api/articles?`;
      if (selectedCategory !== 'All') url += `category=${encodeURIComponent(selectedCategory)}&`;
      if (selectedStatus !== 'all') {
        if (selectedStatus === 'top') {
          url += `isTopStory=true&`;
        } else {
          url += `status=${encodeURIComponent(selectedStatus)}&`;
        }
      }
      if (searchQuery.trim()) url += `search=${encodeURIComponent(searchQuery.trim())}&`;

      const res = await fetch(url);
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.articles)) {
        setArticles(json.articles);
      }
    } catch (err) {
      console.error('Failed to load articles list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasterStats();
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory, selectedStatus]);

  // Handle Search on Submit / Enter
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchArticles();
  };

  // Delete article handler
  const handleDelete = async (slug: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    setIsDeleting(slug);
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setArticles((prev) => prev.filter((a) => a.slug !== slug));
        setAllMasterArticles((prev) => prev.filter((a) => a.slug !== slug));
      }
    } catch (e) {
      console.error('Failed to delete article:', e);
    } finally {
      setIsDeleting(null);
    }
  };

  // Fixed Global Newsroom Stats (Never shrink or reset on tab switch)
  const masterList = allMasterArticles.length > 0 ? allMasterArticles : articles;
  const totalCount = masterList.length;
  const publishedCount = masterList.filter((a) => a.status === 'published').length;
  const draftsCount = masterList.filter((a) => a.status === 'draft').length;
  const topStoriesCount = masterList.filter((a) => Boolean(a.isTopStory)).length;

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-8 bg-neutral-50 min-h-screen text-neutral-900 font-serif">
      {/* Header Banner (Clean & Monochromatic) */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
              All Stories
            </h1>
          </div>

          {canCreate && (
            <button
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Create New Story
            </button>
          )}
        </div>

        {/* Quick Stats Bar (Clean Monochromatic Cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 font-sans">
          <button
            onClick={() => setSelectedStatus('all')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === 'all'
                ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-900'
            }`}
          >
            <span className={`text-[11px] font-semibold uppercase tracking-wider block ${selectedStatus === 'all' ? 'text-neutral-300' : 'text-neutral-500'}`}>
              Total Stories
            </span>
            <span className="text-2xl font-bold mt-1 block">
              {totalCount}
            </span>
          </button>

          <button
            onClick={() => setSelectedStatus('published')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === 'published'
                ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-900'
            }`}
          >
            <span className={`text-[11px] font-semibold uppercase tracking-wider block ${selectedStatus === 'published' ? 'text-neutral-300' : 'text-neutral-500'}`}>
              Published Live
            </span>
            <span className="text-2xl font-bold mt-1 block">
              {publishedCount}
            </span>
          </button>

          <button
            onClick={() => setSelectedStatus('draft')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === 'draft'
                ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-900'
            }`}
          >
            <span className={`text-[11px] font-semibold uppercase tracking-wider block ${selectedStatus === 'draft' ? 'text-neutral-300' : 'text-neutral-500'}`}>
              Draft Stories
            </span>
            <span className="text-2xl font-bold mt-1 block">
              {draftsCount}
            </span>
          </button>

          <button
            onClick={() => setSelectedStatus('top')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              selectedStatus === 'top'
                ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-900'
            }`}
          >
            <span className={`text-[11px] font-semibold uppercase tracking-wider block ${selectedStatus === 'top' ? 'text-neutral-300' : 'text-neutral-500'}`}>
              Top Stories
            </span>
            <span className="text-2xl font-bold mt-1 block">
              {topStoriesCount}
            </span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5 shadow-xs font-sans">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search stories by headline, author, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-neutral-950 text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-xl shrink-0">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                selectedStatus === 'all' ? 'bg-white text-neutral-950 shadow-xs' : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedStatus('published')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                selectedStatus === 'published' ? 'bg-white text-neutral-950 shadow-xs' : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setSelectedStatus('draft')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedStatus === 'draft' ? 'bg-white text-neutral-950 shadow-xs font-black' : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              <span>Drafts</span>
              {draftsCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${selectedStatus === 'draft' ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-700'}`}>
                  {draftsCount}
                </span>
              )}
            </button>
          </div>

          {/* Refresh Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={fetchArticles}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-neutral-300 hover:bg-neutral-100 rounded-xl text-xs font-semibold text-neutral-700 transition-colors cursor-pointer"
              title="Refresh stories list"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-neutral-100">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 mr-2">
            Category:
          </span>
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedCategory(tab)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === tab
                  ? 'bg-neutral-950 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Stories Table / List */}
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-neutral-500 font-sans flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
            <span>Loading stories...</span>
          </div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center space-y-3 font-sans">
            <FileText className="w-8 h-8 text-neutral-300 mx-auto" />
            <h3 className="font-bold text-neutral-800 text-base">
              {selectedStatus === 'draft' ? 'No draft stories found' : 'No news stories found'}
            </h3>
            <p className="text-neutral-500 text-xs max-w-sm mx-auto">
              {selectedStatus === 'draft' 
                ? 'Save your upcoming stories as drafts from the editor to review and publish them later.'
                : 'Try adjusting your search criteria or create your first story now.'}
            </p>
            {canCreate && (
              <button
                onClick={onCreateNew}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Create Story
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-neutral-200">
            {articles.map((article) => (
              <div
                key={article.slug}
                className="p-5 sm:p-6 hover:bg-neutral-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                {/* Left Info: Thumbnail + Title + Meta */}
                <div className="flex gap-4 items-start flex-1 min-w-0">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-24 h-20 sm:w-28 sm:h-22 object-cover bg-neutral-200 shrink-0 border border-neutral-200 rounded-lg"
                  />

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 font-sans">
                        {article.category}
                      </span>
                      {article.isTopStory && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 border border-neutral-200 font-sans">
                          <Star className="w-3 h-3 text-neutral-700" /> Top Story
                        </span>
                      )}
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded font-sans ${
                          article.status === 'published'
                            ? 'bg-neutral-100 text-neutral-800 border border-neutral-200'
                            : 'bg-neutral-900 text-white'
                        }`}
                      >
                        {article.status === 'draft' ? 'DRAFT' : 'PUBLISHED'}
                      </span>
                    </div>

                    <h3 className="font-bold text-base sm:text-lg text-neutral-950 leading-snug line-clamp-2">
                      {article.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 font-sans pt-0.5">
                      <span className="font-medium text-neutral-700">By {article.authorName}</span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatPublishTime(article.publishedAt || article.updatedAt || 'Recently')}</span>
                      </div>
                      <span>•</span>
                      <span>{article.readTime || '4 min read'}</span>
                    </div>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center font-sans pt-2 md:pt-0">
                  {/* View Live (Only for published articles) */}
                  {article.status === 'published' ? (
                    <Link
                      href={getArticleHref(article)}
                      target="_blank"
                      className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      title="View Live Story Page"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">View</span>
                    </Link>
                  ) : (
                    <span
                      className="px-2.5 py-1.5 rounded-lg bg-neutral-100 text-neutral-700 border border-neutral-200 text-[11px] font-bold"
                      title="Unpublished Draft"
                    >
                      Draft
                    </span>
                  )}

                  {/* Edit in CMS / Publish */}
                  <button
                    onClick={() => onEditArticle(article.slug)}
                    className="px-3.5 py-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{article.status === 'draft' ? 'Edit & Publish' : 'Edit'}</span>
                  </button>

                  {/* Open in Puck (Manager & Admin only) */}
                  {canAccessLayout && onOpenPuckEditor && (
                    <button
                      onClick={() => onOpenPuckEditor(article.slug)}
                      className="p-2 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      title="Customize Visual Layout in Puck"
                    >
                      <Layers className="w-3.5 h-3.5 text-neutral-600" />
                      <span className="hidden sm:inline">Puck</span>
                    </button>
                  )}

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(article.slug, article.title)}
                    disabled={isDeleting === article.slug}
                    className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer disabled:opacity-30"
                    title="Delete Story"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
