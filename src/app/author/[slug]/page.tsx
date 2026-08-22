import React from 'react';
import { dbAdapter } from '@/lib/db/adapter';
import { buildAuthorPageData } from '@/lib/db/seedData';
import { slugify, ARTICLES_DATA } from '@/lib/articlesData';
import PuckRenderer from '@/components/puck/PuckRenderer';
import type { Data } from '@measured/puck';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface AuthorPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function AuthorProfilePage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const cleanSlug = slug.toLowerCase().trim();

  // 1. Check if a custom Puck layout is published in DB
  const puckPublishedPage =
    (await dbAdapter.getPuckPage(`author-${cleanSlug}`)) ||
    (await dbAdapter.getPuckPage(cleanSlug));

  if (
    puckPublishedPage &&
    puckPublishedPage.data &&
    Array.isArray((puckPublishedPage.data as any).content)
  ) {
    return (
      <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
        <main className="flex-1 w-full">
          <PuckRenderer data={puckPublishedPage.data as Data} />
        </main>
      </div>
    );
  }

  // 2. Fetch author from CMS settings or article database
  const settings = await dbAdapter.getCmsSettings();
  const foundAuthor = settings?.authors?.find(
    (a) =>
      slugify(a.name) === cleanSlug ||
      a.id === cleanSlug ||
      a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug
  );

  // 3. Check articles for authored stories
  const authorArticles = (await dbAdapter.getArticles({ status: 'published' })).filter((a) =>
    a.authorName.toLowerCase().replace(/[^a-z0-9]+/g, '-').includes(cleanSlug) ||
    cleanSlug.includes(a.authorName.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
  );

  if (!foundAuthor && authorArticles.length === 0 && cleanSlug !== 'sarah-jenkins') {
    notFound();
  }

  const authorName = foundAuthor?.name || (authorArticles[0]?.authorName || 'Editorial Correspondent');
  const authorRole = foundAuthor?.role || (authorArticles[0]?.authorRole || 'Senior Staff Reporter');
  const authorAvatar = foundAuthor?.avatar || (authorArticles[0]?.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80');

  const defaultAuthorData = buildAuthorPageData({
    name: authorName,
    role: authorRole,
    avatar: authorAvatar,
    bio: `${authorName} has reported from international summits and investigative forums for MyNews, specializing in verified news reporting and deep-dive analysis.`,
    stories: authorArticles.map((a) => a.slug),
  }) as unknown as Data;

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
      <main className="flex-1 w-full">
        <PuckRenderer data={defaultAuthorData} />
      </main>
    </div>
  );
}
