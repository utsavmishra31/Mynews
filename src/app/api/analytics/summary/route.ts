import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7d';

    const summary = await dbAdapter.getAnalyticsSummary(range);

    return NextResponse.json({
      status: 'success',
      data: summary,
    });
  } catch (error) {
    console.error('[API /api/analytics/summary Error]:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to fetch analytics summary' },
      { status: 500 }
    );
  }
}
