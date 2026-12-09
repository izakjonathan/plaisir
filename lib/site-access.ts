import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const ACCESS_COOKIE = 'plaisir_access';
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 7;

function password() { return process.env.SITE_PASSWORD || ''; }
export function accessConfigured() { return password().length >= 20; }
export function validPassword(candidate: string) {
  if (!accessConfigured() || candidate.length > 256) return false;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(candidate), digest(password()));
}
function signature(value: string) {
  return createHmac('sha256', password()).update(`plaisir-access-v1:${value}`).digest('hex');
}
export function createAccessToken(now = Date.now()) {
  if (!accessConfigured()) throw new Error('Website access is not configured.');
  const expires = String(Math.floor(now / 1000) + ACCESS_MAX_AGE);
  return `${expires}.${signature(expires)}`;
}
export function validAccessToken(token: string | undefined, now = Date.now()) {
  if (!accessConfigured() || !token || !/^\d{10}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expires, mac] = token.split('.');
  const remaining = Number(expires) - Math.floor(now / 1000);
  return remaining > 0 && remaining <= ACCESS_MAX_AGE &&
    timingSafeEqual(Buffer.from(mac, 'hex'), Buffer.from(signature(expires), 'hex'));
}
export function safeReturnPath(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\r\n]/.test(value)) return '/';
  try {
    const url = new URL(value, 'https://plaisir.invalid');
    if (url.origin !== 'https://plaisir.invalid' || /^\/(login|logout)(\/|$)/.test(url.pathname)) return '/';
    return url.pathname + url.search;
  } catch { return '/'; }
}
const escapeHTML = (value: string) => value.replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]!));
export function loginHTML(next: string, error = '', signedIn = false) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#263d32"><meta name="robots" content="noindex,nofollow,noarchive"><title>Plaisir · Private access</title><style>
@font-face{font-family:Agilera;src:url('/fonts/Agilera.woff')}*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#263d32;color:#d8b15b}body{font-family:Arial,sans-serif}main{min-height:100svh;display:grid;place-items:center;padding:32px 24px}.access{width:100%;max-width:380px}h1{font-family:Agilera,serif;font-size:clamp(72px,20vw,108px);font-weight:400;line-height:1;margin:0 0 32px}p{font-size:16px;line-height:1.6;margin:0 0 32px}label{display:block;font-size:14px;margin-bottom:12px}input,button,a{font:inherit}input{width:100%;border:1px solid #d8b15b;border-radius:0;background:transparent;color:#fff;padding:16px;font-size:16px}button,.continue{display:block;width:100%;margin-top:20px;padding:16px;border:1px solid #d8b15b;background:#d8b15b;color:#263d32;cursor:pointer;text-align:center;text-decoration:none}input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #fff;outline-offset:4px}.error{margin:16px 0 0;color:#fff;font-size:14px}.secondary{background:transparent;color:#d8b15b}</style></head><body><main><div class="access"><h1>Plaisir</h1><p>${signedIn ? 'You are signed in.' : 'A private look inside Plaisir. Enter the shared password to continue.'}</p>${signedIn ? `<a class="continue" href="${escapeHTML(next)}">Continue to website</a><form method="post" action="/logout"><button class="secondary" type="submit">Log out</button></form>` : `<form method="post" action="/login"><input type="hidden" name="next" value="${escapeHTML(next)}"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256"${error ? ' aria-invalid="true" aria-describedby="error"' : ''}>${error ? `<p class="error" id="error" role="alert">${escapeHTML(error)}</p>` : ''}<button type="submit">Enter Plaisir</button></form>`}</div></main></body></html>`;
}

export function authorizedRequest(request: Request) {
  const cookie = (request.headers.get('cookie') || '').split(';').map(value => value.trim()).find(value => value.startsWith(`${ACCESS_COOKIE}=`));
  return validAccessToken(cookie?.slice(ACCESS_COOKIE.length + 1));
}
export function accessDenied() {
  return new Response('Authentication required', { status: 401, headers: { 'Cache-Control': 'private, no-store' } });
}

// Next may use an internal hostname in request.url; preserve the browser host.
export function requestOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (host) url.host = host;
  return url.origin;
}
