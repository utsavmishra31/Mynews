import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { saveCampaignsSnapshot } from '@/lib/aws/s3Snapshot';
import { hashPassword, isPasswordHashed } from '@/lib/auth/passwordHash';

export async function GET() {
  try {
    const settings = await dbAdapter.getCmsSettings();

    // Sanitize users array so passwords are never exposed over the API
    const sanitizedUsers = (settings.users || []).map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));

    return NextResponse.json({
      status: 'success',
      settings: {
        ...settings,
        users: sanitizedUsers,
      },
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
    const { categories, authors, campaigns, users } = body;

    const current = await dbAdapter.getCmsSettings();

    // Securely hash passwords before persisting to DB
    let mergedUsers = users;
    if (Array.isArray(users)) {
      mergedUsers = users.map((u: any) => {
        const existing = current.users?.find((curr) => curr.id === u.id || curr.email === u.email);
        let rawPassword = u.password ? String(u.password).trim() : existing?.password || '12345678';
        
        // If not hashed yet, hash it now with salted PBKDF2
        const finalHashedPassword = isPasswordHashed(rawPassword)
          ? rawPassword
          : hashPassword(rawPassword);

        return {
          id: u.id,
          name: u.name,
          email: u.email,
          password: finalHashedPassword,
          role: u.role,
          createdAt: u.createdAt || new Date().toISOString(),
        };
      });
    }

    const updated = await dbAdapter.saveCmsSettings({
      ...(Array.isArray(categories) ? { categories } : {}),
      ...(Array.isArray(authors) ? { authors } : {}),
      ...(Array.isArray(campaigns) ? { campaigns } : {}),
      ...(Array.isArray(mergedUsers) ? { users: mergedUsers } : {}),
    });

    // Option B S3 Snapshot for Campaigns
    if (Array.isArray(campaigns)) {
      try {
        await saveCampaignsSnapshot(updated.campaigns || []);
      } catch (snapshotErr) {
        console.warn('[Campaigns Snapshot Sync] Non-blocking warning:', snapshotErr);
      }
    }

    // Sanitize response
    const sanitizedUsers = (updated.users || []).map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));

    return NextResponse.json({
      status: 'success',
      message: 'Settings updated successfully',
      settings: {
        ...updated,
        users: sanitizedUsers,
      },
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
