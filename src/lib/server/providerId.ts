import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const PROVIDER_ISSUER = 'https://provider.id.th';
export const providerSubjectHash = (providerId: string) => createHash('sha256').update(providerId).digest('hex');

export const OAUTH_COOKIE = 'providerid_state';
export const oauthCookieOptions = {
  httpOnly: true, secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const, path: '/', maxAge: 600,
};

export function validOAuthState(cookie: string | undefined, state: string | null, now = Date.now()) {
  const [expected, createdAt, extra] = (cookie ?? '').split('.');
  const age = now - Number(createdAt);
  return /^[a-f0-9]{64}$/.test(expected) && state === expected && extra === undefined &&
    !!createdAt && Number.isFinite(age) && age >= 0 && age <= 600000;
}

export function providerConfig() {
  const required = (key: string) => {
    const value = process.env[key]?.trim();
    if (!value) throw new Error(`กรุณาตั้งค่า ${key}`);
    return value;
  };
  const redirectUri = required('PROVIDER_ID_REDIRECT_URI');
  const callback = new URL(redirectUri);
  if (!['/providerid', '/providerid/'].includes(callback.pathname) || callback.search || callback.hash || callback.username || callback.password ||
    (callback.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && callback.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(callback.hostname)))) {
    throw new Error('PROVIDER_ID_REDIRECT_URI ต้องเป็น HTTPS ที่ path /providerid (localhost ใช้ HTTP ได้ใน development)');
  }
  return {
    redirectUri, origin: callback.origin,
    healthClientId: required('HEALTH_ID_CLIENT_ID'), healthSecret: required('HEALTH_ID_CLIENT_SECRET'),
    providerClientId: required('PROVIDER_ID_CLIENT_ID'), providerSecret: required('PROVIDER_ID_SECRET_KEY'),
  };
}

export function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

// Keep field names and types, never upstream values (including error messages).
export function responseShape(value: unknown, depth = 0): unknown {
  if (value === null) return null;
  if (depth > 12) return '[depth limit]';
  if (Array.isArray(value)) return value.slice(0, 10).map(item => responseShape(item, depth + 1));
  const object = record(value);
  if (object) return Object.fromEntries(Object.entries(object).slice(0, 200).map(([key, item]) => [key, responseShape(item, depth + 1)]));
  return `<${typeof value}>`;
}

export class ProviderError extends Error {
  constructor(public stage: string, public httpStatus: number | null, public shape: unknown) {
    super('ติดต่อ Provider ID ไม่สำเร็จ กรุณาเริ่มเข้าสู่ระบบใหม่');
  }
}

export async function fetchProvider(code: string, config: ReturnType<typeof providerConfig>) {
  const shapes: Record<string, unknown> = {};
  async function call(stage: string, url: string, init: RequestInit) {
    let response: Response;
    try {
      response = await fetch(url, { ...init, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
    } catch { throw new ProviderError(stage, null, null); }
    let value: unknown;
    try { value = await response.json(); }
    catch { throw new ProviderError(stage, response.status, 'non-JSON response'); }
    shapes[stage] = responseShape(value);
    const body = record(value);
    const status = body?.status_code ?? body?.status;
    if (!response.ok || !body || ![200, '200', 'success'].includes(status as string | number) || !record(body.data)) {
      throw new ProviderError(stage, response.status, shapes[stage]);
    }
    return body.data as Record<string, unknown>;
  }
  function token(data: Record<string, unknown>, stage: string) {
    if (typeof data.access_token !== 'string' || !data.access_token.trim()) throw new ProviderError(stage, 200, shapes[stage]);
    return data.access_token;
  }
  const health = await call('health_token', 'https://moph.id.th/api/v1/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: config.redirectUri, client_id: config.healthClientId, client_secret: config.healthSecret }),
  });
  const provider = await call('provider_token', 'https://provider.id.th/api/v1/services/token', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: config.providerClientId, secret_key: config.providerSecret, token_by: 'Health ID', token: token(health, 'health_token') }),
  });
  const profile = await call('profile', 'https://provider.id.th/api/v1/services/profile', {
    method: 'GET', headers: { Authorization: `Bearer ${token(provider, 'provider_token')}`, 'Content-Type': 'application/json', 'client-id': config.providerClientId, 'secret-key': config.providerSecret },
  });
  return { profile, shapes };
}

export async function inspectProvider(code: string, config: ReturnType<typeof providerConfig>) {
  return (await fetchProvider(code, config)).shapes;
}

// Bind the selected unit to this browser's OAuth request. Never accept it from callback parameters.
export function createOAuthFlow(state: string, unitCode: string, secret: string, now = Date.now()) {
  const payload = `${state}.${now}.${unitCode}`;
  return `${payload}.${createHmac('sha256', secret).update(payload).digest('hex')}`;
}

export function readOAuthFlow(cookie: string | undefined, state: string | null, secret: string, now = Date.now()) {
  const parts = (cookie ?? '').split('.');
  if (parts.length !== 4) return null;
  const [expected, timestamp, unitCode, signature] = parts;
  if (!validOAuthState(`${expected}.${timestamp}`, state, now) || !/^\d{5}$/.test(unitCode) || !/^[a-f0-9]{64}$/.test(signature)) return null;
  const expectedSignature = createHmac('sha256', secret).update(parts.slice(0, 3).join('.')).digest();
  if (!timingSafeEqual(expectedSignature, Buffer.from(signature, 'hex'))) return null;
  return unitCode;
}

export class ProviderIdentityError extends Error {}

export function mapProviderIdentity(value: unknown, selectedCode: string) {
  const profile = record(value);
  const providerId = typeof profile?.provider_id === 'string' ? profile.provider_id.trim() : '';
  const fullName = typeof profile?.name_th === 'string' ? profile.name_th.trim() : '';
  if (!providerId || providerId.length > 255 || !fullName || fullName.length > 255) {
    throw new ProviderIdentityError('ข้อมูลตัวตนจาก Provider ID ไม่ครบถ้วน');
  }
  const organizations = Array.isArray(profile?.organization) ? profile.organization.map(record) : [];
  const matches = organizations.filter(org => typeof org?.hcode === 'string' && org.hcode.trim() === selectedCode);
  if (!/^\d{5}$/.test(selectedCode) || !matches.length) throw new ProviderIdentityError('บัญชีนี้ไม่มีสังกัดหน่วยบริการที่เลือก กรุณาเลือกหน่วยบริการใหม่');
  if (matches.length !== 1) throw new ProviderIdentityError('ข้อมูลสังกัดหน่วยบริการซ้ำ กรุณาตรวจสอบข้อมูลกับ Provider ID');
  const position = typeof matches[0]?.position === 'string' ? matches[0].position.trim() : null;
  if (position && position.length > 255) throw new ProviderIdentityError('ข้อมูลตำแหน่งจาก Provider ID ไม่ถูกต้อง');
  return { issuer: PROVIDER_ISSUER, subject_hash: providerSubjectHash(providerId), full_name: fullName, position, service_unit_code: selectedCode };
}
