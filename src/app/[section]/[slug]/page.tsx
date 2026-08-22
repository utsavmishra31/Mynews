import React from 'react';
import { dbAdapter } from '@/lib/db/adapter';
import { getArticleBySlug, Article, buildPuckDataFromArticle } from '@/lib/articlesData';
import PuckRenderer from '@/components/puck/PuckRenderer';
import type { Data } from '@measured/puck';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface SectionArticlePageProps {
  params: Promise<{
    section: string;
    slug: string;
  }>;
}

export default async function SectionArticlePage({ params }: SectionArticlePageProps) {
  const { section, slug } = await params;

  // 1. Fetch latest published top stories to dynamically feed the sidebar
  const dynamicTopStories = await dbAdapter.getArticles({ status: 'published', limit: 6, excludeSlug: slug });

  // 2. Fetch article data from DB adapter or static seed fallback
  const dbArticle = await dbAdapter.getArticleBySlug(slug);
  const targetArticle = dbArticle || getArticleBySlug(slug);

  // If story doesn't exist or is an unpublished draft, return 404
  if (!targetArticle || targetArticle.status === 'draft') {
    notFound();
  }

  // 3. Check if a custom edited version was published via Puck editor in DB/storage
  const puckPublishedPage = await dbAdapter.getPuckPage(slug);
  if (puckPublishedPage && puckPublishedPage.data && Array.isArray((puckPublishedPage.data as any).content)) {
    const publishedPuckData = puckPublishedPage.data as Data;
    return (
      <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
        <main className="flex-1 w-full">
          <PuckRenderer data={publishedPuckData} />
        </main>
      </div>
    );
  }

  // Build standard Puck data from article with dynamic top stories passed in
  const defaultPuckData = buildPuckDataFromArticle(
    targetArticle as Article,
    dynamicTopStories as Article[]
  ) as unknown as Data;

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
      <main className="flex-1 w-full">
        <PuckRenderer data={defaultPuckData} />
      </main>
    </div>
  );
}
