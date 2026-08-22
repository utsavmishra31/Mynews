import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';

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
