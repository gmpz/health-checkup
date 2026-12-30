import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createOAuthFlow, OAUTH_COOKIE, oauthCookieOptions, providerConfig } from '@/lib/server/providerId';
import { loadLoginServiceUnits } from '@/lib/server/masterData';

export async function POST(request: NextRequest) {
  let config: ReturnType<typeof providerConfig>;
  try { config = providerConfig(); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'OAuth configuration error' }, { status: 503 }); }
  if (request.headers.get('origin') !== config.origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    return NextResponse.json({ error: 'กรุณาเริ่ม OAuth จากโดเมนที่ตั้งค่า callback ไว้' }, { status: 403 });
  }
  let unitCode: string;
  try {
    const body: unknown = await request.json();
    const code = body && typeof body === 'object' && 'unitCode' in body ? body.unitCode : null;
    if (typeof code !== 'string' || !/^\d{5}$/.test(code)) return NextResponse.json({ error: 'กรุณาเลือกหน่วยบริการ' }, { status: 400 });
    const units = await loadLoginServiceUnits();
    if (!units.some(unit => unit.hoscode === code)) return NextResponse.json({ error: 'หน่วยบริการนี้ไม่เปิดใช้งาน' }, { status: 400 });
    unitCode = code;
  } catch { return NextResponse.json({ error: 'ตรวจสอบหน่วยบริการไม่สำเร็จ กรุณาลองใหม่' }, { status: 400 }); }
  const state = randomBytes(32).toString('hex');
  const url = new URL('https://moph.id.th/oauth/redirect');
  url.search = new URLSearchParams({ client_id: config.healthClientId, redirect_uri: config.redirectUri, response_type: 'code', state }).toString();
  const response = NextResponse.json({ url: url.toString() }, { headers: { 'Cache-Control': 'no-store' } });
  response.cookies.set(OAUTH_COOKIE, createOAuthFlow(state, unitCode, config.healthSecret), oauthCookieOptions);
  return response;
}
