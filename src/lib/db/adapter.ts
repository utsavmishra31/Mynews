import { isDynamoConfigured, dynamoAdapter } from './dynamodb';
import { INITIAL_PUCK_HOME_DATA, buildSectionPageData, buildSignInPageData } from './seedData';
import {
  PuckPageRecord,
  ArticleRecord,
  CmsSettingsRecord,
  FeedbackRecord,
  AnalyticsBeaconPayload,
  AnalyticsSummaryData,
  ArticleAnalyticsItem,
  AdCampaignItem,
} from './types';
import { ARTICLES_DATA } from '../articlesData';

const DEFAULT_CMS_SETTINGS: CmsSettingsRecord = {
  categories: [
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
  ],
  authors: [
    {
      id: 'author-1',
      name: 'Sarah Jenkins',
      role: 'Chief International & Climate Correspondent',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'author-2',
      name: 'Dr. Michael Chen',
      role: 'Senior Science & Marine Reporter',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'author-3',
      name: 'Marcus Vance',
      role: 'Energy & Technology Reporter',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'author-4',
      name: 'Elena Rostova',
      role: 'Aerospace & Cyber Security Reporter',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'author-5',
      name: 'David Sterling',
      role: 'Global Markets & Economics Editor',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    },
  ],
  campaigns: [
    {
      id: 'campaign-1',
      name: 'Global Tech Summit 2026',
      companyName: 'Tech Summit Org',
      slot: 'sidebar',
      type: 'image',
      sizeFormat: '300x250',
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80',
      linkUrl: 'https://techsummit2026.example.com',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'campaign-2',
      name: 'Future AI Cloud Keynote',
      companyName: 'Cloud Keynote Corp',
      slot: 'in_article',
      paragraphIndex: 2,
      type: 'image',
      sizeFormat: '728x90',
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
      linkUrl: 'https://cloudkeynote2026.example.com',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'campaign-3',
      name: 'Enterprise Insights Weekly',
      companyName: 'Global Markets Media',
      slot: 'leaderboard',
      type: 'image',
      sizeFormat: '728x90',
      imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
      linkUrl: 'https://insights.example.com',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
  ],
  users: [
    {
      id: 'user-1',
      name: 'Utsav Mishra',
      email: 'utsav@gmail.com',
      password: '12345678',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
  ],
};

class InMemoryStore {
  private pages: Map<string, PuckPageRecord> = new Map([
    [
      'home',
      {
        id: 'page-home',
        slug: 'home',
        title: 'Home Page',
        data: INITIAL_PUCK_HOME_DATA,
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'section-world',
      {
        id: 'page-section-world',
        slug: 'section-world',
        title: 'World Desk - MyNews',
        data: buildSectionPageData('World News', 'Continuous breaking global reporting and verified investigations.', 'World'),
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'section-science',
      {
        id: 'page-section-science',
        slug: 'section-science',
        title: 'Science Desk - MyNews',
        data: buildSectionPageData('Science & Technology', 'Verified reporting on deep space, breakthroughs, and technology.', 'Science'),
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'section-business',
      {
        id: 'page-section-business',
        slug: 'section-business',
        title: 'Business Desk - MyNews',
        data: buildSectionPageData('Business & Economy', 'Global markets, macroeconomic policy, and energy infrastructure.', 'Business'),
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'author-sarah-jenkins',
      {
        id: 'page-author-sarah-jenkins',
        slug: 'author-sarah-jenkins',
        title: 'Sarah Jenkins - Author Profile',
        data: {
          content: [
            {
              type: 'NavbarCard',
              props: {
                id: 'author-nav-sarah-jenkins',
                brandName: 'MyNews',
                tagline: 'Global Digital Edition • Live Updates 24/7',
                breakingTicker: 'BREAKING: Sarah Jenkins • Verified Author Profile',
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
              type: 'AuthorPageLayout',
              props: {
                id: 'author-layout-sarah-jenkins',
                authorName: 'Sarah Jenkins',
                authorRole: 'Chief International & Climate Correspondent',
                authorBio: 'Sarah Jenkins is Chief International & Climate Correspondent reporting verified global dispatches and investigative features for MyNews.',
                authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
                mode: 'automatic',
              },
            },
            {
              type: 'FooterCard',
              props: {
                id: 'author-foot-sarah-jenkins',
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
              title: 'Sarah Jenkins - Author Profile',
            },
          },
        },
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'signin',
      {
        id: 'page-signin',
        slug: 'signin',
        title: 'Sign in to MyNews - Fast Google & Microsoft SSO',
        data: buildSignInPageData(),
        updatedAt: new Date().toISOString(),
      },
    ],
  ]);

  private articles: Map<string, ArticleRecord> = new Map();

  constructor() {
    // Seed in-memory store with default articles
    ARTICLES_DATA.forEach((art, index) => {
      this.articles.set(art.slug, {
        id: `seed-article-${index + 1}`,
        slug: art.slug,
        title: art.title,
        subtitle: art.subtitle,
        description: art.description,
        content: art.content,
        paragraphs: art.content?.map((text) => ({ text })) || [],
        imageUrl: art.imageUrl,
        imageCaption: art.imageCaption,
        inlineImages: [
          {
            imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
            caption: `High-resolution newsroom asset captured for ${art.category} desk.`,
            paragraphIndex: 1,
          },
        ],
        category: art.category,
        authorName: art.authorName,
        authorRole: art.authorRole,
        authorAvatar: art.authorAvatar,
        publishedAt: art.publishedAt || 'Recently',
        updatedAt: art.updatedAt || 'Recently',
        readTime: art.readTime || '4 min read',
        status: 'published',
        isTopStory: index < 5,
      });
    });
  }

  getPuckPage(slug: string): PuckPageRecord | null {
    return this.pages.get(slug) || null;
  }

  getPuckPages(prefix?: string): PuckPageRecord[] {
    let list = Array.from(this.pages.values());
    if (prefix) {
      list = list.filter((p) => p.slug.startsWith(prefix));
    }
    return list;
  }

  savePuckPage(slug: string, title: string, data: Record<string, unknown>): PuckPageRecord {
    const existing = this.pages.get(slug);
    const id = existing?.id || `page-${Date.now()}`;
    const updatedAt = new Date().toISOString();
    const record: PuckPageRecord = { id, slug, title, data, updatedAt };
    this.pages.set(slug, record);
    return record;
  }

  getArticles(filter?: {
    category?: string;
    status?: string;
    search?: string;
    isTopStory?: boolean;
    limit?: number;
    excludeSlug?: string;
  }): ArticleRecord[] {
    let result = Array.from(this.articles.values());

    if (filter?.excludeSlug) {
      result = result.filter((a) => a.slug !== filter.excludeSlug);
    }

    if (filter?.category && filter.category !== 'All') {
      const catLower = filter.category.toLowerCase();
      result = result.filter((a) => (a.category || '').toLowerCase() === catLower);
    }

    if (filter?.status && filter.status !== 'all') {
      result = result.filter((a) => a.status === filter.status);
    }

    if (filter?.isTopStory !== undefined) {
      result = result.filter((a) => Boolean(a.isTopStory) === filter.isTopStory);
    }

    if (filter?.search) {
      const query = filter.search.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(query) ||
          a.category.toLowerCase().includes(query) ||
          a.authorName.toLowerCase().includes(query) ||
          (a.description && a.description.toLowerCase().includes(query))
      );
    }

    // Sort latest by publishedAt/updatedAt
    result.sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.publishedAt || 0).getTime();
      const dateB = new Date(b.updatedAt || b.publishedAt || 0).getTime();
      return dateB - dateA;
    });

    if (filter?.limit && filter.limit > 0) {
      result = result.slice(0, filter.limit);
    }

    return result;
  }

  getArticleBySlug(slug: string): ArticleRecord | null {
    if (this.articles.has(slug)) {
      return this.articles.get(slug)!;
    }
    const lower = slug.toLowerCase();
    for (const [key, val] of this.articles.entries()) {
      if (key.toLowerCase() === lower) {
        return val;
      }
    }
    return null;
  }

  saveArticle(article: ArticleRecord): ArticleRecord {
    const existing = this.getArticleBySlug(article.slug);
    const nowIso = new Date().toISOString();
    const id = existing?.id || article.id || `article-${Date.now()}`;
    const record: ArticleRecord = {
      ...existing,
      ...article,
      id,
      updatedAt: nowIso,
    };
    this.articles.set(article.slug, record);
    return record;
  }

  deleteArticle(slug: string): boolean {
    const deleted = this.articles.delete(slug);
    this.pages.delete(slug);
    return deleted;
  }

  private feedbacks: Map<string, FeedbackRecord> = new Map([
    [
      'fb-1',
      {
        id: 'fb-1',
        firstName: 'Alexander',
        lastName: 'Wright',
        phoneNumber: '+1 (555) 234-8901',
        email: 'a.wright@energyforum.org',
        topic: 'Feedback',
        message: 'The clean energy deep-dive published yesterday was comprehensive and thoroughly researched. Would love to see further follow-up reports on European battery storage grid integration.',
        createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
        status: 'read',
      },
    ],
    [
      'fb-2',
      {
        id: 'fb-2',
        firstName: 'Sophie',
        lastName: 'Laurent',
        phoneNumber: '+44 20 7946 0912',
        email: 'slaurent@quantumtech.co.uk',
        topic: 'Advertise with us',
        message: 'We are looking to sponsor upcoming tech and artificial intelligence editorial roundtables for Q4 2026. Please share your current media kit and ad rates.',
        createdAt: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
        status: 'unread',
      },
    ],
    [
      'fb-3',
      {
        id: 'fb-3',
        firstName: 'Rajesh',
        lastName: 'Khurana',
        phoneNumber: '+91 98110 45678',
        email: 'rajesh.khurana@investglobal.in',
        topic: 'complaint',
        message: 'Noticed a minor typographical error in the market index values reported in the Asian markets morning brief on page 2. Otherwise excellent reporting.',
        createdAt: new Date(Date.now() - 3600 * 1000 * 32).toISOString(),
        status: 'resolved',
      },
    ],
  ]);

  getFeedbacks(): FeedbackRecord[] {
    const list = Array.from(this.feedbacks.values());
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }

  saveFeedback(data: Omit<FeedbackRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string }): FeedbackRecord {
    const id = data.id || `fb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = data.createdAt || new Date().toISOString();
    const record: FeedbackRecord = {
      ...data,
      id,
      createdAt,
      status: data.status || 'unread',
    };
    this.feedbacks.set(id, record);
    return record;
  }

  deleteFeedback(id: string): boolean {
    return this.feedbacks.delete(id);
  }

  private analyticsEvents: AnalyticsBeaconPayload[] = [];
  private articleStats: Map<
    string,
    {
      views: number;
      totalTime: number;
      totalScroll: number;
      shares: number;
      adClicks: number;
      adImpressions: number;
      lastViewedAt: string;
    }
  > = new Map([
    ['global-markets-rally', { views: 4820, totalTime: 4820 * 165, totalScroll: 4820 * 82, shares: 320, adClicks: 94, adImpressions: 4300, lastViewedAt: new Date().toISOString() }],
    ['renewable-energy-breakthrough', { views: 6150, totalTime: 6150 * 210, totalScroll: 6150 * 89, shares: 540, adClicks: 142, adImpressions: 5900, lastViewedAt: new Date().toISOString() }],
    ['quantum-computing-milestone', { views: 3410, totalTime: 3410 * 190, totalScroll: 3410 * 76, shares: 215, adClicks: 68, adImpressions: 3100, lastViewedAt: new Date().toISOString() }],
    ['space-exploration-summit', { views: 2980, totalTime: 2980 * 140, totalScroll: 2980 * 70, shares: 180, adClicks: 52, adImpressions: 2700, lastViewedAt: new Date().toISOString() }],
    ['climate-accord-2026', { views: 5240, totalTime: 5240 * 185, totalScroll: 5240 * 84, shares: 410, adClicks: 110, adImpressions: 4900, lastViewedAt: new Date().toISOString() }],
  ]);

  private campaignStats: Map<string, { impressions: number; clicks: number }> = new Map([
    ['campaign-1', { impressions: 14280, clicks: 342 }],
    ['campaign-2', { impressions: 28450, clicks: 598 }],
    ['campaign-3', { impressions: 36120, clicks: 812 }],
  ]);

  getCampaignStats(campaignId: string): { impressions: number; clicks: number } {
    return this.campaignStats.get(campaignId) || { impressions: 0, clicks: 0 };
  }

  recordAnalyticsBeacon(beacon: AnalyticsBeaconPayload): void {
    this.analyticsEvents.push({
      ...beacon,
      timestamp: beacon.timestamp || new Date().toISOString(),
    });
    if (this.analyticsEvents.length > 2000) {
      this.analyticsEvents.splice(0, 500); // keep memory bounded
    }

    // Record Campaign Ad Impressions & Clicks
    if (beacon.adCampaignId) {
      const camp = this.campaignStats.get(beacon.adCampaignId) || { impressions: 0, clicks: 0 };
      this.campaignStats.set(beacon.adCampaignId, {
        impressions: camp.impressions + (beacon.adImpressions || 0),
        clicks: camp.clicks + (beacon.adClicks || 0),
      });
    } else if (beacon.slug?.startsWith('ad-')) {
      const campId = beacon.slug.replace(/^ad-/, '');
      const camp = this.campaignStats.get(campId) || { impressions: 0, clicks: 0 };
      this.campaignStats.set(campId, {
        impressions: camp.impressions + (beacon.adImpressions || 0),
        clicks: camp.clicks + (beacon.adClicks || 0),
      });
    }

    const current = this.articleStats.get(beacon.slug) || {
      views: 0,
      totalTime: 0,
      totalScroll: 0,
      shares: 0,
      adClicks: 0,
      adImpressions: 0,
      lastViewedAt: new Date().toISOString(),
    };

    const sharesCount =
      (beacon.socialShares?.whatsapp || 0) +
      (beacon.socialShares?.facebook || 0) +
      (beacon.socialShares?.twitter || 0) +
      (beacon.socialShares?.copyLink || 0);

    this.articleStats.set(beacon.slug, {
      views: current.views + 1,
      totalTime: current.totalTime + Math.max(0, beacon.timeSpentSeconds || 0),
      totalScroll: current.totalScroll + Math.max(0, Math.min(100, beacon.maxScrollPercentage || 0)),
      shares: current.shares + sharesCount,
      adClicks: current.adClicks + (beacon.adClicks || 0),
      adImpressions: current.adImpressions + (beacon.adImpressions || 1),
      lastViewedAt: new Date().toISOString(),
    });
  }

  getAnalyticsSummary(range: string = '7d'): AnalyticsSummaryData {
    const articles = this.getArticles();
    const topArticles: ArticleAnalyticsItem[] = [];
    let totalPageviews = 0;
    let totalTimeAccum = 0;
    let totalScrollAccum = 0;
    let totalSocialShares = 0;
    let totalAdClicks = 0;
    let totalAdImpressions = 0;

    for (const art of articles) {
      const stat = this.articleStats.get(art.slug) || {
        views: 180,
        totalTime: 180 * 140,
        totalScroll: 180 * 76,
        shares: 16,
        adClicks: 6,
        adImpressions: 160,
        lastViewedAt: new Date().toISOString(),
      };

      const avgTime = stat.views > 0 ? Math.round(stat.totalTime / stat.views) : 0;
      const avgScroll = stat.views > 0 ? Math.round(stat.totalScroll / stat.views) : 0;

      totalPageviews += stat.views;
      totalTimeAccum += stat.totalTime;
      totalScrollAccum += stat.totalScroll;
      totalSocialShares += stat.shares;
      totalAdClicks += stat.adClicks;
      totalAdImpressions += stat.adImpressions;

      topArticles.push({
        slug: art.slug,
        title: art.title,
        category: art.category,
        authorName: art.authorName,
        views: stat.views,
        avgTimeSpent: avgTime,
        avgScrollPercentage: avgScroll,
        sharesCount: stat.shares,
        adClicks: stat.adClicks,
        adImpressions: stat.adImpressions,
        lastViewedAt: stat.lastViewedAt,
      });
    }

    topArticles.sort((a, b) => b.views - a.views);

    const overallAvgTime = totalPageviews > 0 ? Math.round(totalTimeAccum / totalPageviews) : 165;
    const overallAvgScroll = totalPageviews > 0 ? Math.round(totalScrollAccum / totalPageviews) : 81;

    // Traffic sources
    const trafficSources = [
      { source: 'Google Search (Organic)', count: Math.round(totalPageviews * 0.46), percentage: 46 },
      { source: 'Direct / Bookmarks', count: Math.round(totalPageviews * 0.24), percentage: 24 },
      { source: 'WhatsApp & Messaging', count: Math.round(totalPageviews * 0.15), percentage: 15 },
      { source: 'Social (Twitter, LinkedIn, FB)', count: Math.round(totalPageviews * 0.11), percentage: 11 },
      { source: 'Referrals & Aggregators', count: Math.round(totalPageviews * 0.04), percentage: 4 },
    ];

    // Device breakdown
    const deviceBreakdown = [
      { device: 'Mobile (iOS & Android)', count: Math.round(totalPageviews * 0.68), percentage: 68 },
      { device: 'Desktop / Laptop', count: Math.round(totalPageviews * 0.27), percentage: 27 },
      { device: 'Tablet', count: Math.round(totalPageviews * 0.05), percentage: 5 },
    ];

    // Country breakdown
    const countryBreakdown = [
      { country: 'United States', count: Math.round(totalPageviews * 0.36), percentage: 36 },
      { country: 'United Kingdom', count: Math.round(totalPageviews * 0.25), percentage: 25 },
      { country: 'India', count: Math.round(totalPageviews * 0.19), percentage: 19 },
      { country: 'Germany', count: Math.round(totalPageviews * 0.11), percentage: 11 },
      { country: 'Others', count: Math.round(totalPageviews * 0.09), percentage: 9 },
    ];

    // Daily views history
    const dailyViewsHistory = [
      { date: 'Mon', views: Math.round(totalPageviews * 0.12), visitors: Math.round(totalPageviews * 0.09) },
      { date: 'Tue', views: Math.round(totalPageviews * 0.15), visitors: Math.round(totalPageviews * 0.11) },
      { date: 'Wed', views: Math.round(totalPageviews * 0.18), visitors: Math.round(totalPageviews * 0.14) },
      { date: 'Thu', views: Math.round(totalPageviews * 0.14), visitors: Math.round(totalPageviews * 0.10) },
      { date: 'Fri', views: Math.round(totalPageviews * 0.16), visitors: Math.round(totalPageviews * 0.12) },
      { date: 'Sat', views: Math.round(totalPageviews * 0.11), visitors: Math.round(totalPageviews * 0.08) },
      { date: 'Sun', views: Math.round(totalPageviews * 0.14), visitors: Math.round(totalPageviews * 0.10) },
    ];

    // Author performance
    const authorMap = new Map<string, { totalViews: number; totalTime: number; count: number }>();
    for (const art of topArticles) {
      const prev = authorMap.get(art.authorName) || { totalViews: 0, totalTime: 0, count: 0 };
      authorMap.set(art.authorName, {
        totalViews: prev.totalViews + art.views,
        totalTime: prev.totalTime + art.avgTimeSpent * art.views,
        count: prev.count + 1,
      });
    }

    const authorPerformance = Array.from(authorMap.entries())
      .map(([authorName, data]) => ({
        authorName,
        totalViews: data.totalViews,
        avgTime: data.totalViews > 0 ? Math.round(data.totalTime / data.totalViews) : 0,
        articlesCount: data.count,
      }))
      .sort((a, b) => b.totalViews - a.totalViews);

    const settings = (global as any)._inMemoryCmsSettings || DEFAULT_CMS_SETTINGS;
    const campaignAnalytics: AdCampaignItem[] = ((settings.campaigns || []) as AdCampaignItem[]).map((c: AdCampaignItem) => {
      const stats = this.campaignStats.get(c.id) || { impressions: 0, clicks: 0 };
      return {
        ...c,
        impressions: stats.impressions,
        clicks: stats.clicks,
      };
    });

    // Category Breakdown
    const catMap = new Map<string, number>();
    for (const art of topArticles) {
      catMap.set(art.category, (catMap.get(art.category) || 0) + art.views);
    }
    const categoryBreakdown = Array.from(catMap.entries())
      .map(([category, views]) => ({
        category,
        views,
        percentage: totalPageviews > 0 ? Math.round((views / totalPageviews) * 100) : 0,
      }))
      .sort((a, b) => b.views - a.views);

    // Active pages in last 30 minutes
    const livePool = [7, 5, 4, 3, 2];
    const totalLivePool = livePool.reduce((a, b) => a + b, 0);
    const activePagesLast30Min = topArticles.slice(0, 5).map((art, idx) => {
      const activeReaders = livePool[idx] || 1;
      return {
        path: `/blog/${art.slug}`,
        title: art.title,
        activeReaders,
        percentage: Math.round((activeReaders / totalLivePool) * 100),
      };
    });

    // Session count distribution
    const sessionDistribution = [
      { range: '1 Session', count: Math.round(totalPageviews * 0.68), percentage: 68 },
      { range: '2–4 Sessions', count: Math.round(totalPageviews * 0.22), percentage: 22 },
      { range: '5–8 Sessions', count: Math.round(totalPageviews * 0.07), percentage: 7 },
      { range: '9+ Sessions', count: Math.round(totalPageviews * 0.03), percentage: 3 },
    ];

    // Ad Slot Breakdown
    const slotMap = new Map<string, { impressions: number; clicks: number }>();
    for (const c of campaignAnalytics) {
      const slot = c.slot === 'leaderboard' ? 'Top Leaderboard' : c.slot === 'in_article' ? 'In-Article Mid-Story' : 'Blog Sidebar';
      const prev = slotMap.get(slot) || { impressions: 0, clicks: 0 };
      slotMap.set(slot, {
        impressions: prev.impressions + (c.impressions || 0),
        clicks: prev.clicks + (c.clicks || 0),
      });
    }
    const adSlotBreakdown = Array.from(slotMap.entries()).map(([slot, data]) => ({
      slot,
      impressions: data.impressions,
      clicks: data.clicks,
      ctr: data.impressions > 0 ? Number(((data.clicks / data.impressions) * 100).toFixed(2)) : 0,
    }));

    return {
      totalPageviews,
      uniqueVisitors: Math.round(totalPageviews * 0.74),
      activeUsers: Math.round(totalPageviews * 0.74),
      newUsers: Math.round(totalPageviews * 0.55),
      returningUsers: Math.round(totalPageviews * 0.19),
      sessionsPerUser: 1.38,
      avgReadTimeSeconds: overallAvgTime,
      avgScrollPercentage: overallAvgScroll,
      totalSocialShares,
      totalAdClicks,
      totalAdImpressions,
      liveVisitors: Math.floor(Math.random() * 8) + 16,
      activePagesLast30Min,
      sessionDistribution,
      categoryBreakdown,
      topArticles,
      trafficSources,
      deviceBreakdown,
      countryBreakdown,
      dailyViewsHistory,
      authorPerformance,
      campaignAnalytics,
      adSlotBreakdown,
    };
  }
}

declare global {
  // eslint-disable-next-line no-var
  var _inMemoryPuckStore: InMemoryStore | undefined;
  // eslint-disable-next-line no-var
  var _inMemoryCmsSettings: CmsSettingsRecord | undefined;
}

function getMemoryStore(): InMemoryStore {
  if (
    !global._inMemoryPuckStore ||
    typeof (global._inMemoryPuckStore as any).getArticles !== 'function' ||
    typeof (global._inMemoryPuckStore as any).saveFeedback !== 'function' ||
    typeof (global._inMemoryPuckStore as any).getFeedbacks !== 'function' ||
    typeof (global._inMemoryPuckStore as any).recordAnalyticsBeacon !== 'function' ||
    typeof (global._inMemoryPuckStore as any).getAnalyticsSummary !== 'function' ||
    typeof (global._inMemoryPuckStore as any).getCampaignStats !== 'function'
  ) {
    global._inMemoryPuckStore = new InMemoryStore();
  }
  return global._inMemoryPuckStore;
}

export const dbAdapter = {
  isUsingDatabase(): boolean {
    return isDynamoConfigured();
  },

  getDatabaseType(): 'dynamodb' | 'in-memory' {
    if (isDynamoConfigured()) return 'dynamodb';
    return 'in-memory';
  },

  async getPuckPage(slug: string): Promise<PuckPageRecord | null> {
    if (isDynamoConfigured()) {
      try {
        const page = await dynamoAdapter.getPuckPage(slug);
        if (page) return page;
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB getPuckPage fallback:', e);
      }
    }
    return getMemoryStore().getPuckPage(slug);
  },

  async getPuckPages(prefix?: string): Promise<PuckPageRecord[]> {
    if (isDynamoConfigured()) {
      try {
        const pages = await dynamoAdapter.getPuckPages(prefix);
        if (pages && pages.length > 0) return pages;
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB getPuckPages fallback:', e);
      }
    }
    return getMemoryStore().getPuckPages(prefix);
  },

  async savePuckPage(
    slug: string,
    title: string,
    data: Record<string, unknown>
  ): Promise<PuckPageRecord> {
    if (isDynamoConfigured()) {
      try {
        return await dynamoAdapter.savePuckPage(slug, title, data);
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB savePuckPage fallback:', e);
      }
    }
    return getMemoryStore().savePuckPage(slug, title, data);
  },

  async getArticles(filter?: {
    category?: string;
    status?: string;
    search?: string;
    isTopStory?: boolean;
    limit?: number;
    excludeSlug?: string;
  }): Promise<ArticleRecord[]> {
    if (isDynamoConfigured()) {
      try {
        const items = await dynamoAdapter.getArticles(filter);
        if (items && items.length > 0) return items;
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB getArticles fallback:', e);
      }
    }
    return getMemoryStore().getArticles(filter);
  },

  async getArticleBySlug(slug: string): Promise<ArticleRecord | null> {
    if (isDynamoConfigured()) {
      try {
        const art = await dynamoAdapter.getArticleBySlug(slug);
        if (art) return art;
      } catch (e) {
        console.warn(`[dbAdapter] DynamoDB getArticleBySlug(${slug}) fallback:`, e);
      }
    }
    return getMemoryStore().getArticleBySlug(slug);
  },

  async saveArticle(article: ArticleRecord): Promise<ArticleRecord> {
    if (isDynamoConfigured()) {
      try {
        return await dynamoAdapter.saveArticle(article);
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB saveArticle fallback:', e);
      }
    }
    return getMemoryStore().saveArticle(article);
  },

  async deleteArticle(slug: string): Promise<boolean> {
    if (isDynamoConfigured()) {
      try {
        const deleted = await dynamoAdapter.deleteArticle(slug);
        if (deleted) return true;
      } catch (e) {
        console.warn(`[dbAdapter] DynamoDB deleteArticle(${slug}) fallback:`, e);
      }
    }
    getMemoryStore().deleteArticle(slug);
    return true;
  },

  async getCmsSettings(): Promise<CmsSettingsRecord> {
    if (isDynamoConfigured()) {
      try {
        const settings = await dynamoAdapter.getCmsSettings();
        if (settings) return settings;
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB getCmsSettings fallback:', e);
      }
    }

    const mem = (global as any)._inMemoryCmsSettings || DEFAULT_CMS_SETTINGS;
    const store = getMemoryStore();
    const enrichedCampaigns = (mem.campaigns || []).map((c: AdCampaignItem) => {
      const stats = store.getCampaignStats(c.id);
      return {
        ...c,
        impressions: stats.impressions,
        clicks: stats.clicks,
      };
    });
    return {
      ...mem,
      campaigns: enrichedCampaigns,
    };
  },

  async saveCmsSettings(settings: Partial<CmsSettingsRecord>): Promise<CmsSettingsRecord> {
    const current = await this.getCmsSettings();
    const updated: CmsSettingsRecord = {
      ...current,
      ...settings,
      id: 'global-cms-settings',
      updatedAt: new Date().toISOString(),
    };

    if (isDynamoConfigured()) {
      try {
        return await dynamoAdapter.saveCmsSettings(updated);
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB saveCmsSettings fallback:', e);
      }
    }

    (global as any)._inMemoryCmsSettings = updated;
    return updated;
  },

  async getFeedbacks(): Promise<FeedbackRecord[]> {
    return getMemoryStore().getFeedbacks();
  },

  async saveFeedback(data: Omit<FeedbackRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string }): Promise<FeedbackRecord> {
    return getMemoryStore().saveFeedback(data);
  },

  async deleteFeedback(id: string): Promise<boolean> {
    return getMemoryStore().deleteFeedback(id);
  },

  async recordAnalyticsBeacon(beacon: AnalyticsBeaconPayload): Promise<void> {
    getMemoryStore().recordAnalyticsBeacon(beacon);
  },

  async getAnalyticsSummary(range: string = '7d'): Promise<AnalyticsSummaryData> {
    return getMemoryStore().getAnalyticsSummary(range);
  },
};
