import { DEMO_SERVICE_UNITS, verifyServiceUnit, type ServiceUnit } from './serviceUnits';
import { DEMO_ACCOUNTS } from './demoAccounts';
import type { ActivityRecord, Backend, CheckupData, Profile } from './backend';
import type { CaseFormData } from './checkupTypes';
import { DEMO_PACKAGES } from './demoPackages';
import { pickPackageForAge } from './checkupApi';
import { normalizeCaseForm } from './normalizeCaseForm';
import { definitionsForAge } from './screening';

function caseDate() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const value = (part: string) => parts.find(item => item.type === part)?.value ?? '';
  return `${value('year')}${value('month')}${value('day')}`;
}

export function createDemoData(): CheckupData {
  return {
    cases: [], users: structuredClone(DEMO_ACCOUNTS), activities: [],
    packages: structuredClone(DEMO_PACKAGES),
    referralUnits: DEMO_SERVICE_UNITS.map(unit => ({ id: `master-referral-${unit.code}`,
      name: `หน่วยแม่ข่ายตั้งต้น ${unit.name}`, service_unit_code: unit.code, service_unit: unit.name, source: 'master' })),
  };
}

/** A separate identity context for each session, with an optional shared server store. */
export function createDemoBackend(data: CheckupData = createDemoData(), selectedUnit?: ServiceUnit, roleOverride?: Profile['role']): Backend {
  let profile: Profile | null = null;
  function session() {
    if (!profile) throw new Error('กรุณาเข้าสู่ระบบก่อน');
    return profile;
  }
  function admin() { const actor = session(); if (actor.role !== 'admin') throw new Error('เฉพาะผู้ดูแลระบบเท่านั้น'); return actor; }
  function allowed(code: string) { const actor = session(); return actor.role === 'admin' || code === actor.service_unit_code; }
  function record(action: ActivityRecord['action'], entity: ActivityRecord['entity'], id: string, name: string, code: string, unit: string) {
    const actor = session();
    data.activities.unshift({ id: crypto.randomUUID(), occurred_at: new Date().toISOString(), actor_id: actor.id,
      actor_name: actor.full_name, service_unit_code: code, service_unit: unit, action, entity, entity_id: id, entity_name: name });
  }
  // Explicitly copy form fields: callers cannot override unit ownership, identity, or role.
  function formFields(form: CaseFormData): CaseFormData {
    return { patient_ref: form.patient_ref.trim(), case_source: form.case_source, age: form.age, gender: form.gender, service_datetime: form.service_datetime,
      package_id: form.package_id, package_name: form.package_name, lab_sent: form.lab_sent, lab_status: form.lab_status,
      lab_referral_unit: form.lab_referral_unit, result_summary: form.result_summary,
      abnormal_findings: [...form.abnormal_findings], abnormal_other: form.abnormal_other, claim_status: form.claim_status, age_group: form.age_group, patient_name: form.patient_name, birth_date: form.birth_date, phone: form.phone, informant: form.informant, entitlement: form.entitlement, pregnant_or_breastfeeding: form.pregnant_or_breastfeeding, vitals: structuredClone(form.vitals ?? {}), symptoms: structuredClone(form.symptoms ?? {}), history: structuredClone(form.history ?? {}), behaviors: structuredClone(form.behaviors ?? {}), exam_records: structuredClone(form.exam_records ?? []), preliminary_result: form.preliminary_result, preliminary_referral: form.preliminary_referral, screener_name: form.screener_name, screener_position: form.screener_position, overall_status: form.overall_status };
  }
  return {
    async getProfile() { return profile ? { ...profile } : null; },
    async signIn(selectedCode, demoAccountId = 'demo-user') {
      profile = null;
      const identity = data.users.find(user => user.id === demoAccountId);
      if (!identity) throw new Error('ไม่พบบัญชี OAuth ทดลอง');
      if (selectedUnit) {
        verifyServiceUnit(selectedCode, selectedUnit.code);
        verifyServiceUnit(selectedCode, identity.service_unit_code);
        profile = { ...identity, role: roleOverride ?? identity.role, service_unit: selectedUnit.name };
      } else {
        verifyServiceUnit(selectedCode, identity.service_unit_code);
        profile = { ...identity, role: roleOverride ?? identity.role };
      }
    },
    async signOut() { profile = null; },
    async updateProfile() { session(); throw new Error('ข้อมูลบัญชีและหน่วยบริการอ้างอิงจาก OAuth ไม่สามารถเปลี่ยนเองได้'); },
    async load() {
      session();
      return structuredClone({ ...data,
        cases: data.cases.filter(item => allowed(item.service_unit_code)),
        users: data.users.filter(item => allowed(item.service_unit_code)),
        activities: data.activities.filter(item => allowed(item.service_unit_code)),
        referralUnits: data.referralUnits.filter(item => allowed(item.service_unit_code)),
      });
    },
    async saveCase(form, id) {
      const actor = session();
      if (form.case_source !== 'mor_prom' && form.case_source !== 'walk_in') throw new Error('เลือกที่มาของเคส');
      const existing = id ? data.cases.find(item => item.id === id && allowed(item.service_unit_code)) : undefined;
      if (id && !existing) throw new Error('ไม่พบเคสหรือไม่มีสิทธิ์เข้าถึง');
      const pkg = pickPackageForAge(data.packages, form.age);

      const unitCode = existing?.service_unit_code ?? actor.service_unit_code;
      if (!/^\d{5}$/.test(unitCode)) throw new Error('รหัสหน่วยบริการจากบัญชีไม่ถูกต้อง');
      const prefix = `HC-${unitCode}-${caseDate()}-`;
      const nextNumber = Math.max(0, ...data.activities
        .filter(activity => activity.entity === 'case' && activity.action === 'create' && activity.entity_name.startsWith(prefix))
        .map(activity => Number(activity.entity_name.slice(prefix.length)) || 0)) + 1;
      const item = { ...formFields(normalizeCaseForm(form, pkg?.exams ? definitionsForAge(data.packages,form.age,form.gender) : undefined)), id: existing?.id || crypto.randomUUID(), case_number: existing?.case_number ?? `${prefix}${String(nextNumber).padStart(4, '0')}`, package_id: pkg?.id ?? '', package_name: pkg?.name ?? '',
        service_unit_code: existing?.service_unit_code ?? actor.service_unit_code,
        service_unit: existing?.service_unit ?? actor.service_unit };
      if (existing) data.cases = data.cases.map(current => current.id === id ? item : current);
      else data.cases.unshift(item);
      record(existing ? 'update' : 'create', 'case', item.id, existing ? item.patient_ref : item.case_number, item.service_unit_code, item.service_unit);
    },
    async deleteCase(id) {
      session();
      const item = data.cases.find(item => item.id === id && allowed(item.service_unit_code));
      if (!item) throw new Error('ไม่พบเคสหรือไม่มีสิทธิ์เข้าถึง');
      data.cases = data.cases.filter(item => item.id !== id);
      record('delete', 'case', id, item.patient_ref, item.service_unit_code, item.service_unit);
    },
    async savePackage(pkg) {
      admin();
      if (!pkg.name.trim() || !Number.isInteger(pkg.min_age) || !Number.isInteger(pkg.max_age) || pkg.min_age < 0 || pkg.max_age > 120 || pkg.min_age > pkg.max_age) throw new Error('ตรวจสอบชื่อแพ็กเกจและช่วงอายุ 0–120 ปี');
      const item = { id: pkg.id || crypto.randomUUID(), name: pkg.name.trim(), min_age: pkg.min_age, max_age: pkg.max_age, items: [...pkg.items], abnormalities: [...pkg.abnormalities] };
      if (pkg.id) {
        if (!data.packages.some(current => current.id === pkg.id)) throw new Error('ไม่พบแพ็กเกจ');
        data.packages = data.packages.map(current => current.id === pkg.id ? item : current);
      } else data.packages.push(item);
      record(pkg.id ? 'update' : 'create', 'package', item.id, item.name, 'master', 'ข้อมูลกลางทุกหน่วยบริการ');
    },
    async deletePackage(id) {
      admin();
      if (data.cases.some(item => item.package_id === id)) throw new Error('แพ็กเกจนี้ถูกใช้ในเคสแล้ว จึงยังลบไม่ได้');
      const item = data.packages.find(item => item.id === id);
      if (!item) throw new Error('ไม่พบแพ็กเกจ');
      data.packages = data.packages.filter(item => item.id !== id);
      record('delete', 'package', id, item.name, 'master', 'ข้อมูลกลางทุกหน่วยบริการ');
    },
    async saveReferralUnit(name) {
      const actor = session();
      if (!name.trim()) throw new Error('กรอกชื่อหน่วยแม่ข่าย');
      if (data.referralUnits.some(item => item.service_unit_code === actor.service_unit_code && item.name === name.trim())) throw new Error('มีหน่วยแม่ข่ายชื่อนี้แล้ว');
      const item = { id: crypto.randomUUID(), name: name.trim(), source: 'custom' as const, service_unit_code: actor.service_unit_code, service_unit: actor.service_unit };
      data.referralUnits.push(item);
      record('create', 'referral_unit', item.id, item.name, item.service_unit_code, item.service_unit);
    },
    async deleteReferralUnit(id) {
      admin();
      const item = data.referralUnits.find(item => item.id === id);
      if (!item) throw new Error('ไม่พบหน่วยแม่ข่าย');
      if (data.cases.some(c => c.service_unit_code === item.service_unit_code && c.lab_sent && c.lab_referral_unit === item.name)) throw new Error('หน่วยแม่ข่ายนี้ถูกใช้ในเคสแล้ว');
      data.referralUnits = data.referralUnits.filter(item => item.id !== id);
      record('delete', 'referral_unit', id, item.name, item.service_unit_code, item.service_unit);
    },
    async addReferralHospital() { throw new Error('รายการโรงพยาบาลต้องอ่านจาก master'); },
    async removeReferralHospital() { throw new Error('รายการโรงพยาบาลต้องอ่านจาก master'); },
  };
}
