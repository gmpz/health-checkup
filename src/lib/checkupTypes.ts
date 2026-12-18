import type { CLAIM, GENDER, LAB_STATUS, RESULT } from './checkupLabels';
export interface CheckupPackage {
  id: string; name: string; min_age: number; max_age: number;
  items: string[]; abnormalities: string[];
  exams?: PackageExam[];
}
export interface PackageExam { key: string; label: string; labType: '1' | '2' | '3' | '4'; serviceLab: string }
export type ExamStatus = 'pending' | 'done' | 'skipped';
export type LabProgress = 'pending' | 'sent' | 'waiting' | 'received';
export interface LabStatusOption { code: string; name: string }
export interface LabResultOption { code: string; name: string }
export interface ExamRecord {
  key: string;
  status: ExamStatus;
  lab: boolean;
  send_to_referral: boolean;
  referral_unit: string;
  referral_unit_code?: string;
  referral_unit_name?: string;
  lab_progress: LabProgress;
  lab_result: 'pending' | 'normal' | 'abnormal';
  lab_reference: string;
  sent_date: string;
  received_date: string;
  refer_case: boolean;
  referral_decided: boolean;
  screening_result: 'pending' | 'normal' | 'risk';
  refer_destination: string;
  refer_destination_code?: string;
  refer_destination_name?: string;
  skip_reason: string;
  note: string;
}
export interface ReferralUnit { id: string; code?: string; name: string; service_unit_code: string; service_unit: string; source: 'master' | 'custom' }
export interface ReferralHospitalOption { hoscode: string; hosname: string }
export interface CaseFormData {
  version?: number;
  case_source?: 'mor_prom' | 'walk_in';
  age_group?: string;
  patient_name?: string;
  birth_date?: string;
  phone?: string;
  informant?: string;
  entitlement?: string;
  pregnant_or_breastfeeding?: boolean;
  vitals?: Record<string, string>;
  symptoms?: Record<string, 'ไม่มี' | 'มี'>;
  history?: Record<string, string>;
  behaviors?: Record<string, string>;
  exam_records?: ExamRecord[];
  preliminary_result?: string;
  preliminary_referral?: string;
  screener_name?: string;
  screener_position?: string;
  overall_status?: 'pending' | 'normal' | 'risk' | 'abnormal';
  patient_ref: string; age: string; gender: '' | keyof typeof GENDER;
  service_datetime: string; package_id: string; package_name: string;
  lab_sent: boolean; lab_status: keyof typeof LAB_STATUS; lab_referral_unit: string;
  result_summary: keyof typeof RESULT; abnormal_findings: string[]; abnormal_other: string;
  claim_status: keyof typeof CLAIM;
}
export interface CheckupCase extends CaseFormData { id: string; case_number: string; service_unit: string; service_unit_code: string; created_by_id?: string; created_by_name?: string; created_at?: string; updated_by_id?: string; updated_by_name?: string; updated_at?: string }
export type FormErrors = Partial<Record<keyof CaseFormData, string>>;
export interface SectionProps { form: CaseFormData; set: (patch: Partial<CaseFormData>) => void }
