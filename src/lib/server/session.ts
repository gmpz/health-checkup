import 'server-only';
import { cookies } from 'next/headers';
import { SESSION_TTL_MS } from './sessionStore';
import { createPersistentSessionStore } from './persistentSessionStore';

// Version the in-memory demo store when its master seed changes. Next dev keeps
// globalThis across hot reloads, so a previous package seed otherwise persists.
const state = globalThis as typeof globalThis & { healthPersistentSessionStoreV1?: ReturnType<typeof createPersistentSessionStore> };
export const sessions = state.healthPersistentSessionStoreV1 ??= createPersistentSessionStore();
export const COOKIE_NAME = 'health_session';
export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: SESSION_TTL_MS / 1000 };
export async function sessionToken() { return (await cookies()).get(COOKIE_NAME)?.value; }
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const requestUrl = new URL(request.url);
  if (origin === requestUrl.origin) return true;

  // Behind a reverse proxy, request.url can contain the internal host and HTTP
  // scheme while the browser sends the public HTTPS origin.
  const forwardedHost = request.headers.get('x-forwarded-host');
  if (!forwardedHost || forwardedHost.includes(',') || request.headers.get('sec-fetch-site') !== 'same-origin') return false;
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedProto !== 'https' && forwardedProto !== 'http') return false;
  return origin === `${forwardedProto}://${forwardedHost}`;
}
export function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', Vary: 'Cookie' } });
}
