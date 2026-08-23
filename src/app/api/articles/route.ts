import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { ArticleRecord } from '@/lib/db/types';
import { slugify, buildPuckDataFromArticle } from '@/lib/articlesData';
import { calculateReadTime } from '@/lib/dateUtils';
import {
  saveArticleSnapshot,
  saveHomeSnapshot,
  saveCategorySnapshot,
  savePuckPageSnapshot,
} from '@/lib/aws/s3Snapshot';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const search = searchParams.get('search') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined;
    const isTopStory = searchParams.get('isTopStory') !== null 
      ? searchParams.get('isTopStory') === 'true'
      : undefined;
    const excludeSlug = searchParams.get('excludeSlug') || undefined;

    const articles = await dbAdapter.getArticles({
      category,
      status,
      search,
      limit,
      isTopStory,
      excludeSlug,
    });

    return NextResponse.json({
      status: 'success',
      count: articles.length,
      articles,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error in GET /api/articles:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      subtitle,
      paragraphs,
      content,
      imageUrl,
      imageCaption,
      inlineImages,
      category,
      authorName,
      authorRole,
      authorAvatar,
      publishedAt,
      status = 'published',
      isTopStory = false,
      sidebarStory1,
      sidebarStory2,
      sidebarStory3,
      sidebarStory4,
      sidebarStory5,
    } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json(
        { status: 'error', message: 'Headline / Title is required' },
        { status: 400 }
      );
    }

    // Auto-generate or sanitize slug
    let slug = body.slug ? slugify(body.slug) : slugify(title);
    if (!slug) {
      slug = `story-${Date.now()}`;
    }

    // Normalize paragraphs
    const normalizedParagraphs = Array.isArray(paragraphs) && paragraphs.length > 0
      ? paragraphs.map((p: any) => (typeof p === 'string' ? { text: p } : { text: p?.text || '' })).filter((p: any) => Boolean(p.text))
      : Array.isArray(content) && content.length > 0
      ? content.map((text: string) => ({ text })).filter((p: any) => Boolean(p.text))
      : [{ text: subtitle || 'News story content.' }];

    const paragraphTexts = normalizedParagraphs.map((p: any) => p.text);

    // Calculate dynamic read time
    const dynamicReadTime = calculateReadTime(paragraphTexts);

    const nowIso = new Date().toISOString();

    const articleRecord: ArticleRecord = {
      slug,
      title: title.trim(),
      subtitle: subtitle?.trim() || '',
      description: subtitle?.trim() || paragraphTexts[0] || '',
      content: paragraphTexts,
      paragraphs: normalizedParagraphs,
      imageUrl: imageUrl?.trim() || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
      imageCaption: imageCaption?.trim() || `Featured visual coverage for ${title.trim()}`,
      inlineImages: Array.isArray(inlineImages) ? inlineImages : [],
      category: category?.trim() || 'General',
      authorName: authorName?.trim() || 'Staff Reporter',
      authorRole: authorRole?.trim() || 'News Desk',
      authorAvatar: authorAvatar?.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      publishedAt: publishedAt || nowIso,
      updatedAt: nowIso,
      readTime: dynamicReadTime,
      status: status === 'draft' ? 'draft' : 'published',
      isTopStory: Boolean(isTopStory),
      sidebarStory1,
      sidebarStory2,
      sidebarStory3,
      sidebarStory4,
      sidebarStory5,
    };

    // Save article in database/in-memory store
    const savedArticle = await dbAdapter.saveArticle(articleRecord);

    // Fetch top stories to dynamically feed default Puck data template
    const topStories = await dbAdapter.getArticles({ limit: 6, excludeSlug: slug });
    const standardPuckData = buildPuckDataFromArticle(savedArticle as any, topStories as any);

    // Automatically sync Puck Page representation so both direct URL and Puck editor work out of the box
    const savedPuckPage = await dbAdapter.savePuckPage(slug, title.trim(), standardPuckData);

    // Option B AWS S3 JSON Snapshot Synchronization (Non-blocking & Graceful)
    try {
      await Promise.allSettled([
        saveArticleSnapshot(savedArticle),
        saveHomeSnapshot([savedArticle, ...topStories]),
        saveCategorySnapshot(savedArticle.category, [savedArticle]),
        savePuckPageSnapshot(slug, savedPuckPage),
      ]);
    } catch (snapshotErr) {
      console.warn('[Snapshot Sync] Non-blocking warning:', snapshotErr);
    }

    return NextResponse.json({
      status: 'success',
      message: 'Article published successfully',
      slug,
      url: `/blog/${slug}`,
      article: savedArticle,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error in POST /api/articles:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error saving article' },
      { status: 500 }
    );
  }
}
