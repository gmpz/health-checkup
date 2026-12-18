import { randomUUID } from 'node:crypto';
import { json, sameOrigin, sessions, sessionToken } from '@/lib/server/session';
import { loadCaseById, recordCasePdfDownload } from '@/lib/server/cases';
import { createCasePdf } from '@/lib/server/casePdf';
import { loadMasterCheckupPackages, loadMasterLabResults, loadMasterLabStatuses } from '@/lib/server/masterData';
import type { PdfReceipt } from '@/lib/backend';

export async function POST(request: Request, { params }: { params: Promise<{ caseId: string }> }) {
  if (!sameOrigin(request)) return json({ error: 'คำขอไม่ถูกต้อง' }, 403);
  const session = await sessions.get(await sessionToken());
  if (!session) return json({ error: 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่' }, 401);
  const { caseId } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(caseId)) return json({ error: 'รหัสเคสไม่ถูกต้อง' }, 400);
  try {
    const item = await loadCaseById(session, caseId);
    if (!item) return json({ error: 'ไม่พบเคสหรือไม่มีสิทธิ์เข้าถึง' }, 404);
    const [packages, statuses, results] = await Promise.all([
      loadMasterCheckupPackages(), loadMasterLabStatuses(), loadMasterLabResults(),
    ]);
    for (let attempt = 0; attempt < 3; attempt++) {
      const downloadId = randomUUID();
      const randomPart = downloadId.replaceAll('-', '').slice(0, 16);
      const receipt: PdfReceipt = {
        reference: `REF-${BigInt(`0x${randomPart}`).toString(36).toUpperCase().padStart(13, '0')}`,
        actorName: session.profile.full_name,
        generatedAt: new Date().toISOString(),
      };
      const pdf = await createCasePdf(item, packages, statuses, results, receipt);
      try {
        await recordCasePdfDownload(session, caseId, receipt, downloadId);
      } catch (error) {
        if ((error as { code?: string }).code === 'P2002' && attempt < 2) continue;
        throw error;
      }
      const filename = `${item.case_number}-${receipt.reference}.pdf`;
      return new Response(new Uint8Array(pdf), { headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(pdf.length),
        'Cache-Control': 'no-store',
        Vary: 'Cookie',
      } });
    }
    throw new Error('ไม่สามารถสร้างเลขอ้างอิงที่ไม่ซ้ำได้');
  } catch (error) {
    console.error('Unable to create case PDF', error);
    return json({ error: 'สร้าง PDF ไม่สำเร็จ กรุณาลองอีกครั้ง' }, 503);
  }
}
