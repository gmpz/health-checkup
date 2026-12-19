"use client";

import { useState } from 'react';
import type { Backend } from '@/lib/backend';
import { createHttpBackend } from '@/lib/httpBackend';
import { AuthProvider } from '@/lib/AuthContext';
import { CheckupProvider } from '@/lib/CheckupContext';
import AppShell from './AppShell';

export default function AppProviders({ children, backend }: { children: React.ReactNode; backend?: Backend }) {
  const [demoBackend] = useState(createHttpBackend);
  const activeBackend = backend ?? demoBackend;
  const demo = !backend;
  return <>
    {demo && <div role="note" className="border-b border-border bg-accent px-4 py-2 text-center text-xs leading-relaxed sm:text-sm text-accent-foreground">OAuth ทดลอง · Session และข้อมูลเก็บใน server ชั่วคราว — refresh แล้วยังอยู่ แต่รีสตาร์ต server แล้วข้อมูลอาจหาย</div>}
    <AuthProvider backend={activeBackend} demo={demo}>
      <CheckupProvider backend={activeBackend}><AppShell>{children}</AppShell></CheckupProvider>
    </AuthProvider>
  </>;
}
