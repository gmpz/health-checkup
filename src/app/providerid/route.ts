import { NextRequest, NextResponse } from 'next/server';
import { fetchProvider, OAUTH_COOKIE, oauthCookieOptions, ProviderError, ProviderIdentityError, providerConfig, readOAuthFlow } from '@/lib/server/providerId';
import { COOKIE_NAME, cookieOptions, sessions } from '@/lib/server/session';
import { loadLoginServiceUnits } from '@/lib/server/masterData';

export async function GET(request: NextRequest) {
  // Read request data outside catch: Cache Components uses a thrown bailout here.
  const params = request.nextUrl.searchParams;
  const flowCookie = request.cookies.get(OAUTH_COOKIE)?.value;
  const oldToken = request.cookies.get(COOKIE_NAME)?.value;
  const finish = (response: NextResponse) => {
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.cookies.set(OAUTH_COOKIE, '', { ...oauthCookieOptions, maxAge: 0 });
    return response;
  };
  let config: ReturnType<typeof providerConfig>;
  try { config = providerConfig(); }
  catch { return finish(NextResponse.json({ error: 'OAuth ยังไม่พร้อมใช้งาน กรุณาตรวจสอบการตั้งค่า' }, { status: 503 })); }
  const fail = (reason: string) => finish(NextResponse.redirect(new URL(`/?auth_error=${reason}`, config.origin)));
  const unitCode = readOAuthFlow(flowCookie, params.get('state'), config.healthSecret);
  if (!unitCode || params.getAll('state').length !== 1) return fail('state');
  if (params.has('error')) return fail('denied');
  const code = params.get('code');
  if (!code || params.getAll('code').length !== 1) return fail('code');
  try {
    // Recheck master at callback: the unit might have been disabled during login.
    const units = await loadLoginServiceUnits();
    const unit = units.find(item => item.hoscode === unitCode && item.hosname);
    if (!unit?.hosname) return fail('unit');
    const { profile } = await fetchProvider(code, config);
    const token = await sessions.loginProvider(profile, { code: unitCode, name: unit.hosname }, oldToken);
    const response = finish(NextResponse.redirect(new URL('/dashboard', config.origin)));
    response.cookies.set(COOKIE_NAME, token, cookieOptions);
    return response;
  } catch (error) {
    if (error instanceof ProviderIdentityError) return fail('identity');
    if (error instanceof ProviderError) return fail('provider');
    return fail('unavailable');
  }
}
