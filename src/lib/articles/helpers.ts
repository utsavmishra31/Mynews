import { Article } from './types';
import { ARTICLES_DATA } from './seedArticles';

export function getArticleBySlug(slug: string): Article | undefined {
  const normalized = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  return (
    ARTICLES_DATA.find((a) => a.slug === slug || a.slug === normalized) ||
    ARTICLES_DATA.find((a) => a.title.toLowerCase().includes(slug.toLowerCase().slice(0, 15))) ||
    ARTICLES_DATA[0]
  );
}

export function slugify(text?: any): string {
  if (!text || typeof text !== 'string') {
    if (text && typeof text === 'object' && typeof (text as any).name === 'string') {
      return slugify((text as any).name);
    }
    return '';
  }
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Helper to convert an Article object into a Puck Data structure with BlogPageLayout block
 */
export function buildPuckDataFromArticle(
  article: Article,
  topStories?: Article[]
) {
  // Determine dynamic paragraphs
  const dynamicParagraphs = Array.isArray(article.paragraphs) && article.paragraphs.length > 0
    ? article.paragraphs
    : Array.isArray(article.content) && article.content.length > 0
    ? article.content.map((text) => ({ text }))
    : [{ text: article.description || '' }];

  // Determine dynamic inline images
  const dynamicInlineImages = Array.isArray(article.inlineImages) && article.inlineImages.length > 0
    ? article.inlineImages
    : [];

  // Determine dynamic sidebar stories
  const fallbackSlugs = [
    ARTICLES_DATA[1]?.slug || 'deep-sea-expedition-coral-ecosystem',
    ARTICLES_DATA[2]?.slug || 'space-telescope-captures-distant-galaxy-cluster',
    ARTICLES_DATA[3]?.slug || 'financial-markets-stabilize-central-bank-decision',
    ARTICLES_DATA[4]?.slug || 'renewable-battery-chemistry-lowers-production-costs',
    ARTICLES_DATA[15]?.slug || 'century-of-ai-global-governance',
  ];

  const resolvedTopStories = Array.isArray(topStories) && topStories.length > 0
    ? topStories.filter((s) => s.slug !== article.slug && s.status !== 'draft')
    : [];

  const sidebarStory1 = article.sidebarStory1 || resolvedTopStories[0]?.slug || fallbackSlugs[0];
  const sidebarStory2 = article.sidebarStory2 || resolvedTopStories[1]?.slug || fallbackSlugs[1];
  const sidebarStory3 = article.sidebarStory3 || resolvedTopStories[2]?.slug || fallbackSlugs[2];
  const sidebarStory4 = article.sidebarStory4 || resolvedTopStories[3]?.slug || fallbackSlugs[3];
  const sidebarStory5 = article.sidebarStory5 || resolvedTopStories[4]?.slug || fallbackSlugs[4];

  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: `blog-nav-${article.slug}`,
          brandName: 'MyNews',
          tagline: 'Global Digital Edition • Live Updates 24/7',
          breakingTicker: 'BREAKING: International delegates conclude clean energy accords in Geneva',
          navItem1: 'Home',
          navItem2: 'World',
          navItem3: 'Business',
          navItem4: 'Science',
          navItem5: 'Technology',
          navItem6: 'Special Reports',
          actionButtonText: 'Subscribe',
          actionButtonHref: '#subscribe',
        },
      },
      {
        type: 'BlogPageLayout',
        props: {
          id: `blog-${article.slug}`,
          category: article.category || 'News',
          title: article.title,
          authorName: article.authorName || 'Staff Reporter',
          authorRole: article.authorRole || 'Editorial Desk',
          authorAvatar: article.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt || 'Recently',
          readTime: article.readTime,
          imageUrl: article.imageUrl,
          imageCaption: article.imageCaption || `Featured visual coverage for ${article.title}`,
          paragraphs: dynamicParagraphs,
          inlineImages: dynamicInlineImages,
          bodyContent1: dynamicParagraphs[0]?.text || '',
          bodyContent2: dynamicParagraphs[1]?.text || '',
          bodyContent3: dynamicParagraphs[2]?.text || '',
          sidebarStory1,
          sidebarStory2,
          sidebarStory3,
          sidebarStory4,
          sidebarStory5,
        },
      },
      {
        type: 'BlogRecommendationsCard',
        props: {
          id: `blog-recs-${article.slug}`,
          heading: 'More From MyNews',
          subheading: 'Explore in-depth analysis, world events, and special investigations',
          story1: resolvedTopStories[0]?.slug || fallbackSlugs[0],
          story2: resolvedTopStories[1]?.slug || fallbackSlugs[1],
          story3: resolvedTopStories[2]?.slug || fallbackSlugs[2],
          story4: resolvedTopStories[3]?.slug || fallbackSlugs[3],
          story5: resolvedTopStories[4]?.slug || fallbackSlugs[4],
          story6: resolvedTopStories[5]?.slug || ARTICLES_DATA[5]?.slug,
          story7: resolvedTopStories[6]?.slug || ARTICLES_DATA[6]?.slug,
          story8: resolvedTopStories[7]?.slug || ARTICLES_DATA[7]?.slug,
          story9: resolvedTopStories[8]?.slug || ARTICLES_DATA[8]?.slug,
          story10: resolvedTopStories[9]?.slug || ARTICLES_DATA[9]?.slug,
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: `blog-footer-${article.slug}`,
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
        title: article.title,
      },
    },
  };
}

/**
 * Returns canonical news story URL in /[section]/[slug] format
 * e.g. /world/global-climate-summit-clean-energy-pact
 */
export function getArticleHref(story: { category?: string; slug: string }): string {
  const section = (story.category || 'news')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'news';
  return `/${section}/${story.slug}`;
}
