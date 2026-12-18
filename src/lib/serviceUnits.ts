export interface ServiceUnit { code: string; name: string }
export const DEMO_ADMIN_SERVICE_UNIT: ServiceUnit = { code: '00003', name: 'หน่วยบริหารระบบ (ทดลอง)' };
export const DEMO_SERVICE_UNITS: ServiceUnit[] = [
  { code: '01072', name: 'โรงพยาบาลส่งเสริมสุขภาพตำบลบ้านกระแชง' },
  { code: '01073', name: 'โรงพยาบาลส่งเสริมสุขภาพตำบลบ้านใหม่' },
  DEMO_ADMIN_SERVICE_UNIT,
];
export function verifyServiceUnit(selectedCode: string, returnedCode: string) {
  // Codes are identifiers: preserve leading zeroes and reject missing values.
  if (!selectedCode || !returnedCode || selectedCode !== returnedCode) {
    throw new Error('รหัสหน่วยบริการจาก OAuth ไม่ตรงกับหน่วยบริการที่เลือก กรุณาเลือกหน่วยบริการให้ตรงกับบัญชีแล้วลองอีกครั้ง');
  }
}
