import { isMongoConfigured, getMongoDatabase } from './mongodb';
import { INITIAL_PUCK_HOME_DATA } from './seedData';
import { PuckPageRecord, ArticleRecord, CmsSettingsRecord } from './types';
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

  savePuckPage(slug: string, title: string, data: Record<string, unknown>): PuckPageRecord {
    const existing = this.pages.get(slug);
    const record: PuckPageRecord = {
      id: existing?.id || `page-${Date.now()}`,
      slug,
      title,
      data,
      updatedAt: new Date().toISOString(),
    };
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
    let list = Array.from(this.articles.values());

    if (filter?.excludeSlug) {
      list = list.filter((a) => a.slug !== filter.excludeSlug);
    }
    if (filter?.category && filter.category !== 'All') {
      list = list.filter((a) => a.category.toLowerCase() === filter.category!.toLowerCase());
    }
    if (filter?.status && filter.status !== 'all') {
      list = list.filter((a) => a.status === filter.status);
    }
    if (filter?.isTopStory !== undefined) {
      list = list.filter((a) => Boolean(a.isTopStory) === filter.isTopStory);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q)
      );
    }

    // Default: Sort by updatedAt / publishedAt descending
    list.sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.publishedAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.publishedAt || 0).getTime();
      return timeB - timeA;
    });

    if (filter?.limit && filter.limit > 0) {
      list = list.slice(0, filter.limit);
    }

    return list;
  }

  getArticleBySlug(slug: string): ArticleRecord | null {
    const normalized = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    return this.articles.get(slug) || this.articles.get(normalized) || null;
  }

  saveArticle(article: ArticleRecord): ArticleRecord {
    const existing = this.articles.get(article.slug);
    const nowIso = new Date().toISOString();
    const record: ArticleRecord = {
      ...existing,
      ...article,
      id: existing?.id || article.id || `article-${Date.now()}`,
      updatedAt: nowIso,
    };
    this.articles.set(article.slug, record);
    return record;
  }

  deleteArticle(slug: string): boolean {
    return this.articles.delete(slug);
  }
}

declare global {
  // eslint-disable-next-line no-var
  var _inMemoryPuckStore: InMemoryStore | undefined;
}

function getMemoryStore(): InMemoryStore {
  if (!global._inMemoryPuckStore || typeof (global._inMemoryPuckStore as any).getArticles !== 'function') {
    global._inMemoryPuckStore = new InMemoryStore();
  }
  return global._inMemoryPuckStore;
}

export const dbAdapter = {
  isUsingDatabase(): boolean {
    return isMongoConfigured();
  },

  async getPuckPage(slug: string): Promise<PuckPageRecord | null> {
    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const doc = await db.collection('puck_pages').findOne({ slug });
          if (doc) {
            const { _id, ...rest } = doc;
            return {
              id: (rest.id as string) || _id.toString(),
              ...rest,
            } as PuckPageRecord;
          }
        }
      } catch (e) {
        console.warn('Falling back to in-memory store for puck_pages:', e);
      }
    }
    return getMemoryStore().getPuckPage(slug);
  },

  async savePuckPage(
    slug: string,
    title: string,
    data: Record<string, unknown>
  ): Promise<PuckPageRecord> {
    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const updatedAt = new Date().toISOString();
          const existing = await db.collection('puck_pages').findOne({ slug });
          const id = existing?.id || `page-${Date.now()}`;
          const record: PuckPageRecord = { id, slug, title, data, updatedAt };

          await db.collection('puck_pages').updateOne(
            { slug },
            { $set: record },
            { upsert: true }
          );
          return record;
        }
      } catch (e) {
        console.warn('Falling back to in-memory store for puck_pages:', e);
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
    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const query: Record<string, unknown> = {};
          if (filter?.excludeSlug) {
            query.slug = { $ne: filter.excludeSlug };
          }
          if (filter?.category && filter.category !== 'All') {
            query.category = { $regex: new RegExp(`^${filter.category}$`, 'i') };
          }
          if (filter?.status && filter.status !== 'all') {
            query.status = filter.status;
          }
          if (filter?.isTopStory !== undefined) {
            query.isTopStory = filter.isTopStory;
          }
          if (filter?.search) {
            query.$or = [
              { title: { $regex: filter.search, $options: 'i' } },
              { category: { $regex: filter.search, $options: 'i' } },
              { authorName: { $regex: filter.search, $options: 'i' } },
              { description: { $regex: filter.search, $options: 'i' } },
            ];
          }

          let cursor = db.collection('articles').find(query).sort({ updatedAt: -1, publishedAt: -1 });
          if (filter?.limit && filter.limit > 0) {
            cursor = cursor.limit(filter.limit);
          }

          const docs = await cursor.toArray();
          if (docs && docs.length > 0) {
            return docs.map((doc) => {
              const { _id, ...rest } = doc;
              return {
                id: (rest.id as string) || _id.toString(),
                ...rest,
              } as ArticleRecord;
            });
          }
        }
      } catch (e) {
        console.warn('Falling back to in-memory store for articles:', e);
      }
    }
    return getMemoryStore().getArticles(filter);
  },

  async getArticleBySlug(slug: string): Promise<ArticleRecord | null> {
    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const doc = await db.collection('articles').findOne({
            $or: [{ slug }, { slug: slug.toLowerCase() }],
          });
          if (doc) {
            const { _id, ...rest } = doc;
            return {
              id: (rest.id as string) || _id.toString(),
              ...rest,
            } as ArticleRecord;
          }
        }
      } catch (e) {
        console.warn('Falling back to in-memory store for single article:', e);
      }
    }
    return getMemoryStore().getArticleBySlug(slug);
  },

  async saveArticle(article: ArticleRecord): Promise<ArticleRecord> {
    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const nowIso = new Date().toISOString();
          const existing = await db.collection('articles').findOne({ slug: article.slug });
          const id = existing?.id || article.id || `article-${Date.now()}`;
          const record: ArticleRecord = {
            ...existing,
            ...article,
            id,
            updatedAt: nowIso,
          };

          await db.collection('articles').updateOne(
            { slug: article.slug },
            { $set: record },
            { upsert: true }
          );
          return record;
        }
      } catch (e) {
        console.warn('Falling back to in-memory store to save article:', e);
      }
    }
    return getMemoryStore().saveArticle(article);
  },

  async deleteArticle(slug: string): Promise<boolean> {
    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const res = await db.collection('articles').deleteOne({ slug });
          // Also clean up any associated puck page override
          await db.collection('puck_pages').deleteOne({ slug });
          return res.deletedCount > 0;
        }
      } catch (e) {
        console.warn('Falling back to in-memory store to delete article:', e);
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
    };

    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          const doc = await db.collection('cms_settings').findOne({ id: 'global-cms-settings' });
          if (doc) {
            const { _id, ...rest } = doc;
            return rest as CmsSettingsRecord;
          }
        }
      } catch (e) {
        console.warn('Falling back to in-memory settings:', e);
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

    if (isMongoConfigured()) {
      try {
        const db = await getMongoDatabase();
        if (db) {
          await db.collection('cms_settings').updateOne(
            { id: 'global-cms-settings' },
            { $set: updated },
            { upsert: true }
          );
          return updated;
        }
      } catch (e) {
        console.warn('Falling back to in-memory settings save:', e);
      }
    }

    (global as any)._inMemoryCmsSettings = updated;
    return updated;
  },
};

