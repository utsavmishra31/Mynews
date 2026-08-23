import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('mynews_cms_session');

    return NextResponse.json({
      status: 'success',
      message: 'Logged out successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Logout failed' },
      { status: 500 }
    );
  }
}
