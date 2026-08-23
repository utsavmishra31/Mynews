import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySignedToken } from '@/lib/auth/sessionCrypto';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('mynews_cms_session');

    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({
        status: 'unauthenticated',
        authenticated: false,
      });
    }

    const verified = verifySignedToken(sessionCookie.value);
    if (!verified) {
      return NextResponse.json({
        status: 'unauthenticated',
        authenticated: false,
      });
    }

    return NextResponse.json({
      status: 'success',
      authenticated: true,
      user: {
        id: verified.id,
        name: verified.name,
        email: verified.email,
        role: verified.role,
      },
    });
  } catch {
    return NextResponse.json({
      status: 'unauthenticated',
      authenticated: false,
    });
  }
}
