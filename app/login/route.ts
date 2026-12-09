import { NextRequest, NextResponse } from 'next/server';
import { requestOrigin, ACCESS_COOKIE, ACCESS_MAX_AGE, accessConfigured, createAccessToken, loginHTML, safeReturnPath, validAccessToken, validPassword } from '../../lib/site-access';
export const dynamic = 'force-dynamic';
const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
export function GET(request: NextRequest) {
  const next = safeReturnPath(request.nextUrl.searchParams.get('next'));
  return new NextResponse(loginHTML(next, accessConfigured() ? '' : 'Access is temporarily unavailable. Please try again later.', validAccessToken(request.cookies.get(ACCESS_COOKIE)?.value)), { headers });
}
export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== requestOrigin(request)) return new NextResponse('Forbidden', { status: 403 });
  if (!accessConfigured()) return new NextResponse(loginHTML('/', 'Access is temporarily unavailable. Please try again later.'), { status: 503, headers });
  if (Number(request.headers.get('content-length')) > 4096) return new NextResponse('Request too large', { status: 413 });
  let form: FormData;
  try { form = await request.formData(); } catch { return new NextResponse('Invalid form', { status: 400 }); }
  const next = safeReturnPath(typeof form.get('next') === 'string' ? form.get('next') as string : null);
  const candidate = form.get('password');
  if (typeof candidate !== 'string' || !validPassword(candidate)) {
    await new Promise(resolve => setTimeout(resolve, 750));
    return new NextResponse(loginHTML(next, 'Incorrect password. Please try again.'), { status: 401, headers });
  }
  const response = NextResponse.redirect(new URL(next, requestOrigin(request)), 303);
  response.headers.set('Cache-Control', 'private, no-store');
  response.cookies.set(ACCESS_COOKIE, createAccessToken(), { httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax', path: '/', maxAge: ACCESS_MAX_AGE });
  return response;
}
