'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { Puck, type Data } from '@measured/puck';
import '@measured/puck/dist/index.css';
import { config } from '@/puck.config';
import { INITIAL_PUCK_HOME_DATA, INITIAL_PUCK_BLOG_ARTICLE_DATA, buildAuthorPageData, buildSignInPageData } from '@/lib/db/seedData';
import { ARTICLES_DATA, buildPuckDataFromArticle, slugify } from '@/lib/articlesData';
import { AuthorItem, ArticleRecord } from '@/lib/db/types';
import { 
  Check, 
  ExternalLink,
  RefreshCw,
  Eye,
  ArrowLeft,
  FileText
} from 'lucide-react';
import Link from 'next/link';

interface LayoutEditorViewProps {
  initialPath?: string;
  onExit?: () => void;
}

export default function LayoutEditorView({ initialPath = 'home', onExit }: LayoutEditorViewProps) {
  const [data, setData] = useState<Data>(
    (initialPath === 'home' ? INITIAL_PUCK_HOME_DATA : INITIAL_PUCK_BLOG_ARTICLE_DATA) as unknown as Data
  );
  const [selectedPath, setSelectedPath] = useState<string>(initialPath);
  const [loading, setLoading] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Dynamic CMS Settings Authors, Categories & Published Articles
  const [publishedSectionPages, setPublishedSectionPages] = useState<Array<{ slug: string; name: string }>>([]);
  const [publishedAuthorPages, setPublishedAuthorPages] = useState<Array<{ slug: string; name: string; role: string }>>([]);
  const [cmsCategories, setCmsCategories] = useState<string[]>([
    'World',
    'India',
    'USA',
    'Science & Tech',
    'Business',
    'Politics',
    'Climate',
  ]);
  const [cmsAuthors, setCmsAuthors] = useState<AuthorItem[]>([
    {
      id: 'author-1',
      name: 'Sarah Jenkins',
      role: 'Chief International & Climate Correspondent',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'author-2',
      name: 'Elena Rostova',
      role: 'Aerospace & Cyber Security Reporter',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'author-3',
      name: 'Marcus Vance',
      role: 'Global Markets & Macroeconomics Lead',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    },
  ]);
  const [liveArticles, setLiveArticles] = useState<ArticleRecord[]>(ARTICLES_DATA as unknown as ArticleRecord[]);

  // Load CMS Authors, Categories, Published Sections & Articles
  useEffect(() => {
    async function loadMeta() {
      try {
        const [settingsRes, articlesRes, sectionsRes, authorsRes] = await Promise.all([
          fetch('/api/settings'),
          fetch('/api/articles?status=published'),
          fetch('/api/puck?list=published-sections'),
          fetch('/api/puck?list=published-authors'),
        ]);
        const settingsJson = await settingsRes.json();
        if (settingsJson.status === 'success' && settingsJson.settings) {
          if (Array.isArray(settingsJson.settings.categories) && settingsJson.settings.categories.length > 0) {
            setCmsCategories(settingsJson.settings.categories);
          }
          if (Array.isArray(settingsJson.settings.authors) && settingsJson.settings.authors.length > 0) {
            setCmsAuthors(settingsJson.settings.authors);
          }
        }
        const articlesJson = await articlesRes.json();
        if (articlesJson.status === 'success' && Array.isArray(articlesJson.articles)) {
          setLiveArticles(articlesJson.articles);
        }
        const sectionsJson = await sectionsRes.json();
        if (sectionsJson.status === 'success' && Array.isArray(sectionsJson.sections)) {
          const list = sectionsJson.sections
            .filter((s: string) => s.toLowerCase() !== 'home')
            .map((s: string) => ({
              slug: `section-${slugify(s)}`,
              name: s,
            }));
          setPublishedSectionPages(list);
        }
        const authorsJson = await authorsRes.json();
        if (authorsJson.status === 'success' && Array.isArray(authorsJson.authors)) {
          setPublishedAuthorPages(authorsJson.authors);
        }
      } catch (err) {
        console.warn('Failed to load settings/articles/sections/authors for editor:', err);
      }
    }
    loadMeta();
  }, [saveStatus]);

  // Load Pagebuilder on path change
  useEffect(() => {
    async function loadLayout() {
      setLoading(true);
      try {
        const res = await fetch(`/api/puck?path=${encodeURIComponent(selectedPath)}`);
        const json = await res.json();
        if (json.status === 'success' && json.data) {
          setData(json.data as Data);
        } else {
          if (selectedPath === 'home') {
            setData(INITIAL_PUCK_HOME_DATA as unknown as Data);
          } else if (selectedPath === 'signin') {
            setData(buildSignInPageData() as unknown as Data);
          } else if (selectedPath === 'author-create' || selectedPath.startsWith('author-')) {
            const rawAuthorSlug = selectedPath.replace(/^author-/, '');
            const foundAuthor = cmsAuthors.find(
              (a) => slugify(a.name) === rawAuthorSlug || a.id === rawAuthorSlug
            );
            setData(
              buildAuthorPageData(
                foundAuthor
                  ? {
                      name: foundAuthor.name,
                      role: foundAuthor.role,
                      avatar: foundAuthor.avatar,
                    }
                  : undefined
              ) as unknown as Data
            );
          } else {
            const article = liveArticles.find(
              (a) => a.slug === selectedPath || selectedPath.includes(a.slug)
            );
            if (article) {
              setData(buildPuckDataFromArticle(article as any) as unknown as Data);
            } else {
              setData(INITIAL_PUCK_BLOG_ARTICLE_DATA as unknown as Data);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load puck data', err);
        if (selectedPath === 'home') {
          setData(INITIAL_PUCK_HOME_DATA as unknown as Data);
        } else if (selectedPath === 'signin') {
          setData(buildSignInPageData() as unknown as Data);
        } else if (selectedPath === 'author-create' || selectedPath.startsWith('author-')) {
          setData(buildAuthorPageData() as unknown as Data);
        } else {
          setData(INITIAL_PUCK_BLOG_ARTICLE_DATA as unknown as Data);
        }
      } finally {
        setLoading(false);
      }
    }
    loadLayout();
  }, [selectedPath]);

  const handlePublish = async (newData: Data) => {
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/puck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: selectedPath,
          title: `Page - ${selectedPath}`,
          data: newData,
        }),
      });
      const result = await res.json();
      if (result.status === 'success') {
        setSaveStatus('saved');
        if (result.slug) {
          setPublishedSlug(result.slug);
        }
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
      }
    } catch (e) {
      console.error('Error saving layout:', e);
      setSaveStatus('error');
    }
  };

  const currentSlug = publishedSlug || selectedPath;
  const cleanSlug = currentSlug.replace(/^blog-/, '');
  
  // Compute dynamic preview link and button title
  const isSectionPage = selectedPath === 'section-create' || selectedPath.startsWith('section-');
  const isAuthorPage = selectedPath === 'author-create' || selectedPath.startsWith('author-');
  const isBlogPage =
    selectedPath === 'blog-article' ||
    (!['home', 'contact', 'signin', 'author-create', 'section-create'].includes(selectedPath) &&
      !selectedPath.startsWith('author-') &&
      !selectedPath.startsWith('section-'));

  const previewLink = isSectionPage
    ? `/${cleanSlug.replace(/^section-/, '') || 'world'}`
    : isAuthorPage
    ? `/author/${cleanSlug.replace(/^author-/, '') || 'sarah-jenkins'}`
    : currentSlug === 'home'
    ? '/'
    : currentSlug === 'contact'
    ? '/contact'
    : currentSlug === 'signin'
    ? '/signin'
    : `/news/${cleanSlug}`;

  const previewLabel = isSectionPage
    ? 'View Live Section'
    : isAuthorPage
    ? 'View Live Profile'
    : isBlogPage
    ? 'View Live Blog'
    : 'View Live Page';

  return (
    <div className="fixed inset-0 z-50 flex flex-col h-screen w-screen bg-white text-neutral-900 font-serif">
      {/* Full Page Top Header with Exit Button */}
      <header className="bg-white border-b border-neutral-200 px-6 py-3 flex items-center justify-between gap-4 shrink-0 shadow-xs">
        <div className="flex items-center gap-4">
          {onExit ? (
            <button
              onClick={onExit}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-semibold tracking-wide transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Exit to Dashboard</span>
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-semibold tracking-wide transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Exit to Dashboard</span>
            </Link>
          )}

          <div className="h-4 w-px bg-neutral-200 hidden sm:block" />

          {/* Main Website Pages Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Pages:</span>
            <select
              value={
                ['home', 'contact', 'signin', 'blog-article', 'author-create', 'section-create'].includes(selectedPath)
                  ? selectedPath
                  : isSectionPage
                  ? 'section-create'
                  : isAuthorPage
                  ? 'author-create'
                  : isBlogPage
                  ? 'blog-article'
                  : ''
              }
              onChange={(e) => {
                const newPath = e.target.value;
                if (!newPath) return;
                startTransition(() => {
                  setSelectedPath(newPath);
                });
              }}
              className="bg-neutral-50 border border-neutral-300 text-neutral-900 font-semibold px-3 py-1.5 rounded-lg text-xs outline-none cursor-pointer max-w-[200px] sm:max-w-xs truncate shadow-2xs"
            >
              <option value="" disabled>
                Select Page...
              </option>
              <optgroup label="Main Site Pages">
                <option value="home">Home Page</option>
                <option value="blog-article">Create Blog</option>
                <option value="author-create">Create Author Profile</option>
                <option value="section-create">Create Section Page</option>
                <option value="contact">Contact Us Page</option>
                <option value="signin">Sign In (SSO) Page</option>
              </optgroup>
            </select>
          </div>

          <div className="h-4 w-px bg-neutral-200 hidden md:block" />

          {/* Contextual Dropdown 1: Show Published Blogs when in Create Blog mode */}
          {isBlogPage && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Published Blogs:</span>
              <select
                value={
                  !['home', 'contact', 'author-create', 'section-create', 'blog-article'].includes(selectedPath) &&
                  !selectedPath.startsWith('author-') &&
                  !selectedPath.startsWith('section-')
                    ? selectedPath
                    : ''
                }
                onChange={(e) => {
                  const newPath = e.target.value;
                  if (!newPath) return;
                  startTransition(() => {
                    setSelectedPath(newPath);
                  });
                }}
                className="bg-neutral-50 border border-neutral-300 text-neutral-900 font-semibold px-3 py-1.5 rounded-lg text-xs outline-none cursor-pointer max-w-[220px] sm:max-w-sm truncate shadow-2xs"
              >
                <option value="" disabled>
                  Select Published Blog...
                </option>
                {liveArticles.map((article) => (
                  <option key={article.slug} value={article.slug}>
                    [{article.category}] {article.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Contextual Dropdown 2: Show Authors when in Create Author Profile mode */}
          {isAuthorPage && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Published Authors:</span>
              <select
                value={selectedPath.startsWith('author-') && selectedPath !== 'author-create' ? selectedPath : ''}
                onChange={(e) => {
                  const newPath = e.target.value;
                  if (!newPath) return;
                  startTransition(() => {
                    setSelectedPath(newPath);
                  });
                }}
                className="bg-neutral-50 border border-neutral-300 text-neutral-900 font-semibold px-3 py-1.5 rounded-lg text-xs outline-none cursor-pointer max-w-[220px] sm:max-w-sm truncate shadow-2xs"
              >
                <option value="" disabled>
                  {publishedAuthorPages.length > 0 ? 'Select Author Profile...' : 'No Published Authors Yet'}
                </option>
                {publishedAuthorPages.map((author) => (
                  <option key={author.slug} value={author.slug}>
                    {author.name}{author.role ? ` (${author.role.split('&')[0].trim()})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Contextual Dropdown 3: Show Published Sections when in Create Section Page mode */}
          {isSectionPage && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Published Sections:</span>
              <select
                value={selectedPath.startsWith('section-') && selectedPath !== 'section-create' ? selectedPath : ''}
                onChange={(e) => {
                  const newPath = e.target.value;
                  if (!newPath) return;
                  startTransition(() => {
                    setSelectedPath(newPath);
                  });
                }}
                className="bg-neutral-50 border border-neutral-300 text-neutral-900 font-semibold px-3 py-1.5 rounded-lg text-xs outline-none cursor-pointer max-w-[220px] sm:max-w-sm truncate shadow-2xs"
              >
                <option value="" disabled>
                  {publishedSectionPages.length > 0 ? 'Select Published Section...' : 'No Published Sections Yet'}
                </option>
                {publishedSectionPages.map((sec) => (
                  <option key={sec.slug} value={sec.slug}>
                    {sec.name} Desk
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 bg-neutral-100 border border-neutral-300 px-3 py-1.5 rounded-lg animate-fade-in">
              <Check className="w-3.5 h-3.5" /> Published Successfully
            </span>
          )}

          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1.5 text-xs text-neutral-600 bg-neutral-100 border border-neutral-200 px-3 py-1.5 rounded-lg">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Publishing...
            </span>
          )}

          <Link
            href={previewLink}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-800 hover:text-black px-3.5 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-neutral-600" />
            <span>{previewLabel}</span>
            <ExternalLink className="w-3 h-3 text-neutral-400" />
          </Link>
        </div>
      </header>

      {/* Puck Editor Full Page Workspace */}
      <div className="flex-1 relative overflow-hidden bg-neutral-50">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-neutral-500">
            <RefreshCw className="w-6 h-6 animate-spin text-neutral-800" />
            <p className="text-sm">Loading Story in Puck Publisher...</p>
          </div>
        ) : (
          <div className="h-full w-full puck-wrapper bg-white">
            <Puck
              config={config}
              data={data}
              onPublish={handlePublish}
            />
          </div>
        )}
      </div>
    </div>
  );
}
