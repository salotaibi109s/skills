import { NextResponse, type NextRequest } from 'next/server';

/**
 * Multi-tenant routing: lamsa.hajzi.app/...  →  /s/lamsa/...
 * Set ROOT_DOMAIN (e.g. hajzi.app). Locally, lamsa.localhost:3000 also works.
 */
export function middleware(req: NextRequest) {
  const host = (req.headers.get('host') || '').split(':')[0].toLowerCase();
  const root = (process.env.ROOT_DOMAIN || 'hajzi.app').toLowerCase();
  const { pathname } = req.nextUrl;

  let sub: string | null = null;
  if (host.endsWith('.' + root)) sub = host.slice(0, -(root.length + 1));
  else if (host.endsWith('.localhost')) sub = host.slice(0, -'.localhost'.length);

  if (!sub || sub === 'www' || sub.includes('.')) return NextResponse.next();
  if (pathname.startsWith('/s/') || pathname.startsWith('/api/') || pathname.startsWith('/_next/')) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/s/${sub}${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
