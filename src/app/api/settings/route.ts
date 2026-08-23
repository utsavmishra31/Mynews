import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { saveCampaignsSnapshot } from '@/lib/aws/s3Snapshot';

export async function GET() {
  try {
    const settings = await dbAdapter.getCmsSettings();
    return NextResponse.json({
      status: 'success',
      settings,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error in GET /api/settings:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { categories, authors, campaigns } = body;

    const updated = await dbAdapter.saveCmsSettings({
      ...(Array.isArray(categories) ? { categories } : {}),
      ...(Array.isArray(authors) ? { authors } : {}),
      ...(Array.isArray(campaigns) ? { campaigns } : {}),
    });

    // Option B S3 Snapshot for Campaigns
    if (Array.isArray(campaigns)) {
      try {
        await saveCampaignsSnapshot(updated.campaigns || []);
      } catch (snapshotErr) {
        console.warn('[Campaigns Snapshot Sync] Non-blocking warning:', snapshotErr);
      }
    }

    return NextResponse.json({
      status: 'success',
      message: 'Settings updated successfully',
      settings: updated,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error in POST /api/settings:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to save settings' },
      { status: 500 }
    );
  }
}
