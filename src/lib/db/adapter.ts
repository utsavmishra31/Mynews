import { isDynamoConfigured, dynamoAdapter } from './dynamodb';
import { INITIAL_PUCK_HOME_DATA, buildSectionPageData } from './seedData';
import { PuckPageRecord, ArticleRecord, CmsSettingsRecord, FeedbackRecord } from './types';
import { ARTICLES_DATA } from '../articlesData';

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
    typeof (global._inMemoryPuckStore as any).getFeedbacks !== 'function'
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
    const defaultSettings: CmsSettingsRecord = {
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

    if (isDynamoConfigured()) {
      try {
        const settings = await dynamoAdapter.getCmsSettings();
        if (settings) return settings;
      } catch (e) {
        console.warn('[dbAdapter] DynamoDB getCmsSettings fallback:', e);
      }
    }

    const mem = (global as any)._inMemoryCmsSettings;
    if (mem) return mem;
    (global as any)._inMemoryCmsSettings = defaultSettings;
    return defaultSettings;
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
};
