import 'server-only';
import { prisma } from './prisma';
import { caseSearchHash, decryptCaseValue, encryptCaseValue } from './caseCrypto';
import { labStatusCode } from '../labStatus';
import { labResultCode } from '../labResult';
import { definitionsForAge } from '../screening';
import { normalizeCaseForm } from '../normalizeCaseForm';
import { referralUnitLabel, splitReferralUnit } from '../referralUnitValue';
import { pickPackageForAge } from '../checkupApi';
import type { ActiveSession } from './persistentSessionStore';
import type { CaseFormData, CheckupCase, CheckupPackage, ExamRecord, LabResultOption, LabStatusOption } from '../checkupTypes';
import type { Prisma } from '../../../generated/prisma/client';
import type { PdfReceipt } from '../backend';

const answerSections = { symptoms: 2, history: 3, behaviors: 4 } as const;
type CaseRow = Awaited<ReturnType<typeof prisma.checkup_case.findMany>>[number];

function caseDate() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (name: string) => parts.find(item => item.type === name)?.value ?? '';
  return `${part('year')}${part('month')}${part('day')}`;
}

function serviceDate(value: string) {
  // datetime-local has no timezone; the form records local time in Thailand.
  return new Date(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00+07:00` : value);
}

function readable(row: CaseRow & { answers: { section: number; field: string; answer: Prisma.JsonValue }[]; exams: { details: Prisma.JsonValue; referral_unit_code: string | null; referral_unit_name: string | null; refer_destination_code: string | null; refer_destination_name: string | null }[] }): CheckupCase {
  const form = row.form_data as unknown as CaseFormData;
  const answers: Pick<CaseFormData, 'symptoms' | 'history' | 'behaviors'> = { symptoms: {}, history: {}, behaviors: {} };
  for (const answer of row.answers) {
    const section = Object.entries(answerSections).find(([, number]) => number === answer.section)?.[0] as keyof typeof answerSections | undefined;
    if (section) Object.assign(answers[section]!, { [answer.field]: answer.answer });
  }
  return {
    ...form, ...answers,
    id: row.id, case_number: row.case_number, service_unit_code: row.service_unit_code, service_unit: row.service_unit,
    patient_ref: decryptCaseValue(row.patient_ref_cipher),
    patient_name: row.patient_name_cipher ? decryptCaseValue(row.patient_name_cipher) : '',
    birth_date: row.birth_date_cipher ? decryptCaseValue(row.birth_date_cipher) : '',
    phone: row.phone_cipher ? decryptCaseValue(row.phone_cipher) : '',
    service_datetime: row.service_datetime.toISOString(),
    version: row.version,
    exam_records: row.exams.map(exam => {
      const details = exam.details as unknown as ExamRecord;
      const legacy = splitReferralUnit(details.referral_unit ?? '');
      const code = exam.referral_unit_code ?? legacy.code;
      const name = exam.referral_unit_name ?? legacy.name;
      const legacyDestination = splitReferralUnit(details.refer_destination ?? '');
      const destinationCode = exam.refer_destination_code ?? legacyDestination.code;
      const destinationName = exam.refer_destination_name ?? legacyDestination.name;
      return { ...details, referral_unit_code: code, referral_unit_name: name,
        referral_unit: details.referral_unit || referralUnitLabel(code, name),
        refer_destination_code: destinationCode, refer_destination_name: destinationName,
        refer_destination: details.refer_destination || referralUnitLabel(destinationCode, destinationName) };
    }),
    created_by_id: row.created_by_id, created_by_name: row.created_by_name, created_at: row.created_at.toISOString(),
    updated_by_id: row.updated_by_id, updated_by_name: row.updated_by_name, updated_at: row.updated_at.toISOString(),
  };
}

export async function loadCases(session: ActiveSession): Promise<CheckupCase[]> {
  const rows = await prisma.checkup_case.findMany({
    where: { deleted_at: null, ...(session.profile.role === 'admin' ? {} : { service_unit_code: session.profile.service_unit_code }) },
    include: { answers: true, exams: { orderBy: { sort_order: 'asc' } } },
    orderBy: { created_at: 'desc' },
  });
  return rows.map(readable);
}

export async function loadCaseById(session: ActiveSession, id: string): Promise<CheckupCase | null> {
  const row = await prisma.checkup_case.findFirst({ where: { id, deleted_at: null,
    ...(session.profile.role === 'admin' ? {} : { service_unit_code: session.profile.service_unit_code }) },
    include: { answers: true, exams: { orderBy: { sort_order: 'asc' } } },
  });
  return row ? readable(row) : null;
}

function splitForm(form: CaseFormData) {
  const { patient_ref: _ref, patient_name: _name, birth_date: _birth, phone: _phone, version: _version,
    symptoms: _symptoms, history: _history, behaviors: _behaviors, exam_records: _exams,
    ...rest } = form;
  void [_ref, _name, _birth, _phone, _version, _symptoms, _history, _behaviors, _exams];
  return rest as Prisma.InputJsonValue;
}

async function answerRows(form: CaseFormData) {
  const items = await prisma.checkup_answer_item.findMany({ where: { section: { in: [2, 3, 4] } }, select: { code: true, section: true, field_key: true, status: true } });
  const byField = new Map(items.map(item => [`${item.section}:${item.field_key}`, item]));
  return Object.entries(answerSections).flatMap(([section, number]) =>
    Object.entries((form[section as keyof typeof answerSections] ?? {}) as Record<string, string>)
      .map(([field, answer]) => {
        const item = byField.get(`${number}:${field}`);
        if (!item || item.status !== 'active') throw new Error(`ไม่พบรายการคำถามในมาสเตอร์: ${number}/${field}`);
        return { section: number, field, item_code: item.code, answer: answer as Prisma.InputJsonValue };
      }));
}

function examRows(form: CaseFormData, packages: CheckupPackage[], statuses: LabStatusOption[], results: LabResultOption[]) {
  const definitions = definitionsForAge(packages, form.age, form.gender);
  return (form.exam_records ?? []).map((exam, index) => {
    const definition = definitions.find(item => item.key === exam.key);
    if (!definition) throw new Error('รายการตรวจไม่ตรงกับแพ็กเกจ');
    const statusCode = exam.lab ? labStatusCode(exam.lab_progress) : null;
    const resultCode = exam.lab && exam.lab_progress === 'received' ? labResultCode(exam.lab_result) : null;
    const statusName = statusCode ? statuses.find(item => item.code === statusCode)?.name : null;
    const resultName = resultCode ? results.find(item => item.code === resultCode)?.name : null;
    const unit = exam.lab && exam.send_to_referral ? splitReferralUnit(exam.referral_unit) : { code: '', name: '' };
    const destination = exam.status === 'done' && exam.screening_result === 'risk' && exam.referral_decided && exam.refer_case
      ? splitReferralUnit(exam.refer_destination) : { code: '', name: '' };
    const { referral_unit: _unitDisplay, refer_destination: _destinationDisplay, ...storedExam } = exam;
    void [_unitDisplay, _destinationDisplay];
    const details = { ...storedExam, referral_unit_code: unit.code, referral_unit_name: unit.name,
      refer_destination_code: destination.code, refer_destination_name: destination.name };
    if (statusCode && !statusName || resultCode && !resultName) throw new Error('รหัสผลตรวจไม่พบในมาสเตอร์');
    return { service_package_code: exam.key, service_package_name: definition.label, sort_order: index + 1,
      status: exam.status, status_lab_code: statusCode, status_lab_name: statusName,
      result_lab_code: resultCode, result_lab_name: resultName,
      referral_unit_code: unit.code || null, referral_unit_name: unit.name || null,
      refer_destination_code: destination.code || null, refer_destination_name: destination.name || null,
      details: details as unknown as Prisma.InputJsonValue };
  });
}

export async function saveCase(session: ActiveSession, form: CaseFormData, packages: CheckupPackage[], statuses: LabStatusOption[], results: LabResultOption[], id?: string) {
  const definitions = definitionsForAge(packages, form.age, form.gender);
  const clean = normalizeCaseForm(form, definitions);
  const selectedPackage = pickPackageForAge(packages, clean.age);
  clean.package_id = selectedPackage?.id ?? '';
  clean.package_name = selectedPackage?.name ?? '';
  const exams = examRows(clean, packages, statuses, results);
  const answers = await answerRows(clean);
  const actor = session.profile;
  const common = {
    patient_ref_cipher: encryptCaseValue(clean.patient_ref.trim()), patient_ref_hash: caseSearchHash(clean.patient_ref),
    patient_name_cipher: clean.patient_name?.trim() ? encryptCaseValue(clean.patient_name.trim()) : null,
    birth_date_cipher: clean.birth_date?.trim() ? encryptCaseValue(clean.birth_date.trim()) : null,
    phone_cipher: clean.phone?.trim() ? encryptCaseValue(clean.phone.trim()) : null,
    phone_hash: clean.phone?.trim() ? caseSearchHash(clean.phone) : null,
    service_datetime: serviceDate(clean.service_datetime), form_data: splitForm(clean),
    updated_by_id: session.userId, updated_by_name: actor.full_name,
  };
  if (id) {
    if (!Number.isInteger(form.version) || !form.version || form.version < 1) throw new Error('ข้อมูลเคสไม่เป็นปัจจุบัน กรุณาโหลดหน้าใหม่');
    const existing = await prisma.checkup_case.findFirst({ where: { id, deleted_at: null,
      ...(actor.role === 'admin' ? {} : { service_unit_code: actor.service_unit_code }) } });
    if (!existing) throw new Error('ไม่พบเคสหรือไม่มีสิทธิ์เข้าถึง');
    await prisma.$transaction(async tx => {
      const changed = await tx.checkup_case.updateMany({ where: { id, version: form.version, deleted_at: null },
        data: { ...common, version: { increment: 1 } } });
      if (!changed.count) throw new Error('เคสนี้ถูกแก้ไขโดยผู้อื่น กรุณาโหลดหน้าใหม่ก่อนบันทึก');
      await tx.checkup_case_answer.deleteMany({ where: { case_id: id } });
      await tx.checkup_case_exam.deleteMany({ where: { case_id: id } });
      if (answers.length) await tx.checkup_case_answer.createMany({ data: answers.map(answer => ({ ...answer, case_id: id })) });
      if (exams.length) await tx.checkup_case_exam.createMany({ data: exams.map(exam => ({ ...exam, case_id: id })) });
      await tx.app_activity.create({ data: { actor_user_id: session.userId, actor_session_id: session.id,
        actor_name: actor.full_name, action: 'update', entity: 'case', entity_id: id, entity_name: existing.case_number,
        service_unit_code: existing.service_unit_code, service_unit: existing.service_unit } });
    });
    return;
  }
  const code = actor.service_unit_code;
  if (!/^\d{5}$/.test(code)) throw new Error('รหัสหน่วยบริการไม่ถูกต้อง');
  const prefix = `HC-${code}-${caseDate()}-`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const latest = await prisma.checkup_case.findFirst({ where: { case_number: { startsWith: prefix } }, orderBy: { case_number: 'desc' }, select: { case_number: true } });
    const next = (Number(latest?.case_number.slice(prefix.length) ?? 0) || 0) + 1;
    const caseNumber = `${prefix}${String(next).padStart(4, '0')}`;
    try {
      await prisma.$transaction(async tx => {
        const row = await tx.checkup_case.create({ data: {
          ...common, case_number: caseNumber, service_unit_code: code, service_unit: actor.service_unit,
          created_by_id: session.userId, created_by_name: actor.full_name,
        } });
        if (answers.length) await tx.checkup_case_answer.createMany({ data: answers.map(answer => ({ ...answer, case_id: row.id })) });
        if (exams.length) await tx.checkup_case_exam.createMany({ data: exams.map(exam => ({ ...exam, case_id: row.id })) });
        await tx.app_activity.create({ data: { actor_user_id: session.userId, actor_session_id: session.id,
          actor_name: actor.full_name, action: 'create', entity: 'case', entity_id: row.id, entity_name: caseNumber,
          service_unit_code: code, service_unit: actor.service_unit } });
      });
      return;
    } catch (error) {
      if ((error as { code?: string }).code !== 'P2002' || attempt === 4) throw error;
    }
  }
}

export async function deleteCase(session: ActiveSession, id: string) {
  const row = await prisma.checkup_case.findFirst({ where: { id, deleted_at: null,
    ...(session.profile.role === 'admin' ? {} : { service_unit_code: session.profile.service_unit_code }) } });
  if (!row) throw new Error('ไม่พบเคสหรือไม่มีสิทธิ์เข้าถึง');
  await prisma.$transaction(async tx => {
    const changed = await tx.checkup_case.updateMany({ where: { id, deleted_at: null }, data: { deleted_at: new Date(), updated_by_id: session.userId,
      updated_by_name: session.profile.full_name, version: { increment: 1 } } });
    if (!changed.count) throw new Error('เคสนี้ถูกลบแล้ว');
    await tx.app_activity.create({ data: { actor_user_id: session.userId, actor_session_id: session.id,
      actor_name: session.profile.full_name, action: 'delete', entity: 'case', entity_id: id, entity_name: row.case_number,
      service_unit_code: row.service_unit_code, service_unit: row.service_unit } });
  });
}

export async function recordCasePdfDownload(session: ActiveSession, id: string, receipt: PdfReceipt, downloadId: string) {
  const row = await prisma.checkup_case.findFirst({ where: { id, deleted_at: null,
    ...(session.profile.role === 'admin' ? {} : { service_unit_code: session.profile.service_unit_code }) } });
  if (!row) throw new Error('ไม่พบเคสหรือไม่มีสิทธิ์เข้าถึง');
  await prisma.$transaction(async tx => {
    await tx.checkup_case_print.create({ data: { id: downloadId, reference: receipt.reference, method: 'pdf_download',
      case_id: id, actor_user_id: session.userId, actor_session_id: session.id,
      actor_name: session.profile.full_name, service_unit_code: row.service_unit_code,
      printed_at: new Date(receipt.generatedAt) } });
    await tx.app_activity.create({ data: { actor_user_id: session.userId, actor_session_id: session.id,
      actor_name: session.profile.full_name, action: 'download', entity: 'case', entity_id: id, entity_name: `${receipt.reference} · ${row.case_number}`,
      service_unit_code: row.service_unit_code, service_unit: row.service_unit } });
  });
}
