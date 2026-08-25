import { describe, it, expect } from 'vitest';
import { GET as getPuck, POST as savePuck } from '@/app/api/puck/route';
import { GET as getSettings, POST as saveSettings } from '@/app/api/settings/route';
import { NextRequest } from 'next/server';

describe('Puck Page API Routes', () => {
  it('GET /api/puck returns starter homepage layout data', async () => {
    const req = new NextRequest('http://localhost:3000/api/puck?path=home');
    const res = await getPuck(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.status).toBe('success');
    expect(json.data).toBeDefined();
    expect(Array.isArray(json.data.content)).toBe(true);
  });

  it('POST /api/puck saves layout data', async () => {
    const customLayout = {
      content: [
        {
          type: 'Heading',
          props: {
            id: 'heading-1',
            title: 'Saved Via API',
            size: 'h1',
            align: 'left',
          },
        },
      ],
      root: { props: { title: 'Test Layout' } },
    };

    const req = new NextRequest('http://localhost:3000/api/puck', {
      method: 'POST',
      body: JSON.stringify({
        path: 'test-page',
        title: 'Test Page',
        data: customLayout,
      }),
    });

    const res = await savePuck(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
    expect(json.data.slug).toBe('test-page');
  });

  it('POST /api/puck returns 400 when data is missing', async () => {
    const req = new NextRequest('http://localhost:3000/api/puck', {
      method: 'POST',
      body: JSON.stringify({
        path: 'test-page',
      }),
    });

    const res = await savePuck(req);
    expect(res.status).toBe(400);
  });
});

describe('Settings & Campaigns API Routes', () => {
  it('GET /api/settings returns settings with categories and campaigns', async () => {
    const res = await getSettings();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
    expect(json.settings).toBeDefined();
    expect(json.settings.categories.length).toBeGreaterThan(0);
    expect(Array.isArray(json.settings.campaigns)).toBe(true);
  });

  it('POST /api/settings updates campaigns', async () => {
    const newCampaign = {
      id: 'test-campaign-api',
      name: 'API Campaign Test',
      companyName: 'API Test Sponsor Inc',
      slot: 'in_article',
      type: 'image',
      sizeFormat: '728x90',
      imageUrl: 'https://example.com/banner.png',
      linkUrl: 'https://example.com',
      status: 'active',
    };

    const req = new NextRequest('http://localhost:3000/api/settings', {
      method: 'POST',
      body: JSON.stringify({
        campaigns: [newCampaign],
      }),
    });

    const res = await saveSettings(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
    expect(json.settings.campaigns.some((c: any) => c.id === 'test-campaign-api')).toBe(true);
  });
});

describe('Feedback API Routes', () => {
  it('GET /api/feedback returns list of submissions', async () => {
    const { GET: getFeedback } = await import('@/app/api/feedback/route');
    const res = await getFeedback();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
    expect(Array.isArray(json.feedbacks)).toBe(true);
  });

  it('POST /api/feedback saves new feedback and returns 200', async () => {
    const { POST: postFeedback } = await import('@/app/api/feedback/route');
    const req = new NextRequest('http://localhost:3000/api/feedback', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        email: 'john.doe@example.com',
        topic: 'Feedback',
        message: 'This is a great website!',
      }),
    });
    const res = await postFeedback(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
    expect(json.feedback).toBeDefined();
    expect(json.feedback.firstName).toBe('John');
  });
});

describe('Analytics API Routes', () => {
  it('GET /api/analytics/summary returns aggregated analytics data', async () => {
    const { GET: getSummary } = await import('@/app/api/analytics/summary/route');
    const req = new NextRequest('http://localhost:3000/api/analytics/summary?range=7d');
    const res = await getSummary(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
    expect(json.data).toBeDefined();
    expect(json.data.totalPageviews).toBeGreaterThan(0);
    expect(Array.isArray(json.data.topArticles)).toBe(true);
    expect(Array.isArray(json.data.trafficSources)).toBe(true);
  });

  it('POST /api/analytics/track consumes single beacon telemetry payload', async () => {
    const { POST: postTrack } = await import('@/app/api/analytics/track/route');
    const req = new NextRequest('http://localhost:3000/api/analytics/track', {
      method: 'POST',
      body: JSON.stringify({
        slug: 'global-markets-rally',
        timeSpentSeconds: 120,
        maxScrollPercentage: 80,
        socialShares: { whatsapp: 1 },
        adClicks: 1,
      }),
    });
    const res = await postTrack(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('success');
  });
});


