import type { Metadata } from 'next';
import AppProviders from '@/components/AppProviders';
import './globals.css';
export const metadata: Metadata = { title:'HealthCheck — บันทึกเคสตรวจสุขภาพ', description:'จัดการเคสตรวจสุขภาพ แพ็กเกจ ผล Lab และการเบิกเงิน' };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="th" className="h-full antialiased"><body className="min-h-full"><AppProviders>{children}</AppProviders></body></html>;
}
