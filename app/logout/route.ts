import { NextRequest, NextResponse } from 'next/server';
import { requestOrigin, ACCESS_COOKIE } from '../../lib/site-access';
export function POST(request: NextRequest) {
  if (request.headers.get('origin') !== requestOrigin(request)) return new NextResponse('Forbidden', { status: 403 });
  const response = NextResponse.redirect(new URL('/login', requestOrigin(request)), 303);
  response.cookies.set(ACCESS_COOKIE, '', { httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax', path: '/', maxAge: 0 });
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
