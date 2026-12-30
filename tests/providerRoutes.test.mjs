import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const nextUrl = pathToFileURL(require.resolve('next/server')).href;
const { NextRequest } = await import(nextUrl);
const moduleUrl = source => 'data:text/javascript;base64,' + Buffer.from(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText).toString('base64');
const providerUrl = moduleUrl(readFileSync('src/lib/server/providerId.ts', 'utf8').replace("import 'server-only';", ''));
const config = { PROVIDER_ID_REDIRECT_URI: 'http://localhost:3000/providerid', HEALTH_ID_CLIENT_ID: 'test-client', HEALTH_ID_CLIENT_SECRET: 'test-secret', PROVIDER_ID_CLIENT_ID: 'test-provider', PROVIDER_ID_SECRET_KEY: 'test-provider-secret' };
const saved = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
const savedFetch = globalThis.fetch;
Object.assign(process.env, config);
after(() => { for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } globalThis.fetch = savedFetch; });
let units, logins, upstream;
globalThis.__providerRouteMocks = {
  units: async () => units,
  sessions: { loginProvider: async (profile, unit, oldToken) => { logins.push({ profile, unit, oldToken }); return 'c'.repeat(64); } },
};
function route(file) {
  return import(moduleUrl(readFileSync(file, 'utf8')
    .replace("from 'next/server'", `from '${nextUrl}'`)
    .replace("from '@/lib/server/providerId'", `from '${providerUrl}'`)
    .replace("import { loadLoginServiceUnits } from '@/lib/server/masterData';", 'const loadLoginServiceUnits = globalThis.__providerRouteMocks.units;')
    .replace("import { COOKIE_NAME, cookieOptions, sessions } from '@/lib/server/session';", "const sessions = globalThis.__providerRouteMocks.sessions; const COOKIE_NAME = 'health_session'; const cookieOptions = { httpOnly: true, sameSite: 'lax', path: '/' };")
  ));
}
const { POST } = await route('src/app/api/auth/providerid/route.ts');
const { GET } = await route('src/app/providerid/route.ts');
beforeEach(() => {
  units = [{ hoscode: '00002', hosname: 'Org 2' }]; logins = []; upstream = [];
  globalThis.fetch = async url => { upstream.push(url); return Response.json({ status: 200, data: url.endsWith('/profile') ? { provider_id: 'test-id', name_th: 'Test', organization: [{ hcode: '00002' }] } : { access_token: 'test-token' } }); };
});
const start = (origin = 'http://localhost:3000', code = '00002') => POST(new NextRequest('http://localhost:3000/api/auth/providerid', { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ unitCode: code }) }));
async function callbackRequest() {
  const response = await start();
  const state = new URL((await response.json()).url).searchParams.get('state');
  const cookie = response.cookies.get('providerid_state').value;
  return new NextRequest(`http://localhost:3000/providerid?code=auth-code&state=${state}`, { headers: { cookie: `providerid_state=${cookie}; health_session=old-session` } });
}

test('start rejects foreign origins and inactive units before setting flow cookies', async () => {
  assert.equal((await start('https://foreign.example')).status, 403);
  const response = await start('http://localhost:3000', '00003');
  assert.equal(response.status, 400);
  assert.equal(response.cookies.has('providerid_state'), false);
});

test('callback creates app session, clears state and redirects without code or token in URL', async () => {
  const response = await GET(await callbackRequest());
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('location'), 'http://localhost:3000/dashboard');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.cookies.get('health_session').value, 'c'.repeat(64));
  assert.equal(response.cookies.get('providerid_state').value, '');
  assert.equal(logins.length, 1);
  assert.equal(logins[0].unit.code, '00002');
  assert.equal(logins[0].oldToken, 'old-session');
  assert.equal(upstream.length, 3);
});

test('callback rejects missing state and disabled master units without requesting tokens', async () => {
  let response = await GET(new NextRequest('http://localhost:3000/providerid?code=code&state=wrong'));
  assert.equal(new URL(response.headers.get('location')).searchParams.get('auth_error'), 'state');
  const request = await callbackRequest();
  units = [];
  response = await GET(request);
  assert.equal(new URL(response.headers.get('location')).searchParams.get('auth_error'), 'unit');
  assert.equal(upstream.length, 0);
  assert.equal(logins.length, 0);
});

test('upstream failure redirects with a safe error and issues no session', async () => {
  const request = await callbackRequest();
  globalThis.fetch = async () => Response.json({ message: 'private-secret', status: 401 }, { status: 401 });
  const response = await GET(request);
  assert.equal(new URL(response.headers.get('location')).searchParams.get('auth_error'), 'provider');
  assert.equal(response.cookies.has('health_session'), false);
  assert.equal(logins.length, 0);
  assert.equal((await response.text()).includes('private-secret'), false);
});
