import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { AnalyticsBeaconPayload } from '@/lib/db/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    let body: Partial<AnalyticsBeaconPayload>;
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      body = await request.json();
    } else {
      const text = await request.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = {};
      }
    }

    if (!body || !body.slug) {
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    // Capture headers for geo/device/source if not provided
    const userAgent = request.headers.get('user-agent') || '';
    const isMobile = /mobile|iphone|android|ipad/i.test(userAgent);
    const device = body.device || (isMobile ? 'mobile' : 'desktop');

    const referrer = body.referrer || request.headers.get('referer') || '';
    let source = body.source || 'direct';
    if (referrer.includes('google.')) source = 'google';
    else if (referrer.includes('whatsapp') || referrer.includes('wa.me')) source = 'whatsapp';
    else if (referrer.includes('facebook') || referrer.includes('fb.me')) source = 'facebook';
    else if (referrer.includes('t.co') || referrer.includes('twitter')) source = 'twitter';
    else if (referrer && !referrer.includes('localhost') && !referrer.includes('mynews')) source = 'referral';

    const payload: AnalyticsBeaconPayload = {
      slug: String(body.slug),
      title: body.title,
      category: body.category,
      authorName: body.authorName,
      timeSpentSeconds: Math.max(0, Number(body.timeSpentSeconds) || 0),
      maxScrollPercentage: Math.max(0, Math.min(100, Number(body.maxScrollPercentage) || 0)),
      referrer,
      source,
      device,
      socialShares: body.socialShares || {},
      adClicks: Number(body.adClicks) || 0,
      adImpressions: Number(body.adImpressions) || 1,
      timestamp: new Date().toISOString(),
    };

    await dbAdapter.recordAnalyticsBeacon(payload);

    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error) {
    console.warn('[Analytics Track Error]:', error);
    return NextResponse.json({ status: 'ok' }, { status: 200 });
  }
}
