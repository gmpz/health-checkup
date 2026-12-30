import 'server-only';
import { prisma } from './prisma';
import type { CheckupPackage, PackageExam } from '../checkupTypes';

export interface MasterServiceUnit {
  hoscode: string | null;
  hosname: string | null;
  mastercup: string | null;
  status_code: string | null;
}

export interface MasterPackage {
  package_code: string | null;
  package_name: string | null;
  age_group_code: string | null;
  min_age: string | null;
  max_age: string | null;
}

export interface MasterExam {
  service_package_code: string | null;
  service_package: string | null;
  package_code: string | null;
  service_lab_code: string | null;
  service_lab: string | null;
}

// Some mastercup codes point to hospitals omitted from tbl_hos_hdc (which
// contains HDC reporting units). Keep verified names for those codes here.
const missingMasterHospitalNames: Record<string, string> = {
  '10687': 'โรงพยาบาลปทุมธานี',
};

// The existing master tables have no declared primary/unique keys. Prisma
// introspects them as ignored models, so read them with fixed, typed SQL.
export async function loadMasterServiceUnits() {
  return prisma.$queryRaw<MasterServiceUnit[]>`
    SELECT hoscode, hosname, mastercup, status_code FROM tbl_hos_hdc
    WHERE status_code = '1' AND hoscode IS NOT NULL AND hosname IS NOT NULL
    ORDER BY hoscode
  `;
}

// Login-only exception. Other master lists retain their active-only filter.
export async function loadLoginServiceUnits() {
  return prisma.$queryRaw<MasterServiceUnit[]>`
    SELECT hoscode, hosname, mastercup, status_code FROM tbl_hos_hdc
    WHERE (status_code = '1' OR (hoscode = '00003' AND status_code = '0'))
      AND hoscode IS NOT NULL AND hosname IS NOT NULL
    ORDER BY hoscode
  `;
}

export async function loadMasterReferralUnit(serviceUnitCode: string): Promise<{ code: string; name: string } | null> {
  const rows = await prisma.$queryRaw<{ mastercup: string | null; master_name: string | null }[]>`
    SELECT unit.mastercup, master.hosname AS master_name
    FROM tbl_hos_hdc AS unit
    LEFT JOIN tbl_hos_hdc AS master ON master.hoscode = unit.mastercup
    WHERE unit.hoscode = ${serviceUnitCode} AND unit.status_code = '1'
    LIMIT 1
  `;
  const value = rows[0]?.mastercup?.trim();
  if (!value) return null;
  const name = rows[0].master_name?.trim() || missingMasterHospitalNames[value];
  return { code: value, name: name || value };
}

export async function loadReferralHospitalOptions() {
  return prisma.$queryRaw<{ hoscode: string; hosname: string }[]>`
    SELECT DISTINCT hoscode, hosname FROM tbl_hos_hdc
    WHERE hos_type_code = '07' AND status_code = '1'
      AND hoscode IS NOT NULL AND hosname IS NOT NULL
    ORDER BY hosname
  `;
}

export async function loadMasterPackages() {
  return prisma.$queryRaw<MasterPackage[]>`
    SELECT p.package_code, p.package_name, p.age_group_code, a.min_age, a.max_age
    FROM tbl_package AS p
    JOIN tbl_age_group AS a ON a.age_group_code = p.age_group_code
    ORDER BY CAST(TRIM(p.package_code) AS UNSIGNED)
  `;
}

export async function loadMasterExams() {
  return prisma.$queryRaw<MasterExam[]>`
    SELECT service_package_code, service_package, package_code, service_lab_code, service_lab
    FROM tbl_service_package
    ORDER BY CAST(TRIM(package_code) AS UNSIGNED), CAST(TRIM(service_package_code) AS UNSIGNED)
  `;
}

export async function loadMasterLabStatuses() {
  const rows = await prisma.$queryRaw<{ status_lab_code: string; status_lab: string | null }[]>`
    SELECT status_lab_code, status_lab FROM tbl_status_lab
    WHERE status_lab_code IS NOT NULL AND status_lab IS NOT NULL
    ORDER BY CAST(TRIM(status_lab_code) AS UNSIGNED), status_lab_code
  `;
  return rows.filter(row => row.status_lab_code.trim() && row.status_lab?.trim())
    .map(row => ({ code: row.status_lab_code.trim(), name: row.status_lab!.trim() }));
}

export async function loadMasterLabResults() {
  const rows = await prisma.$queryRaw<{ result_lab_code: string; result_lab: string | null }[]>`
    SELECT result_lab_code, result_lab FROM tbl_result_lab
    WHERE result_lab_code IS NOT NULL AND result_lab IS NOT NULL
    ORDER BY CAST(TRIM(result_lab_code) AS UNSIGNED), result_lab_code
  `;
  return rows.filter(row => row.result_lab_code.trim() && row.result_lab?.trim())
    .map(row => ({ code: row.result_lab_code.trim(), name: row.result_lab!.trim() }));
}

export async function loadMasterCheckupPackages(): Promise<CheckupPackage[]> {
  const [packages, exams] = await Promise.all([loadMasterPackages(), loadMasterExams()]);
  return packages.filter(row => row.package_code?.trim() && row.package_name?.trim() &&
    row.min_age !== null && row.max_age !== null).map(row => {
    const code = row.package_code!.trim();
    const definitions: PackageExam[] = exams.filter(exam => exam.package_code?.trim() === code &&
      exam.service_package_code?.trim() && exam.service_package?.trim() &&
      ['1','2','3','4'].includes(exam.service_lab_code?.trim() ?? '')).map(exam => ({
      key: exam.service_package_code!.trim(), label: exam.service_package!.trim(),
      labType: exam.service_lab_code!.trim() as PackageExam['labType'],
      serviceLab: exam.service_lab?.trim() || '',
    }));
    return { id: code, name: row.package_name!.trim(), min_age: Number(row.min_age),
      max_age: Number(row.max_age), items: definitions.map(exam => exam.label),
      abnormalities: [], exams: definitions };
  }).filter(pkg => Number.isFinite(pkg.min_age) && Number.isFinite(pkg.max_age));
}
