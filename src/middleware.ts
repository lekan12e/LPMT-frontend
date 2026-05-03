import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const refreshToken = request.cookies.get('refreshToken')?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isPublic   = pathname.startsWith('/_next') || pathname.startsWith('/favicon');

  if (isPublic) return NextResponse.next();

  // Redirect unauthenticated users to login for protected routes.
  if (!refreshToken && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Do NOT redirect cookie-bearing users away from auth pages.
  // The cookie may be present but invalid (expired session, server restart).
  // If we redirect to /board and getMe fails there, baseQueryWithReauth redirects
  // back to /login — creating an infinite loop. Let AuthProvider handle this
  // client-side after validating the session with the real API.

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
