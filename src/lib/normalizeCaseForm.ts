import type { CaseFormData, ExamRecord } from './checkupTypes';
import { EXAM_DEFINITIONS, syncExams, type ExamDefinition } from './screening';
import { SYMPTOM_ITEMS } from './symptomItems';

function normalizeExam(record: ExamRecord, definitions: readonly ExamDefinition[]): ExamRecord {
  const definition = definitions.find(exam => exam.key === record.key);
  const done = record.status === 'done';
  const lab = done && !!definition && 'lab' in definition;
  const cxr = done && !!definition && 'referral' in definition;
  const risk = cxr && record.screening_result === 'risk';
  return {
    ...record,
    skip_reason: record.status === 'skipped' ? record.skip_reason : '',
    note: definition && 'additional' in definition && done ? record.note : '',
    lab,
    send_to_referral: lab && record.send_to_referral,
    referral_unit: lab && record.send_to_referral ? record.referral_unit : '',
    referral_unit_code: lab && record.send_to_referral ? record.referral_unit_code ?? '' : '',
    referral_unit_name: lab && record.send_to_referral ? record.referral_unit_name ?? '' : '',
    lab_progress: lab ? record.lab_progress : 'pending',
    lab_result: lab && record.lab_progress === 'received' ? record.lab_result : 'pending',
    lab_reference: lab ? record.lab_reference : '',
    sent_date: lab && record.lab_progress !== 'pending' ? record.sent_date : '',
    received_date: lab && record.lab_progress === 'received' ? record.received_date : '',
    screening_result: cxr ? record.screening_result : 'pending',
    referral_decided: risk && record.referral_decided,
    refer_case: risk && record.referral_decided && record.refer_case,
    refer_destination: risk && record.referral_decided && record.refer_case ? record.refer_destination : '',
    refer_destination_code: risk && record.referral_decided && record.refer_case ? record.refer_destination_code ?? '' : '',
    refer_destination_name: risk && record.referral_decided && record.refer_case ? record.refer_destination_name ?? '' : '',
  };
}

export function normalizeCaseForm<T extends CaseFormData>(form: T, definitions?: ExamDefinition[]): T {
  const symptoms = { ...(form.symptoms ?? {}) };
  for (const { key, label } of SYMPTOM_ITEMS) {
    if (symptoms[label] !== undefined) {
      symptoms[key] ??= symptoms[label];
      delete symptoms[label];
    }
  }
  const history = { ...(form.history ?? {}) };
  if (history.disease_status !== 'มี') {
    history.diseases = '';
    history.disease_other = '';
  } else if (!history.diseases?.split('|').includes('อื่นๆ')) {
    history.disease_other = '';
  }
  if (history.medication_status !== 'มี') history.medications = '';
  if (history.allergy_status !== 'มี') history.allergies = '';
  history.family_status = history.family?.split('|').filter(Boolean).length ? 'มี' : 'ไม่มี';

  return {
    ...form,
    symptoms,
    history,
    behaviors: Number(form.age) < 13 ? {} : { ...(form.behaviors ?? {}) },
    exam_records: syncExams(form.exam_records ?? [], form.age, form.gender, definitions).map(record => normalizeExam(record, definitions ?? EXAM_DEFINITIONS)),
    abnormal_findings: form.result_summary === 'normal' ? [] : form.abnormal_findings,
    abnormal_other: form.result_summary === 'normal' ? '' : form.abnormal_other,
    lab_referral_unit: form.lab_sent ? form.lab_referral_unit : '',
  };
}
