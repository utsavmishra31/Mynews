import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { ArticleRecord, PuckPageRecord, CmsSettingsRecord } from './types';

// ==============================================================================
// AWS DynamoDB Adapter (25 GB Free Forever Provisioned Mode)
// ==============================================================================

export const ARTICLES_TABLE = process.env.DYNAMO_ARTICLES_TABLE_NAME || 'mynews-articles';
export const PUCK_PAGES_TABLE = process.env.DYNAMO_PAGEBUILDER_TABLE_NAME || 'mynews-puck-pages';
export const SETTINGS_TABLE = process.env.DYNAMO_SETTINGS_TABLE_NAME || 'mynews-settings';

let docClientInstance: DynamoDBDocumentClient | null = null;

export function isDynamoConfigured(): boolean {
  return Boolean(
    (process.env.DYNAMO_ARTICLES_TABLE_NAME ||
      process.env.DYNAMO_PAGEBUILDER_TABLE_NAME ||
      process.env.DYNAMO_SETTINGS_TABLE_NAME ||
      process.env.USE_DYNAMODB === 'true') &&
    (process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION)
  );
}

export function getDynamoDocClient(): DynamoDBDocumentClient | null {
  if (!isDynamoConfigured()) {
    return null;
  }

  if (!docClientInstance) {
    const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
    const endpoint = process.env.AWS_DYNAMODB_ENDPOINT; // Optional: For DynamoDB Local / LocalStack

    const clientConfig: any = { region };

    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
      clientConfig.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      };
    }

    if (endpoint) {
      clientConfig.endpoint = endpoint;
    }

    const rawClient = new DynamoDBClient(clientConfig);
    docClientInstance = DynamoDBDocumentClient.from(rawClient, {
      marshallOptions: {
        removeUndefinedValues: true,
        convertClassInstanceToMap: true,
      },
    });
  }

  return docClientInstance;
}

export const dynamoAdapter = {
  async getPuckPage(slug: string): Promise<PuckPageRecord | null> {
    const docClient = getDynamoDocClient();
    if (!docClient) return null;

    try {
      const res = await docClient.send(new GetCommand({
        TableName: PUCK_PAGES_TABLE,
        Key: { slug },
      }));

      return (res.Item as PuckPageRecord) || null;
    } catch (error: any) {
      console.warn(`[DynamoDB] getPuckPage(${slug}) failed:`, error?.message || error);
      return null;
    }
  },

  async getPuckPages(prefix?: string): Promise<PuckPageRecord[]> {
    const docClient = getDynamoDocClient();
    if (!docClient) return [];

    try {
      const res = await docClient.send(new ScanCommand({
        TableName: PUCK_PAGES_TABLE,
        Limit: 100,
      }));
      let items = (res.Items as PuckPageRecord[]) || [];
      if (prefix) {
        items = items.filter((p) => p.slug.startsWith(prefix));
      }
      return items;
    } catch (error: any) {
      console.warn('[DynamoDB] getPuckPages failed:', error?.message || error);
      return [];
    }
  },

  async savePuckPage(slug: string, title: string, data: Record<string, unknown>): Promise<PuckPageRecord> {
    const docClient = getDynamoDocClient();
    const updatedAt = new Date().toISOString();
    const record: PuckPageRecord = {
      id: `page-${slug}`,
      slug,
      title,
      data,
      updatedAt,
    };

    if (!docClient) {
      throw new Error('DynamoDB client not configured');
    }

    await docClient.send(new PutCommand({
      TableName: PUCK_PAGES_TABLE,
      Item: record,
    }));

    return record;
  },

  async getArticles(filter?: {
    category?: string;
    status?: string;
    search?: string;
    isTopStory?: boolean;
    limit?: number;
    excludeSlug?: string;
  }): Promise<ArticleRecord[]> {
    const docClient = getDynamoDocClient();
    if (!docClient) return [];

    try {
      // Scan table with client-side filtering / limit
      const scanParams: any = {
        TableName: ARTICLES_TABLE,
        Limit: 100,
      };

      const res = await docClient.send(new ScanCommand(scanParams));
      let items = (res.Items as ArticleRecord[]) || [];

      // Apply in-memory filtering for rich search and category
      if (filter?.excludeSlug) {
        items = items.filter((a) => a.slug !== filter.excludeSlug);
      }

      if (filter?.category && filter.category !== 'All') {
        const catLower = filter.category.toLowerCase();
        items = items.filter((a) => (a.category || '').toLowerCase() === catLower);
      }

      if (filter?.status && filter.status !== 'all') {
        items = items.filter((a) => a.status === filter.status);
      }

      if (filter?.isTopStory !== undefined) {
        items = items.filter((a) => Boolean(a.isTopStory) === filter.isTopStory);
      }

      if (filter?.search) {
        const query = filter.search.toLowerCase();
        items = items.filter((a) =>
          (a.title || '').toLowerCase().includes(query) ||
          (a.category || '').toLowerCase().includes(query) ||
          (a.authorName || '').toLowerCase().includes(query) ||
          (a.description || '').toLowerCase().includes(query)
        );
      }

      // Sort by updatedAt descending
      items.sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.publishedAt || 0).getTime();
        const dateB = new Date(b.updatedAt || b.publishedAt || 0).getTime();
        return dateB - dateA;
      });

      if (filter?.limit && filter.limit > 0) {
        items = items.slice(0, filter.limit);
      }

      return items;
    } catch (error: any) {
      console.warn('[DynamoDB] getArticles failed:', error?.message || error);
      return [];
    }
  },

  async getArticleBySlug(slug: string): Promise<ArticleRecord | null> {
    const docClient = getDynamoDocClient();
    if (!docClient) return null;

    try {
      const res = await docClient.send(new GetCommand({
        TableName: ARTICLES_TABLE,
        Key: { slug },
      }));

      if (res.Item) {
        return res.Item as ArticleRecord;
      }

      // Try lowercased slug lookup
      if (slug !== slug.toLowerCase()) {
        const resLower = await docClient.send(new GetCommand({
          TableName: ARTICLES_TABLE,
          Key: { slug: slug.toLowerCase() },
        }));
        return (resLower.Item as ArticleRecord) || null;
      }

      return null;
    } catch (error: any) {
      console.warn(`[DynamoDB] getArticleBySlug(${slug}) failed:`, error?.message || error);
      return null;
    }
  },

  async saveArticle(article: ArticleRecord): Promise<ArticleRecord> {
    const docClient = getDynamoDocClient();
    if (!docClient) {
      throw new Error('DynamoDB client not configured');
    }

    const nowIso = new Date().toISOString();
    const record: ArticleRecord = {
      ...article,
      id: article.id || `article-${Date.now()}`,
      updatedAt: nowIso,
    };

    await docClient.send(new PutCommand({
      TableName: ARTICLES_TABLE,
      Item: record,
    }));

    return record;
  },

  async deleteArticle(slug: string): Promise<boolean> {
    const docClient = getDynamoDocClient();
    if (!docClient) return false;

    try {
      await docClient.send(new DeleteCommand({
        TableName: ARTICLES_TABLE,
        Key: { slug },
      }));

      // Also clean up puck page override
      try {
        await docClient.send(new DeleteCommand({
          TableName: PUCK_PAGES_TABLE,
          Key: { slug },
        }));
      } catch {}

      return true;
    } catch (error: any) {
      console.warn(`[DynamoDB] deleteArticle(${slug}) failed:`, error?.message || error);
      return false;
    }
  },

  async getCmsSettings(): Promise<CmsSettingsRecord | null> {
    const docClient = getDynamoDocClient();
    if (!docClient) return null;

    try {
      const res = await docClient.send(new GetCommand({
        TableName: SETTINGS_TABLE,
        Key: { id: 'global-cms-settings' },
      }));

      return (res.Item as CmsSettingsRecord) || null;
    } catch (error: any) {
      console.warn('[DynamoDB] getCmsSettings failed:', error?.message || error);
      return null;
    }
  },

  async saveCmsSettings(settings: CmsSettingsRecord): Promise<CmsSettingsRecord> {
    const docClient = getDynamoDocClient();
    if (!docClient) {
      throw new Error('DynamoDB client not configured');
    }

    await docClient.send(new PutCommand({
      TableName: SETTINGS_TABLE,
      Item: settings,
    }));

    return settings;
  },
};
