import type { Profile } from './backend';
import { DEMO_SERVICE_UNITS } from './serviceUnits';

// Mock OAuth identities, never use a browser-selected identity in production.
export const DEMO_ACCOUNTS: Profile[] = [
  { id: 'demo-user', full_name: 'เจ้าหน้าที่บันทึกข้อมูล 1', position: 'เจ้าหน้าที่บันทึกข้อมูล', email: 'staff1@example.com', role: 'user', service_unit_code: '01072', service_unit: DEMO_SERVICE_UNITS[0].name },
  { id: 'demo-colleague', full_name: 'เจ้าหน้าที่บันทึกข้อมูล 2', position: 'เจ้าหน้าที่บันทึกข้อมูล', email: 'staff2@example.com', role: 'user', service_unit_code: '01072', service_unit: DEMO_SERVICE_UNITS[0].name },
  { id: 'demo-south', full_name: 'เจ้าหน้าที่บันทึกข้อมูล 3', position: 'เจ้าหน้าที่บันทึกข้อมูล', email: 'staff3@example.com', role: 'user', service_unit_code: '01073', service_unit: DEMO_SERVICE_UNITS[1].name },
  { id: 'demo-admin', full_name: 'ผู้ดูแลระบบ', position: 'ผู้ดูแลระบบ', email: 'admin@example.com', role: 'admin', service_unit_code: '00003', service_unit: DEMO_SERVICE_UNITS[2].name },
];
