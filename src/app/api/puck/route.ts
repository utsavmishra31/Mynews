import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { 
  INITIAL_PUCK_HOME_DATA, 
  INITIAL_PUCK_BLOG_ARTICLE_DATA,
  buildSectionPageData,
  buildContactPageData,
  buildAuthorPageData,
  buildSignInPageData
} from '@/lib/db/seedData';
import { ARTICLES_DATA, buildPuckDataFromArticle, slugify } from '@/lib/articlesData';
import { calculateReadTime } from '@/lib/dateUtils';
import { savePuckPageSnapshot } from '@/lib/aws/s3Snapshot';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listParam = searchParams.get('list');

    // Return only section categories whose Section Page is published from Puck AND have published blogs
    if (listParam === 'published-sections') {
      const sectionPages = await dbAdapter.getPuckPages('section-');
      const publishedArticles = await dbAdapter.getArticles({ status: 'published' });
      const publishedCats = new Set(
        publishedArticles
          .map((a) => (a.category || '').toLowerCase().trim())
          .filter(Boolean)
      );

      const eligibleSections: string[] = ['Home'];
      
      for (const page of sectionPages) {
        const rawSlug = page.slug.replace(/^section-/, '');
        const sectionBlock = Array.isArray((page.data as any)?.content)
          ? (page.data as any).content.find((i: any) => i.type === 'SectionPageLayout')
          : undefined;

        const candidateName =
          sectionBlock?.props?.categoryName ||
          sectionBlock?.props?.sectionTitle?.replace(/\s*desk$/i, '').trim() ||
          page.title.replace(/\s*Desk\s*-\s*MyNews$/i, '').replace(/\s*-\s*MyNews$/i, '').trim() ||
          rawSlug.charAt(0).toUpperCase() + rawSlug.slice(1);

        const candidateLower = candidateName.toLowerCase().trim();
        const rawSlugLower = rawSlug.toLowerCase().trim();

        const hasPublishedBlog = Array.from(publishedCats).some(
          (cat) => cat.includes(candidateLower) || candidateLower.includes(cat) || cat.includes(rawSlugLower) || rawSlugLower.includes(cat)
        );

        if (hasPublishedBlog && !eligibleSections.includes(candidateName)) {
          eligibleSections.push(candidateName);
        }
      }

      return NextResponse.json({
        status: 'success',
        sections: eligibleSections,
      });
    }

    // Return only author profiles published from Puck editor (author- pages)
    if (listParam === 'published-authors') {
      const authorPages = await dbAdapter.getPuckPages('author-');

      const eligibleAuthors: Array<{ slug: string; name: string; role: string }> = [];

      for (const page of authorPages) {
        if (page.slug === 'author-create' || page.slug === 'author-profile') continue;

        const authorBlock = Array.isArray((page.data as any)?.content)
          ? (page.data as any).content.find((i: any) => i.type === 'AuthorPageLayout')
          : undefined;

        const name =
          authorBlock?.props?.authorName ||
          page.title.replace(/\s*-\s*Author Profile$/i, '').replace(/\s*-\s*MyNews$/i, '').trim() ||
          page.slug.replace(/^author-/, '').replace(/-/g, ' ');

        const role = authorBlock?.props?.authorRole || '';

        if (name && !eligibleAuthors.find((a) => a.slug === page.slug)) {
          eligibleAuthors.push({ slug: page.slug, name, role });
        }
      }

      return NextResponse.json({
        status: 'success',
        authors: eligibleAuthors,
      });
    }

    const path = searchParams.get('path') || 'home';
    const slug = path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '-');

    const page = await dbAdapter.getPuckPage(slug);
    if (!page) {
      if (slug === 'home') {
        return NextResponse.json({
          status: 'success',
          data: INITIAL_PUCK_HOME_DATA,
        });
      }
      if (slug === 'blog-article' || slug === 'blog' || slug === 'article-template' || slug === 'blog-create') {
        const timestamp = Date.now();
        return NextResponse.json({
          status: 'success',
          data: {
            content: [
              {
                type: 'NavbarCard',
                props: {
                  id: `blog-nav-${timestamp}`,
                  brandName: 'MyNews',
                  tagline: 'Global Digital Edition • Live Updates 24/7',
                  breakingTicker: 'BREAKING: Global newsroom desk live updates & exclusive investigations',
                  navItem1: 'Home',
                  navItem2: 'World',
                  navItem3: 'India',
                  navItem4: 'USA',
                  navItem5: 'Science & Tech',
                  navItem6: 'Contact Us',
                  actionButtonText: 'Subscribe',
                  actionButtonHref: '#subscribe',
                },
              },
              {
                type: 'BlogPageLayout',
                props: {
                  id: `blog-layout-${timestamp}`,
                  category: 'General',
                  title: 'New Story Headline',
                  authorName: 'Author Full Name',
                  authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
                  publishedAt: 'Just now',
                  updatedAt: 'Just now',
                  readTime: '3 min read',
                  imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
                  imageCaption: 'Add image caption or credit here...',
                  paragraphs: [
                    { text: 'Start writing your story introduction, key context, and background details here...' },
                    { text: 'Add additional paragraphs, analysis, expert statements, and investigation findings.' },
                  ],
                  inlineImages: [
                    {
                      imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
                      caption: 'Add inline image caption and credits here...',
                    },
                  ],
                  sidebarStory1: ARTICLES_DATA[0]?.slug,
                  sidebarStory2: ARTICLES_DATA[1]?.slug,
                  sidebarStory3: ARTICLES_DATA[2]?.slug,
                  sidebarStory4: ARTICLES_DATA[3]?.slug,
                  sidebarStory5: ARTICLES_DATA[4]?.slug,
                },
              },
              {
                type: 'BlogRecommendationsCard',
                props: {
                  id: `blog-recs-${timestamp}`,
                  heading: 'More From MyNews',
                  subheading: 'Explore in-depth analysis, world events, and special investigations',
                  mode: 'automatic',
                },
              },
              {
                type: 'FooterCard',
                props: {
                  id: `blog-footer-${timestamp}`,
                  brandName: 'MyNews Editorial Network',
                  description: 'Delivering verified, comprehensive global journalism, breaking news investigations, and multimedia storytelling.',
                  newsletterTitle: 'The Daily Briefing',
                  newsletterSubtitle: 'Get verified breaking headlines delivered directly to your inbox every morning.',
                  copyrightText: '© 2026 MyNews Media Group. All editorial rights reserved.',
                  col1Title: 'Categories',
                  col1Link1: 'World & Diplomacy',
                  col1Link2: 'Science & Deep Space',
                  col1Link3: 'Energy & Climate',
                  col2Title: 'About & Information',
                  col2Link1: 'About MyNews',
                  col2Link2: 'Editorial Integrity',
                  col2Link3: 'Contact Newsroom',
                },
              },
            ],
            root: {
              props: {
                title: 'New Story Headline - MyNews',
              },
            },
          },
        });
      }

      if (slug === 'contact') {
        return NextResponse.json({
          status: 'success',
          data: buildContactPageData(),
        });
      }

      if (slug === 'signin') {
        return NextResponse.json({
          status: 'success',
          data: buildSignInPageData(),
        });
      }

      if (slug === 'author-create' || slug === 'author-profile' || slug.startsWith('author-')) {
        const rawAuthorSlug = slug.replace(/^author-/, '').replace(/-/g, ' ');
        const settings = await dbAdapter.getCmsSettings();
        const foundAuthor = settings?.authors?.find(
          (a) =>
            a.name.toLowerCase().includes(rawAuthorSlug.toLowerCase()) ||
            slugify(a.name) === slugify(rawAuthorSlug) ||
            a.id === slug.replace(/^author-/, '')
        );

        return NextResponse.json({
          status: 'success',
          data: buildAuthorPageData(
            foundAuthor
              ? {
                  name: foundAuthor.name,
                  role: foundAuthor.role,
                  avatar: foundAuthor.avatar,
                  bio: `${foundAuthor.name} is an editorial correspondent reporting verified investigations, key global summits, and feature stories for MyNews.`,
                }
              : undefined
          ),
        });
      }

      if (slug === 'section-create') {
        const timestamp = Date.now();
        return NextResponse.json({
          status: 'success',
          data: {
            content: [
              {
                type: 'NavbarCard',
                props: {
                  id: `sec-nav-${timestamp}`,
                  brandName: 'MyNews',
                  tagline: 'GLOBAL DIGITAL EDITION • Live Desk Reporting 24/7',
                  breakingTicker: 'BREAKING: Global newsroom desk live updates & exclusive investigations',
                  navItem1: 'Home',
                  navItem2: 'World',
                  navItem3: 'India',
                  navItem4: 'USA',
                  navItem5: 'Science & Tech',
                  navItem6: 'Contact Us',
                  actionButtonText: 'Subscribe',
                  actionButtonHref: '#subscribe',
                },
              },
              {
                type: 'SectionPageLayout',
                props: {
                  id: `sec-layout-${timestamp}`,
                  sectionTitle: 'New Section Desk',
                  sectionDescription: 'Continuous breaking reporting, verified investigations, and expert commentary.',
                  featuredStory1: ARTICLES_DATA[0].slug,
                  featuredStory2: ARTICLES_DATA[1].slug,
                  story3: ARTICLES_DATA[2].slug,
                  story4: ARTICLES_DATA[3].slug,
                  story5: ARTICLES_DATA[4].slug,
                  story6: ARTICLES_DATA[5].slug,
                },
              },
              {
                type: 'FooterCard',
                props: {
                  id: `sec-foot-${timestamp}`,
                  brandName: 'MyNews Editorial Network',
                  description: 'Delivering verified, comprehensive global journalism, breaking news investigations, and multimedia storytelling.',
                  newsletterTitle: 'The Daily Briefing',
                  newsletterSubtitle: 'Get verified breaking headlines delivered directly to your inbox every morning.',
                  copyrightText: '© 2026 MyNews Media Group. All editorial rights reserved.',
                  col1Title: 'Categories',
                  col1Link1: 'World & Diplomacy',
                  col1Link2: 'Science & Deep Space',
                  col1Link3: 'Energy & Climate',
                  col2Title: 'About & Information',
                  col2Link1: 'About MyNews',
                  col2Link2: 'Editorial Integrity',
                  col2Link3: 'Contact Newsroom',
                },
              },
            ],
            root: {
              props: {
                title: 'New Section Desk - MyNews',
              },
            },
          },
        });
      }

      if (slug.startsWith('section-')) {
        const rawSectionName = slug.replace(/^section-/, '').replace(/-/g, ' ');
        const sectionTitle = rawSectionName.charAt(0).toUpperCase() + rawSectionName.slice(1) + ' Desk';
        return NextResponse.json({
          status: 'success',
          data: buildSectionPageData(
            sectionTitle,
            `Continuous verified reporting, investigations, and field dispatches from the ${sectionTitle}.`,
            rawSectionName
          ),
        });
      }

      // Check if it's one of the news blog article slugs e.g. "blog-deep-sea-expedition..." or standard slug
      const rawSlug = slug.startsWith('blog-') ? slug.replace(/^blog-/, '') : slug;
      const dbArticle = await dbAdapter.getArticleBySlug(rawSlug) || await dbAdapter.getArticleBySlug(slug);
      const matchedArticle = dbArticle || ARTICLES_DATA.find((a) => a.slug === rawSlug || a.slug === slug);
      if (matchedArticle) {
        const topStories = await dbAdapter.getArticles({ limit: 6, excludeSlug: matchedArticle.slug });
        return NextResponse.json({
          status: 'success',
          data: buildPuckDataFromArticle(matchedArticle as any, topStories as any),
        });
      }

      return NextResponse.json(
        { status: 'error', message: 'Page not found', data: { content: [], root: {} } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      data: page.data,
      updatedAt: page.updatedAt,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error fetching puck page:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { path, data, title } = body;

    if (!data) {
      return NextResponse.json(
        { status: 'error', message: 'Missing page data' },
        { status: 400 }
      );
    }

    const rawPath = path || 'home';
    let slug = rawPath === '/' ? 'home' : rawPath.replace(/^\//, '').replace(/\//g, '-');
    let pageTitle = title || `Page - ${slug}`;

    // Find if this is a Blog page with BlogPageLayout
    const blogBlock = Array.isArray(data.content)
      ? data.content.find((item: any) => item.type === 'BlogPageLayout')
      : undefined;

    // Find if this is an Author Profile page with AuthorPageLayout
    const authorBlock = Array.isArray(data.content)
      ? data.content.find((item: any) => item.type === 'AuthorPageLayout')
      : undefined;

    // Find if this is a Section page with SectionPageLayout
    const sectionBlock = Array.isArray(data.content)
      ? data.content.find((item: any) => item.type === 'SectionPageLayout')
      : undefined;

    // If it is an author profile, derive slug from authorName
    if (authorBlock?.props?.authorName && (slug === 'author-create' || slug === 'author-profile' || slug.startsWith('author-'))) {
      const generatedAuthorSlug = slugify(authorBlock.props.authorName);
      if (generatedAuthorSlug) {
        slug = `author-${generatedAuthorSlug}`;
        pageTitle = `${authorBlock.props.authorName} - Author Profile`;
      }
    } else if (sectionBlock?.props?.sectionTitle && (slug === 'section-create' || slug.startsWith('section-'))) {
      // If it is a section page, derive slug from sectionTitle
      const cleanSectionName = sectionBlock.props.sectionTitle.replace(/\s*desk$/i, '').trim();
      const generatedSectionSlug = slugify(cleanSectionName);
      if (generatedSectionSlug) {
        slug = `section-${generatedSectionSlug}`;
        pageTitle = `${sectionBlock.props.sectionTitle} - MyNews`;
      }
    } else if (blogBlock?.props?.title && (slug === 'blog-article' || slug.startsWith('blog-') || !['home', 'contact', 'signin', 'author-create', 'section-create'].includes(slug))) {
      // If it is a blog story (or Create Blog), automatically derive the URL slug from the title
      const generatedSlug = slugify(blogBlock.props.title);
      if (generatedSlug) {
        slug = generatedSlug;
        pageTitle = blogBlock.props.title;
      }
    }

    // Auto-compute publishedAt and updatedAt timestamps for blog stories
    const existing = await dbAdapter.getPuckPage(slug);
    const nowIso = new Date().toISOString();

    const enrichedData = { ...data };
    if (Array.isArray(enrichedData.content)) {
      enrichedData.content = enrichedData.content.map((item: any) => {
        if (item.type === 'BlogPageLayout' && item.props) {
          const isCreate = !existing || rawPath === 'blog-article';
          const existingBlog = Array.isArray((existing?.data as any)?.content)
            ? (existing?.data as any).content.find((i: any) => i.type === 'BlogPageLayout')
            : undefined;

          const publishedAt = isCreate
            ? (item.props.publishedAt || nowIso)
            : (existingBlog?.props?.publishedAt || item.props.publishedAt || nowIso);

          const updatedAt = isCreate
            ? 'Just now'
            : nowIso;

          const paragraphTexts = Array.isArray(item.props.paragraphs)
            ? item.props.paragraphs.map((p: any) => (typeof p === 'string' ? p : p?.text)).filter(Boolean)
            : [item.props.bodyContent1, item.props.bodyContent2, item.props.bodyContent3].filter(Boolean);

          const dynamicReadTime = calculateReadTime(paragraphTexts);

          return {
            ...item,
            props: {
              ...item.props,
              publishedAt,
              updatedAt,
              readTime: dynamicReadTime,
            },
          };
        }
        return item;
      });
    }

    const saved = await dbAdapter.savePuckPage(slug, pageTitle, enrichedData);

    // Option B S3 Layout Snapshot Sync
    try {
      await savePuckPageSnapshot(slug, saved);
    } catch (snapshotErr) {
      console.warn('[Puck Snapshot Sync] Non-blocking warning:', snapshotErr);
    }

    const returnUrl =
      slug === 'home'
        ? '/'
        : slug === 'contact'
        ? '/contact'
        : slug === 'signin'
        ? '/signin'
        : slug.startsWith('section-')
        ? `/${slug.replace(/^section-/, '')}`
        : slug.startsWith('author-')
        ? `/author/${slug.replace(/^author-/, '')}`
        : `/news/${slug}`;

    return NextResponse.json({
      status: 'success',
      message: 'Layout saved successfully',
      slug,
      url: returnUrl,
      data: saved,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error saving page layout:', error);
    return NextResponse.json(
      { status: 'error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}
