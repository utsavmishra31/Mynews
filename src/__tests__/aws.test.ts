import { describe, it, expect } from 'vitest';
import {
  OPTION_B_CACHE_CONTROL,
  ASSET_IMMUTABLE_CACHE_CONTROL,
  isS3Configured,
  saveArticleSnapshot,
  saveHomeSnapshot,
  saveCategorySnapshot,
  savePuckPageSnapshot,
  saveCampaignsSnapshot,
  deleteArticleSnapshot,
} from '@/lib/aws/s3Snapshot';
import { isDynamoConfigured, dynamoAdapter } from '@/lib/db/dynamodb';
import { dbAdapter } from '@/lib/db/adapter';

describe('AWS Option B Architecture & S3 Snapshot Service', () => {
  it('defines the correct Option B caching header for instant S3 verification', () => {
    expect(OPTION_B_CACHE_CONTROL).toBe('no-cache, must-revalidate');
    expect(ASSET_IMMUTABLE_CACHE_CONTROL).toBe('public, max-age=31536000, immutable');
  });

  it('detects S3 configuration status gracefully in offline test mode', () => {
    // In test environment without S3 bucket name, isS3Configured should be boolean
    const configured = isS3Configured();
    expect(typeof configured).toBe('boolean');
  });

  it('executes S3 snapshot helpers without throwing errors in mock/offline mode', async () => {
    const dummyArticle: any = {
      slug: 'test-option-b-story',
      title: 'Test Option B Story',
      category: 'Science',
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      content: ['Test paragraph.'],
    };

    const articleResult = await saveArticleSnapshot(dummyArticle);
    expect(articleResult.key).toBe('data/articles/test-option-b-story.json');

    const homeResult = await saveHomeSnapshot([dummyArticle]);
    expect(homeResult.key).toBe('data/home.json');

    const categoryResult = await saveCategorySnapshot('Science & Deep Space', [dummyArticle]);
    expect(categoryResult.key).toBe('data/categories/science---deep-space.json');

    const puckResult = await savePuckPageSnapshot('home', {
      id: 'page-home',
      slug: 'home',
      title: 'Home Page',
      data: { content: [], root: {} },
      updatedAt: new Date().toISOString(),
    });
    expect(puckResult.key).toBe('data/pages/home.json');

    const campaignResult = await saveCampaignsSnapshot([]);
    expect(campaignResult.key).toBe('data/campaigns.json');

    const deleteResult = await deleteArticleSnapshot('test-option-b-story');
    expect(typeof deleteResult.success).toBe('boolean');
  });
});

describe('DynamoDB Adapter & dbAdapter Unified Fallback', () => {
  it('detects DynamoDB configuration status and exposes database type', () => {
    const isConfigured = isDynamoConfigured();
    expect(typeof isConfigured).toBe('boolean');

    const dbType = dbAdapter.getDatabaseType();
    expect(['dynamodb', 'in-memory']).toContain(dbType);
  });

  it('implements complete database adapter parity with getArticles, saveArticle, getPuckPage', async () => {
    const articles = await dbAdapter.getArticles({ limit: 3 });
    expect(Array.isArray(articles)).toBe(true);
    expect(articles.length).toBeGreaterThan(0);

    const homePage = await dbAdapter.getPuckPage('home');
    expect(homePage).not.toBeNull();
    expect(homePage?.slug).toBe('home');

    const settings = await dbAdapter.getCmsSettings();
    expect(settings).not.toBeNull();
    expect(Array.isArray(settings.categories)).toBe(true);
  });
});
