import { json, sameOrigin, sessions, sessionToken } from '@/lib/server/session';
import type { CaseFormData, CheckupPackage } from '@/lib/checkupTypes';
import { definitionsForAge, syncExams } from '@/lib/screening';
import type { ExamRecord } from '@/lib/checkupTypes';
import { CLAIM, GENDER, LAB_STATUS, RESULT } from '@/lib/checkupLabels';
import { loadMasterCheckupPackages, loadMasterLabResults, loadMasterLabStatuses, loadReferralHospitalOptions } from '@/lib/server/masterData';
import { addReferralHospital, deleteReferralHospital, loadReferralUnits } from '@/lib/server/referralUnits';
import { deleteCase, loadCases, saveCase } from '@/lib/server/cases';

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('ข้อมูลไม่ถูกต้อง');
  return value as Record<string, unknown>;
}
function text(value: unknown, optional = false): string {
  if (typeof value !== 'string' || value.length > 10000 || (!optional && !value.trim())) throw new Error('ข้อความไม่ถูกต้อง');
  return value;
}
function strings(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 200) throw new Error('รายการไม่ถูกต้อง');
  return value.map(item => text(item));
}
function choice<T extends string>(value: unknown, options: Record<T, unknown>): T {
  if (typeof value !== 'string' || !Object.hasOwn(options,value)) throw new Error('ตัวเลือกไม่ถูกต้อง');
  return value as T;
}
function caseForm(value: unknown, packages: CheckupPackage[]): CaseFormData {
  const data = object(value);
  const age = text(data.age);
  if (!Number.isInteger(Number(age)) || Number(age) < 0 || Number(age) > 120) throw new Error('อายุไม่ถูกต้อง');
  const datetime = text(data.service_datetime);
  if (Number.isNaN(Date.parse(datetime)) || typeof data.lab_sent !== 'boolean') throw new Error('ข้อมูลรับบริการไม่ถูกต้อง');
  const referral = text(data.lab_referral_unit,true);
  if (data.lab_sent && !referral.trim()) throw new Error('ระบุหน่วยแม่ข่าย');
  const records = data.exam_records === undefined ? [] : data.exam_records;
  const gender = choice(data.gender,GENDER);
  const definitions = definitionsForAge(packages,age,gender);
  if (!Array.isArray(records) || records.length > definitions.length) throw new Error('รายการตรวจไม่ถูกต้อง');
  const parsed: ExamRecord[] = records.map(value => {
    const item = object(value);
    const key = text(item.key);
    if (!definitions.some(exam => exam.key === key)) throw new Error('รายการตรวจไม่ถูกต้อง');
    if (typeof item.lab !== 'boolean' || typeof item.send_to_referral !== 'boolean' || typeof item.refer_case !== 'boolean') throw new Error('รายละเอียดการตรวจไม่ถูกต้อง');
    return {key,status:choice(item.status,{pending:1,done:1,skipped:1}),lab:item.lab,send_to_referral:item.send_to_referral,
      referral_unit:text(item.referral_unit,true),referral_unit_code:typeof item.referral_unit_code === 'string' ? text(item.referral_unit_code,true) : '',
      referral_unit_name:typeof item.referral_unit_name === 'string' ? text(item.referral_unit_name,true) : '',
      lab_progress:choice(item.lab_progress,{pending:1,sent:1,waiting:1,received:1}),
      lab_result:choice(item.lab_result,{pending:1,normal:1,abnormal:1}),lab_reference:text(item.lab_reference,true),
      sent_date:text(item.sent_date,true),received_date:text(item.received_date,true),refer_case:item.refer_case,referral_decided:typeof item.referral_decided === 'boolean' ? item.referral_decided : item.refer_case,
      screening_result:item.screening_result === undefined ? 'pending' : choice(item.screening_result,{pending:1,normal:1,risk:1}),
      refer_destination:text(item.refer_destination,true),
      refer_destination_code:typeof item.refer_destination_code === 'string' ? text(item.refer_destination_code,true) : '',
      refer_destination_name:typeof item.refer_destination_name === 'string' ? text(item.refer_destination_name,true) : '',
      skip_reason:text(item.skip_reason,true),note:text(item.note,true)};
  });
  if (new Set(parsed.map(item => item.key)).size !== parsed.length) throw new Error('รายการตรวจซ้ำ');
  const exam_records = syncExams(parsed,age,gender,definitions);
  return { version: typeof data.version === 'number' && Number.isInteger(data.version) ? data.version : undefined,
    exam_records, age_group: typeof data.age_group === 'string' ? data.age_group : undefined, vitals: data.vitals && typeof data.vitals === 'object' && !Array.isArray(data.vitals) ? data.vitals as Record<string,string> : {},
    symptoms: data.symptoms && typeof data.symptoms === 'object' && !Array.isArray(data.symptoms) ? data.symptoms as Record<string,'ไม่มี'|'มี'> : {},
    history: data.history && typeof data.history === 'object' && !Array.isArray(data.history) ? data.history as Record<string,string> : {},
    behaviors: data.behaviors && typeof data.behaviors === 'object' && !Array.isArray(data.behaviors) ? data.behaviors as Record<string,string> : {},
    birth_date: typeof data.birth_date === 'string' ? text(data.birth_date,true) : undefined,
    phone: typeof data.phone === 'string' ? text(data.phone,true) : undefined,
    informant: typeof data.informant === 'string' ? text(data.informant,true) : undefined,
    entitlement: typeof data.entitlement === 'string' ? text(data.entitlement,true) : undefined,
    pregnant_or_breastfeeding: data.pregnant_or_breastfeeding === true,
    preliminary_result: typeof data.preliminary_result === 'string' ? text(data.preliminary_result,true) : undefined,
    preliminary_referral: typeof data.preliminary_referral === 'string' ? text(data.preliminary_referral,true) : undefined,
    screener_name: typeof data.screener_name === 'string' ? text(data.screener_name,true) : undefined,
    screener_position: typeof data.screener_position === 'string' ? text(data.screener_position,true) : undefined,
    overall_status: typeof data.overall_status === 'string' ? choice(data.overall_status,{pending:1,normal:1,risk:1,abnormal:1}) : 'pending',
    patient_name: typeof data.patient_name === 'string' ? text(data.patient_name,true) : undefined,
    patient_ref:text(data.patient_ref), case_source:choice(data.case_source,{mor_prom:1,walk_in:1}), age, gender, service_datetime:datetime,
    package_id:text(data.package_id,true), package_name:typeof data.package_name === 'string' ? text(data.package_name,true) : 'รายการตรวจตามช่วงอายุ', lab_sent:data.lab_sent, lab_status:choice(data.lab_status,LAB_STATUS),
    lab_referral_unit:referral, result_summary:choice(data.result_summary,RESULT), abnormal_findings:strings(data.abnormal_findings),
    abnormal_other:text(data.abnormal_other,true), claim_status:choice(data.claim_status,CLAIM) };
}
export async function GET() {
  const token = await sessionToken();
  const session = await sessions.get(token);
  if (!session) return json({error:'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่'},401);
  try {
    const [packages, referralUnits, referralHospitalOptions, labStatusOptions, labResultOptions] = await Promise.all([
      loadMasterCheckupPackages(),
      loadReferralUnits(session.profile.service_unit_code, session.profile.service_unit),
      loadReferralHospitalOptions(),
      loadMasterLabStatuses(),
      loadMasterLabResults(),
    ]);
    sessions.setPackages(packages);
    const result = await sessions.load(token!);
    return json({ ...result, packages, referralUnits, referralHospitalOptions, labStatusOptions, labResultOptions });
  } catch (error) {
    console.error('Unable to load checkup data', error);
    return json({error:'โหลดข้อมูลไม่สำเร็จ กรุณาลองอีกครั้ง'},503);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({error:'คำขอไม่ถูกต้อง'},403);
  const session = await sessions.get(await sessionToken());
  if (!session) return json({error:'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่'},401);
  try {
    const raw = await request.text();
    if (raw.length > 100000) return json({error:'ข้อมูลใหญ่เกินไป'},413);
    const body = object(JSON.parse(raw));
    const payload = object(body.payload);
    switch (body.action) {
      case 'saveCase': {
        const packages = await loadMasterCheckupPackages();
        sessions.setPackages(packages);
        const [statuses, results] = await Promise.all([loadMasterLabStatuses(), loadMasterLabResults()]);
        await saveCase(session, caseForm(payload.form,packages), packages, statuses, results,
          payload.id === undefined ? undefined : text(payload.id));
        break;
      }
      case 'deleteCase': await deleteCase(session, text(payload.id)); break;
      case 'addReferralHospital': {
        const code = text(payload.hoscode);
        await addReferralHospital(session.profile.service_unit_code, code);
        const unit = (await loadReferralUnits(session.profile.service_unit_code, session.profile.service_unit)).find(item => item.code === code);
        if (unit) await sessions.record(session, { action: 'create', entity: 'referral_unit', entity_id: unit.id,
          entity_name: unit.name, service_unit_code: session.profile.service_unit_code, service_unit: session.profile.service_unit });
        break;
      }
      case 'removeReferralHospital': {
        if (session.profile.role !== 'admin') throw new Error('เฉพาะผู้ดูแลระบบเท่านั้น');
        const id = text(payload.id);
        const current = await loadReferralUnits(session.profile.service_unit_code, session.profile.service_unit);
        const unit = current.find(item => item.id === id && item.source === 'custom');
        if (!unit) throw new Error('ไม่พบหน่วยแม่ข่ายที่ลบได้');
        const cases = await loadCases(session);
        if (cases.some(item => item.service_unit_code === session.profile.service_unit_code &&
          (item.lab_referral_unit === unit.name || item.exam_records?.some(record => record.referral_unit_code === unit.code || record.refer_destination_code === unit.code || record.referral_unit === unit.name || record.refer_destination === unit.name)))) {
          throw new Error('หน่วยแม่ข่ายนี้ถูกใช้ในเคสแล้ว');
        }
        await deleteReferralHospital(id, session.profile.service_unit_code);
        await sessions.record(session, { action: 'delete', entity: 'referral_unit', entity_id: id,
          entity_name: unit.name, service_unit_code: session.profile.service_unit_code, service_unit: session.profile.service_unit });
        break;
      }
      default: return json({error:'ไม่รองรับคำสั่งนี้'},400);
    }
    return json({ok:true});
  } catch (error) { return json({error:error instanceof Error ? error.message : 'บันทึกไม่สำเร็จ'},400); }
}
