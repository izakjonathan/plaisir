import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as access from '../lib/site-access.ts';
import * as maintenance from '../lib/maintenance.ts';
import * as publicPages from '../lib/public-pages.ts';

test('shared access rejects missing, tampered, expired and password-rotated sessions', () => {
  const saved = process.env.SITE_PASSWORD;
  try {
    process.env.SITE_PASSWORD = 'a-test-password-with-at-least-20-characters';
    const now = 1796846400000;
    const token = access.createAccessToken(now);
    assert.equal(access.validPassword(process.env.SITE_PASSWORD), true);
    assert.equal(access.validPassword('wrong'), false);
    assert.equal(access.validAccessToken(undefined, now), false);
    assert.equal(access.validAccessToken(token, now), true);
    assert.equal(access.validAccessToken(token.replace(/.$/, token.endsWith('0') ? '1' : '0'), now), false);
    assert.equal(access.validAccessToken(token, now + access.ACCESS_MAX_AGE * 1000), false);
    process.env.SITE_PASSWORD = 'a-different-password-with-20-characters';
    assert.equal(access.validAccessToken(token, now), false);
    delete process.env.SITE_PASSWORD;
    assert.equal(access.validAccessToken(token, now), false);
    assert.equal(access.validPassword(''), false);
  } finally { if (saved === undefined) delete process.env.SITE_PASSWORD; else process.env.SITE_PASSWORD = saved; }
});
test('return links cannot leave the website and login escapes form values', () => {
  for (const value of ['https://evil.example', '//evil.example', '/\\evil.example', '/login', '/logout', '/\r\nevil']) assert.equal(access.safeReturnPath(value), '/');
  assert.equal(access.safeReturnPath('/financials-v2?case=base'), '/financials-v2?case=base');
  assert.ok(!access.loginHTML('/?x="<script>bad</script>').includes('<script>'));
});
test('every page and resource requires a verified session before maintenance exceptions', () => {
  const exports: Record<string, (request: unknown) => Response> = {};
  class ResponseMock extends Response { static next() { return new Response(null); } static redirect(url: URL) { return new Response(null, {status:307,headers:{location:url.href}}); } }
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../proxy.ts', import.meta.url), 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {exports,URL,require:(name:string)=>name==='next/server'?{NextResponse:ResponseMock}:name==='./lib/site-access'?{...access,validAccessToken:(token:string)=>token==='verified'}:name==='./lib/public-pages'?publicPages:maintenance});
  const request = (path: string, token?: string, method='GET') => exports.proxy({nextUrl:new URL(path,'https://plaisir.example'),url:`https://plaisir.example${path}`,method,headers:new Headers(),cookies:{get:()=>token?{value:token}:undefined}});
  for (const path of ['/', '/seed', '/admin', '/investors?preview=draft', '/financials', '/financials-v2', '/brand/cover.webp', '/_next/image?url=/brand/cover.webp&w=640&q=75']) {
    assert.equal(request(path).status, 307);
    assert.equal(request(path, 'forged').status, 307);
    assert.equal(request(path, 'verified').status, 200);
  }
  for (const path of ['/api/editor/content', '/api/editor/upload', '/api/editor/assets', '/media/01234567-89ab-cdef-0123-456789abcdef', '/forecasts/Plaisir-Investor-Forecast.pdf']) assert.equal(request(path).status,401);
  assert.equal(request('/admin', undefined, 'POST').status,401);
  assert.equal(request('/login').status,200);
  assert.equal(maintenance.COMING_SOON,false);
  assert.equal(publicPages.MENU_VISIBLE && publicPages.FINANCIALS_VISIBLE && publicPages.EXPERIENCE_VISIBLE,true);
});
