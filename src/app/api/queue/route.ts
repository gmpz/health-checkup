import { json, sameOrigin, sessions, sessionToken } from '@/lib/server/session';
import { prisma } from '@/lib/server/prisma';

function monthRange(value: string | null) {
  if (!value || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw new Error('เดือนไม่ถูกต้อง');
  const [year, month] = value.split('-').map(Number);
  if (year < 2000 || year > 2200) throw new Error('ปีไม่ถูกต้อง');
  return { start: new Date(Date.UTC(year, month - 1, 1)), end: new Date(Date.UTC(year, month, 1)), year, month };
}

export async function GET(request: Request) {
  const session = await sessions.get(await sessionToken());
  if (!session) return json({ error: 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่' }, 401);
  try {
    const { start, end } = monthRange(new URL(request.url).searchParams.get('month'));
    const rows = await prisma.service_queue_day.findMany({
      where: { service_unit_code: session.profile.service_unit_code, service_date: { gte: start, lt: end } },
      orderBy: { service_date: 'asc' },
    });
    return json({ days: rows.map(row => ({ date: row.service_date.toISOString().slice(0, 10), capacity: row.capacity })) });
  } catch (error) {
    if (error instanceof Error && /ไม่ถูกต้อง/.test(error.message)) return json({ error: error.message }, 400);
    console.error('Unable to load queue days', error);
    return json({ error: 'โหลดตารางคิวไม่สำเร็จ' }, 503);
  }
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'คำขอไม่ถูกต้อง' }, 403);
  const session = await sessions.get(await sessionToken());
  if (!session) return json({ error: 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่' }, 401);
  try {
    const raw = await request.text();
    if (raw.length > 12000) return json({ error: 'ข้อมูลใหญ่เกินไป' }, 413);
    const body = JSON.parse(raw) as { month?: unknown; days?: unknown };
    const { start, end } = monthRange(body.month as string);
    if (!Array.isArray(body.days) || body.days.length < 1 || body.days.length > 31) throw new Error('รายการวันไม่ถูกต้อง');
    const seen = new Set<string>();
    const days = body.days.map((item: unknown) => {
      if (!item || typeof item !== 'object') throw new Error('รายการวันไม่ถูกต้อง');
      const { date, capacity } = item as { date?: unknown; capacity?: unknown };
      if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('วันที่ไม่ถูกต้อง');
      const parsed = new Date(`${date}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || parsed < start || parsed >= end || seen.has(date)) throw new Error('วันที่ไม่ถูกต้อง');
      if (!Number.isInteger(capacity) || (capacity as number) < 0 || (capacity as number) > 100000) throw new Error('จำนวนคิวต้องอยู่ระหว่าง 0 ถึง 100,000');
      seen.add(date);
      return { date: parsed, capacity: capacity as number };
    });
    const code = session.profile.service_unit_code;
    await prisma.$transaction(async tx => {
      const existing = await tx.service_queue_day.findMany({
        where: { service_unit_code: code, service_date: { in: days.map(day => day.date) } },
      });
      const previous = new Map(existing.map(row => [row.service_date.toISOString().slice(0, 10), row.capacity]));
      const changed = days.filter(day => previous.get(day.date.toISOString().slice(0, 10)) !== day.capacity);
      for (const day of changed) {
        await tx.service_queue_day.upsert({
          where: { service_unit_code_service_date: { service_unit_code: code, service_date: day.date } },
          create: { service_unit_code: code, service_date: day.date, capacity: day.capacity },
          update: { capacity: day.capacity },
        });
      }
      if (changed.length) await tx.app_activity.createMany({ data: changed.map(day => {
        const date = day.date.toISOString().slice(0, 10);
        const before = previous.get(date);
        return {
          actor_user_id: session.userId, actor_session_id: session.id, actor_name: session.profile.full_name,
          action: before === undefined ? 'create' : 'update', entity: 'queue_day', entity_id: `${code}:${date}`,
          entity_name: before === undefined ? `วันที่ ${date}: ${day.capacity} คิว` : `วันที่ ${date}: ${before} → ${day.capacity} คิว`,
          service_unit_code: code, service_unit: session.profile.service_unit,
        };
      }) });
    }, { timeout: 15000 });
    return json({ saved: days.length });
  } catch (error) {
    if (error instanceof SyntaxError || (error instanceof Error && /ไม่ถูกต้อง|จำนวนคิว/.test(error.message))) return json({ error: error instanceof SyntaxError ? 'ข้อมูลไม่ถูกต้อง' : error.message }, 400);
    console.error('Unable to save queue days', error);
    return json({ error: 'บันทึกตารางคิวไม่สำเร็จ' }, 503);
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'คำขอไม่ถูกต้อง' }, 403);
  const session = await sessions.get(await sessionToken());
  if (!session) return json({ error: 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่' }, 401);
  try {
    const raw = await request.text();
    if (raw.length > 1000) return json({ error: 'ข้อมูลใหญ่เกินไป' }, 413);
    const body = JSON.parse(raw) as { date?: unknown; month?: unknown };
    if (typeof body.month === 'string') {
      const { start, end } = monthRange(body.month);
      const code = session.profile.service_unit_code;
      await prisma.$transaction(async tx => {
        const rows = await tx.service_queue_day.findMany({ where: { service_unit_code: code, service_date: { gte: start, lt: end } } });
        if (!rows.length) return;
        await tx.service_queue_day.deleteMany({ where: { id: { in: rows.map(row => row.id) } } });
        await tx.app_activity.createMany({ data: rows.map(row => ({
          actor_user_id: session.userId, actor_session_id: session.id, actor_name: session.profile.full_name,
          action: 'delete', entity: 'queue_day', entity_id: `${code}:${row.service_date.toISOString().slice(0, 10)}`,
          entity_name: `วันที่ ${row.service_date.toISOString().slice(0, 10)}: ลบ ${row.capacity} คิว (ล้างทั้งเดือน)`,
          service_unit_code: code, service_unit: session.profile.service_unit,
        })) });
      });
      return json({ deleted: true });
    }
    if (typeof body.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) throw new Error('วันที่ไม่ถูกต้อง');
    const date = new Date(`${body.date}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== body.date) throw new Error('วันที่ไม่ถูกต้อง');
    const code = session.profile.service_unit_code;
    await prisma.$transaction(async tx => {
      const existing = await tx.service_queue_day.findUnique({ where: {
        service_unit_code_service_date: { service_unit_code: code, service_date: date },
      } });
      if (!existing) return;
      await tx.service_queue_day.delete({ where: { id: existing.id } });
      await tx.app_activity.create({ data: {
        actor_user_id: session.userId, actor_session_id: session.id, actor_name: session.profile.full_name,
        action: 'delete', entity: 'queue_day', entity_id: `${code}:${body.date}`,
        entity_name: `วันที่ ${body.date}: ลบ ${existing.capacity} คิว`,
        service_unit_code: code, service_unit: session.profile.service_unit,
      } });
    });
    return json({ deleted: true });
  } catch (error) {
    if (error instanceof SyntaxError || (error instanceof Error && /ไม่ถูกต้อง/.test(error.message))) return json({ error: error instanceof SyntaxError ? 'ข้อมูลไม่ถูกต้อง' : error.message }, 400);
    console.error('Unable to delete queue day', error);
    return json({ error: 'ลบคิวไม่สำเร็จ' }, 503);
  }
}
