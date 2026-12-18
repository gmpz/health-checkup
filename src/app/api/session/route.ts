import { cookies } from 'next/headers';
import { COOKIE_NAME, cookieOptions, json, sameOrigin, sessions, sessionToken } from '@/lib/server/session';
import { loadMasterServiceUnits } from '@/lib/server/masterData';
import { DEMO_ADMIN_SERVICE_UNIT } from '@/lib/serviceUnits';

export async function GET() {
  const session = await sessions.get(await sessionToken());
  return json(session?.profile ?? null);
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({error:'คำขอไม่ถูกต้อง'},403);
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_DEMO_AUTH !== 'true') return json({error:'ยังไม่ได้เชื่อม OAuth จริง'},403);
  const cookieStore = await cookies();
  const oldToken = cookieStore.get(COOKIE_NAME)?.value;
  await sessions.revoke(oldToken);
  cookieStore.set(COOKIE_NAME, '', {...cookieOptions,maxAge:0});
  try {
    const body = await request.json();
    if (typeof body?.unitCode !== 'string' || typeof body?.accountId !== 'string' || !body.accountId) return json({error:'กรุณาเลือกหน่วยบริการและบัญชีทดลอง'},400);
    const units = await loadMasterServiceUnits();
    const masterUnit = units.find(unit => unit.hoscode === body.unitCode);
    const selectedUnit = masterUnit?.hoscode && masterUnit.hosname
      ? { code: masterUnit.hoscode, name: masterUnit.hosname }
      : body.unitCode === DEMO_ADMIN_SERVICE_UNIT.code ? DEMO_ADMIN_SERVICE_UNIT : null;
    if (!selectedUnit) return json({error:'หน่วยบริการนี้ไม่เปิดใช้งานหรือไม่พบในข้อมูล master'},400);
    const token = await sessions.login(body.unitCode,body.accountId,selectedUnit);
    cookieStore.set(COOKIE_NAME,token,cookieOptions);
    return json({ok:true});
  } catch (error) { return json({error:error instanceof Error ? error.message : 'เข้าสู่ระบบไม่สำเร็จ'},400); }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({error:'คำขอไม่ถูกต้อง'},403);
  await sessions.revoke(await sessionToken());
  (await cookies()).set(COOKIE_NAME,'',{...cookieOptions,maxAge:0});
  return json({ok:true});
}
