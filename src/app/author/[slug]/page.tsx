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

  // Check if a custom Page layout is published in DB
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

  notFound();
}
