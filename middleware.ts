import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = request.nextUrl;
  const host = (request.headers.get('host') || '').toLowerCase();

  // Support admin dashboard via dash.* subdomain with internal rewrite to /admin/*
  const isDashboardSubdomain =
    host.startsWith('dash.') ||
    request.headers.get('x-subdomain') === 'dash';

  if (isDashboardSubdomain) {
    const adminSession = request.cookies.get('admin_session');

    if (pathname.startsWith('/admin')) {
      const cleanPath = pathname.replace(/^\/admin/, '') || '/';
      return NextResponse.redirect(new URL(cleanPath, request.url));
    }

    const isLogin = pathname === '/login';

    if (!adminSession?.value && !isLogin) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (adminSession?.value && isLogin) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    url.pathname = `/admin${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const adminSession = request.cookies.get('admin_session');
    const isLogin = pathname === '/admin/login';

    if (!adminSession?.value && !isLogin) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    if (adminSession?.value && isLogin) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  // Exclude API routes and static assets
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
