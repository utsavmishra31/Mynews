import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  const isSubdomain = host.startsWith('mediatech.') || host.startsWith('admin.');
  const sessionCookie = request.cookies.get('mynews_cms_session');
  const isAuthenticated = Boolean(sessionCookie && sessionCookie.value);

  // 1. Subdomain Handling (e.g. mediatech.domain.com or mediatech.localhost:3000)
  if (isSubdomain) {
    // If visitor hits the root of mediatech subdomain ("/")
    if (pathname === '/') {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = isAuthenticated ? '/dashboard' : '/signin';
      return NextResponse.rewrite(targetUrl);
    }
  }

  // 2. Private Protected CMS & Backoffice Routes
  const isProtectedPath =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/campaigns') ||
    pathname.startsWith('/stories') ||
    pathname.startsWith('/create-story') ||
    pathname.startsWith('/pagebuilder') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/admin/editor');

  if (isProtectedPath && !isAuthenticated) {
    // On private paths without session, client CmsAuthGuard handles login view, or redirect
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
