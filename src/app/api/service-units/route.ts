import { loadMasterServiceUnits } from '@/lib/server/masterData';
import { DEMO_ADMIN_SERVICE_UNIT } from '@/lib/serviceUnits';

export async function GET() {
  try {
    const rows = await loadMasterServiceUnits();
    const units = rows.map(row => ({ code: row.hoscode!, name: row.hosname! }));
    if ((process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEMO_AUTH === 'true')
      && !units.some(unit => unit.code === DEMO_ADMIN_SERVICE_UNIT.code)) units.push(DEMO_ADMIN_SERVICE_UNIT);
    return Response.json(units, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Unable to load active service units', error);
    return Response.json({ error: 'โหลดรายชื่อหน่วยบริการไม่สำเร็จ กรุณาลองอีกครั้ง' }, {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
