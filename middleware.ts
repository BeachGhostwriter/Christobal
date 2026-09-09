import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Must match the fallback chain in lib/auth.ts exactly, or a validly-signed
// session token will fail verification here and silently bounce back to '/'.
const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || process.env.CHRISTOBAL_SECRET || 'christobal-dev-secret-change-in-production'
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/dashboard') || pathname.startsWith('/api/data')) {
    const token = req.cookies.get('christobal_session')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/', req.url));
    }
    try {
      await jwtVerify(token, SECRET);
      return NextResponse.next();
    } catch {
      const res = NextResponse.redirect(new URL('/', req.url));
      res.cookies.delete('christobal_session');
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/data/:path*'],
};
