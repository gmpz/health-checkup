import 'server-only';
import { prisma } from './prisma';
import { loadMasterReferralUnit, loadReferralHospitalOptions } from './masterData';
import type { ReferralUnit } from '../checkupTypes';

interface StoredReferralUnit {
  id: string; service_unit_code: string; hoscode: string; hosname: string;
  source: string; status: string;
}

export async function loadReferralUnits(serviceUnitCode: string, serviceUnit: string): Promise<ReferralUnit[]> {
  const master = await loadMasterReferralUnit(serviceUnitCode);
  if (master && master.name !== master.code) {
    await prisma.$executeRaw`
      INSERT INTO lab_referral_unit (id, service_unit_code, hoscode, hosname, source, status)
      VALUES (UUID(), ${serviceUnitCode}, ${master.code}, ${master.name}, 'system', 'active')
      ON DUPLICATE KEY UPDATE
        updated_at = IF(source = 'system' AND hosname <> VALUES(hosname), CURRENT_TIMESTAMP(3), updated_at),
        hosname = IF(source = 'system', VALUES(hosname), hosname)
    `;
  }
  const rows = await prisma.$queryRaw<StoredReferralUnit[]>`
    SELECT id, service_unit_code, hoscode, hosname, source, status
    FROM lab_referral_unit WHERE service_unit_code = ${serviceUnitCode} AND status = 'active'
    ORDER BY source DESC, hosname
  `;
  return rows.map(row => ({ id: row.id, code: row.hoscode, name: `${row.hoscode} ${row.hosname}`,
    service_unit_code: row.service_unit_code, service_unit: serviceUnit,
    source: row.source === 'system' ? 'master' : 'custom' }));
}

export async function addReferralHospital(serviceUnitCode: string, hoscode: string) {
  const hospital = (await loadReferralHospitalOptions()).find(row => row.hoscode === hoscode);
  if (!hospital) throw new Error('ไม่พบโรงพยาบาลประเภท 07 ที่เปิดใช้งาน');
  const exists = await prisma.$queryRaw<{ id: string; status: string; source: string }[]>`
    SELECT id, status, source FROM lab_referral_unit WHERE service_unit_code = ${serviceUnitCode} AND hoscode = ${hoscode} LIMIT 1
  `;
  if (exists[0]?.status === 'active' || exists[0]?.source === 'system') throw new Error('เพิ่มโรงพยาบาลนี้แล้ว');
  if (exists[0]) {
    await prisma.$executeRaw`
      UPDATE lab_referral_unit SET hosname = ${hospital.hosname}, status = 'active', updated_at = CURRENT_TIMESTAMP(3)
      WHERE id = ${exists[0].id}
    `;
    return;
  }
  await prisma.$executeRaw`
    INSERT INTO lab_referral_unit (id, service_unit_code, hoscode, hosname, source, status)
    VALUES (UUID(), ${serviceUnitCode}, ${hoscode}, ${hospital.hosname}, 'manual', 'active')
  `;
}

export async function deleteReferralHospital(id: string, serviceUnitCode: string) {
  const changed = await prisma.$executeRaw`
    UPDATE lab_referral_unit SET status = 'inactive', updated_at = CURRENT_TIMESTAMP(3)
    WHERE id = ${id} AND service_unit_code = ${serviceUnitCode} AND source = 'manual' AND status = 'active'
  `;
  if (!changed) throw new Error('ไม่พบหน่วยแม่ข่ายที่ลบได้');
}
