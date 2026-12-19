import type { CaseFormData, CheckupCase, CheckupPackage, ReferralUnit, ReferralHospitalOption, LabStatusOption, LabResultOption } from './checkupTypes';
export interface Profile { id: string; email: string; full_name: string; position?: string; demo_account_id?: string; service_unit: string; service_unit_code: string; role: 'admin' | 'user' }
export interface UserSessionStatus {
  logged_in: boolean; active_sessions: number;
  last_login_at: string | null; last_seen_at: string | null;
}
export type ActivityAction = 'create' | 'update' | 'delete' | 'print' | 'download' | 'login' | 'logout' | 'expire';
export interface ActivityRecord {
  id: string; occurred_at: string; actor_id: string; actor_name: string;
  service_unit_code: string; service_unit: string; action: ActivityAction;
  entity: 'case' | 'package' | 'referral_unit' | 'profile' | 'session' | 'queue_day';
  entity_id: string; entity_name: string;
}
export interface CheckupData {
  cases: CheckupCase[]; packages: CheckupPackage[]; referralUnits: ReferralUnit[]; referralHospitalOptions?: ReferralHospitalOption[]; labStatusOptions?: LabStatusOption[]; labResultOptions?: LabResultOption[];
  users: (Profile & Partial<UserSessionStatus>)[]; activities: ActivityRecord[];
}
export interface PdfReceipt { reference: string; actorName: string; generatedAt: string }
/** Implement with the selected database/auth provider. Never ship privileged credentials to the browser. */
export interface Backend {
  getProfile(): Promise<Profile | null>;
  signIn(selectedServiceUnitCode: string, demoAccountId?: string): Promise<void>;
  signOut(): Promise<void>;
  updateProfile(profile: Pick<Profile, 'full_name' | 'service_unit'>): Promise<Profile>;
  load(): Promise<CheckupData>;
  saveCase(form: CaseFormData, id?: string): Promise<void>;
  deleteCase(id: string): Promise<void>;
  savePackage(pkg: Omit<CheckupPackage, 'id'> & { id?: string }): Promise<void>;
  deletePackage(id: string): Promise<void>;
  saveReferralUnit(name: string): Promise<void>;
  deleteReferralUnit(id: string): Promise<void>;
  addReferralHospital(hoscode: string): Promise<void>;
  removeReferralHospital(id: string): Promise<void>;
}
