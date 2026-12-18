import type { CheckupPackage, ExamRecord, PackageExam } from './checkupTypes';
import { pickPackageForAge } from './checkupApi';

export const AGE_GROUPS = [
  { key: '0-5', label: '0–5 ปี', min: 0, max: 5 },
  { key: '6-12', label: '6–12 ปี', min: 6, max: 12 },
  { key: '13-24', label: '13–24 ปี', min: 13, max: 24 },
  { key: '25-34', label: '25–34 ปี', min: 25, max: 34 },
  { key: '35-44', label: '35–44 ปี', min: 35, max: 44 },
  { key: '45-59', label: '45–59 ปี', min: 45, max: 59 },
  { key: '60+', label: '60 ปีขึ้นไป', min: 60, max: 120 },
] as const;
export const EXAM_DEFINITIONS = [
  { key: 'history_exam_vitals', label: 'ซักประวัติ / ตรวจร่างกาย / สัญญาณชีพ', groups: [0,1,2,3,4,5,6] },
  { key: 'child_development', label: 'ประเมินพัฒนาการ / โภชนาการเด็ก', groups: [0,1] },
  { key: 'vision', label: 'คัดกรองสายตา / การมองเห็น', groups: [0,1,6] },
  { key: 'oral', label: 'ประเมินสุขภาพช่องปาก / ฟัน', groups: [0,1,2] },
  { key: 'vaccination', label: 'วัคซีนตามเกณฑ์อายุ', groups: [0,1,2,3,4,5,6] },
  { key: 'hb_hct', label: 'Hb/Hct (6–12 เดือน, 3–5 ปี)', groups: [0], lab: true },
  { key: 'cbc_female', label: 'CBC โลหิตจาง (หญิง)', groups: [2], lab: true, femaleOnly: true },
  { key: 'iron_folate', label: 'ยาเม็ดเสริมธาตุเหล็ก + โฟเลต', groups: [2,3,4] },
  { key: 'hpv_dna', label: 'HPV DNA (มะเร็งปากมดลูก)', groups: [3,4,5], lab: true },
  { key: 'fpg', label: 'FPG (กลุ่มเสี่ยง)', groups: [4,5], lab: true },
  { key: 'lipids', label: 'ไขมัน TC + HDL', groups: [5,6], lab: true },
  { key: 'fit', label: 'FIT คัดกรองมะเร็งลำไส้', groups: [5,6], lab: true },
  { key: 'hbsag', label: 'HBsAg', groups: [4,5,6], lab: true },
  { key: 'anti_hcv', label: 'Anti-HCV', groups: [4,5,6], lab: true },
  { key: 'cxr', label: 'CXR วัณโรค (กลุ่มเสี่ยงสูง)', groups: [2,3,4,5,6], referral: true },
  { key: 'mental_health', label: 'สุขภาพจิต / ซึมเศร้า / สุรา-บุหรี่', groups: [2,3,4,5,6] },
  { key: 'additional', label: 'ตรวจเพิ่มเติม', groups: [4,5,6] },
] as const;
export type ExamDefinition = { key: string; label: string; labType?: PackageExam['labType']; serviceLab?: string; lab?: boolean; referral?: boolean; additional?: boolean };
export function definitionsForPackage(pkg?: CheckupPackage): ExamDefinition[] {
  return (pkg?.exams ?? []).map((exam: PackageExam) => ({ key: exam.key, label: exam.label, labType: exam.labType, serviceLab: exam.serviceLab,
    ...(exam.labType === '2' ? { lab: true } : {}),
    ...(exam.labType === '3' ? { referral: true } : {}),
    ...(exam.labType === '4' ? { additional: true } : {}) }));
}
export function definitionsForAge(packages: CheckupPackage[], age: string | number, gender?: string): ExamDefinition[] {
  const pkg = pickPackageForAge(packages, age);
  const definitions = definitionsForPackage(pkg);
  return definitions.filter(exam => !/หญิง\s*13[–-]24/.test(exam.label) || gender === 'female');
}
export function ageGroupFor(age: string | number) {
  if (String(age).trim() === '' || !Number.isFinite(Number(age))) return undefined;
  return AGE_GROUPS.find(group => Number(age) >= group.min && Number(age) <= group.max);
}
export function examsFor(age: string | number, gender?: string) {
  const group = ageGroupFor(age);
  if (!group) return [];
  const index = AGE_GROUPS.indexOf(group);
  return EXAM_DEFINITIONS.filter(exam => (exam.groups as readonly number[]).includes(index) && (!('femaleOnly' in exam) || gender === 'female'));
}
export function emptyExam(key: string): ExamRecord {
  return { key, status:'pending', lab:false, send_to_referral:false, referral_unit:'', referral_unit_code:'', referral_unit_name:'', lab_progress:'pending', lab_result:'pending', lab_reference:'', sent_date:'', received_date:'', refer_case:false, referral_decided:false, screening_result:'pending', refer_destination:'', refer_destination_code:'', refer_destination_name:'', skip_reason:'', note:'' };
}
export function syncExams(records: ExamRecord[], age: string | number, gender?: string, definitions?: ExamDefinition[]) {
  return (definitions ?? examsFor(age,gender)).map(exam => {
    const record = records.find(item => item.key === exam.key) ?? emptyExam(exam.key);
    const labExam = 'lab' in exam;
    const status = labExam && record.status === 'done' && !record.lab ? (record.skip_reason.trim() ? 'skipped' : 'pending') : record.status;
    return {
      ...record,
      status,
      lab: labExam && status === 'done',
      referral_decided: 'referral' in exam ? (record.referral_decided ?? record.refer_case) : false,
      ...(!('lab' in exam) ? {lab:false,send_to_referral:false,referral_unit:'',referral_unit_code:'',referral_unit_name:'',lab_progress:'pending' as const,lab_result:'pending' as const,lab_reference:'',sent_date:'',received_date:''} : {}),
      ...(!('referral' in exam) ? {refer_case:false,screening_result:'pending' as const,refer_destination:'',refer_destination_code:'',refer_destination_name:''} : record.screening_result !== 'risk' ? {refer_case:false,referral_decided:false,refer_destination:'',refer_destination_code:'',refer_destination_name:'',screening_result:record.screening_result ?? 'pending'} : {}),
    };
  });
}
export function examMetrics(records: ExamRecord[], definitions?: ExamDefinition[]) {
  const total = records.length;
  const done = records.filter(record => {
    const definition = definitions?.find(exam => exam.key === record.key);
    const isReferral = definition ? 'referral' in definition : record.key === 'cxr';
    const isAdditional = definition ? 'additional' in definition : record.key === 'additional';
    return record.status === 'done' && (!isReferral || (record.screening_result === 'normal' || (record.screening_result === 'risk' && record.referral_decided && (!record.refer_case || !!record.refer_destination.trim())))) && (!isAdditional || !!record.note.trim());
  }).length;
  const skipped = records.filter(record => record.status === 'skipped').length;
  const skippedWithReason = records.filter(record => record.status === 'skipped' && (definitions?.some(exam => exam.key === record.key && 'additional' in exam) || record.key === 'additional' || !!record.skip_reason.trim())).length;
  const completed = done + skippedWithReason;
  const labRecords = records.filter(record => (definitions ?? EXAM_DEFINITIONS).some(exam => exam.key === record.key && 'lab' in exam));
  const labEligible = labRecords.length;
  const labChecklistCompleted = labRecords.filter(record => (record.status === 'skipped' && !!record.skip_reason.trim()) || record.status === 'done').length;
  const labs = records.filter(record => record.lab && record.status === 'done');
  const labReceived = labs.filter(record => record.lab_progress === 'received' && record.lab_result !== 'pending').length;
  const pendingLabs = labs.length - labReceived;
  return { total, done, skipped, completed, percent: total ? Math.round(completed / total * 100) : 0, labEligible, labChecklistCompleted, labTotal: labs.length, labReceived, pendingLabs,
    ready: total > 0 && completed === total && pendingLabs === 0 };
}
export function caseProgress(value: {age:string;gender:string;exam_records?:ExamRecord[]}, packages?: CheckupPackage[]) {
  const definitions = packages ? definitionsForAge(packages,value.age,value.gender) : undefined;
  return examMetrics(syncExams(value.exam_records ?? [],value.age,value.gender,definitions),definitions);
}
