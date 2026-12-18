import type { Backend } from './backend';
import { DEMO_ACCOUNTS } from './demoAccounts';
import { verifyServiceUnit } from './serviceUnits';

export async function authenticate(backend: Backend, selectedCode: string, demo: boolean, demoAccountId?: string) {
  const expected = demo ? DEMO_ACCOUNTS.find(account => account.id === demoAccountId) : undefined;
  if (demo && !expected) throw new Error('กรุณาเลือกบัญชี OAuth ทดลองอีกครั้ง');
  try {
    await backend.signIn(selectedCode, demo ? demoAccountId : undefined);
    const profile = await backend.getProfile();
    if (!profile) throw new Error('ไม่พบข้อมูลบัญชีผู้ใช้');
    verifyServiceUnit(selectedCode, profile.service_unit_code);
    if (expected && (profile.demo_account_id ?? profile.id) !== expected.id) {
      throw new Error('บัญชีที่ได้รับไม่ตรงกับบัญชีทดลองที่เลือก กรุณา refresh หน้าเว็บแล้วเข้าสู่ระบบใหม่');
    }
    return profile;
  } catch (error) {
    await backend.signOut();
    throw error;
  }
}
