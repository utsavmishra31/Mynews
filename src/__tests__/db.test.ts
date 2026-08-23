import { describe, it, expect } from 'vitest';
import { dbAdapter } from '@/lib/db/adapter';

describe('Database Adapter & Fallback Store', () => {
  it('operates in in-memory mode when AWS DynamoDB is not set', () => {
    expect(dbAdapter.isUsingDatabase()).toBe(false);
  });

  it('retrieves default home puck page without throwing', async () => {
    const homePage = await dbAdapter.getPuckPage('home');
    expect(homePage).not.toBeNull();
    expect(homePage?.data).toBeDefined();
  });

  it('saves and retrieves custom Puck page data in memory', async () => {
    const customData = {
      content: [
        {
          type: 'Heading',
          props: {
            id: 'heading-custom',
            title: 'Custom Test Page',
            size: 'h1',
            align: 'left',
          },
        },
      ],
      root: { props: { title: 'Test Title' } },
    };

    const saved = await dbAdapter.savePuckPage('custom-test', 'Custom Test', customData);
    expect(saved.slug).toBe('custom-test');

    const fetched = await dbAdapter.getPuckPage('custom-test');
    expect(fetched).not.toBeNull();
    expect(fetched?.data).toEqual(customData);
  });

  it('saves, retrieves, and queries articles with filters', async () => {
    const newArticle = {
      slug: 'test-breaking-discovery',
      title: 'Test Breaking Discovery',
      subtitle: 'A major test event occurred',
      description: 'Lead summary paragraph for testing.',
      content: ['First test paragraph.', 'Second test paragraph.'],
      paragraphs: [{ text: 'First test paragraph.' }, { text: 'Second test paragraph.' }],
      imageUrl: 'https://example.com/test.jpg',
      category: 'Science',
      authorName: 'Dr. Test Reporter',
      authorRole: 'Senior Science Desk',
      publishedAt: new Date().toISOString(),
      status: 'published' as const,
      isTopStory: true,
    };

    const saved = await dbAdapter.saveArticle(newArticle);
    expect(saved.slug).toBe('test-breaking-discovery');

    const fetched = await dbAdapter.getArticleBySlug('test-breaking-discovery');
    expect(fetched).not.toBeNull();
    expect(fetched?.title).toBe('Test Breaking Discovery');
    expect(fetched?.isTopStory).toBe(true);

    const scienceArticles = await dbAdapter.getArticles({ category: 'Science' });
    expect(scienceArticles.some((a) => a.slug === 'test-breaking-discovery')).toBe(true);

    const deleted = await dbAdapter.deleteArticle('test-breaking-discovery');
    expect(deleted).toBe(true);

    const afterDelete = await dbAdapter.getArticleBySlug('test-breaking-discovery');
    expect(afterDelete).toBeNull();
  });

  it('saves and retrieves CMS settings including ad campaigns with UTC scheduling and company name', async () => {
    const settings = await dbAdapter.getCmsSettings();
    expect(settings.categories).toBeDefined();
    expect(settings.campaigns).toBeDefined();
    expect(settings.campaigns!.length).toBeGreaterThan(0);

    const testCampaign = {
      id: 'campaign-test-1',
      name: 'Vitest Automated Sponsor Campaign',
      companyName: 'Global Vitest Sponsor LLC',
      slot: 'sidebar' as const,
      type: 'image' as const,
      sizeFormat: '300x250' as const,
      startDate: new Date(Date.UTC(2026, 7, 22, 0, 0, 0)).toISOString(),
      endDate: new Date(Date.UTC(2026, 8, 22, 23, 59, 59)).toISOString(),
      imageUrl: 'https://example.com/ad.jpg',
      mobileImageUrl: 'https://example.com/mobile-ad.jpg',
      linkUrl: 'https://example.com',
      status: 'draft' as const,
    };

    const updated = await dbAdapter.saveCmsSettings({
      campaigns: [...(settings.campaigns || []), testCampaign],
    });

    expect(updated.campaigns?.some((c) => c.id === 'campaign-test-1')).toBe(true);

    const reloaded = await dbAdapter.getCmsSettings();
    const found = reloaded.campaigns?.find((c) => c.name === 'Vitest Automated Sponsor Campaign');
    expect(found).toBeDefined();
    expect(found?.companyName).toBe('Global Vitest Sponsor LLC');
    expect(found?.status).toBe('draft');
    expect(found?.startDate).toBeDefined();
  });
});

