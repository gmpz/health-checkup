"use client";

import { useEffect, useState } from 'react';
import type { Backend } from '@/lib/backend';
import { createHttpBackend } from '@/lib/httpBackend';
import { AuthProvider } from '@/lib/AuthContext';
import { CheckupProvider } from '@/lib/CheckupContext';
import AppShell from './AppShell';

export default function AppProviders({ children, backend }: { children: React.ReactNode; backend?: Backend }) {
  const [httpBackend] = useState(createHttpBackend);
  const [demoEnabled, setDemoEnabled] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function loadAuthConfig() {
      try {
        const response = await fetch('/api/auth/config', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const config = await response.json();
        if (!controller.signal.aborted) setDemoEnabled(config.demoEnabled === true);
      } catch {
        // Keep demo disabled if the server configuration cannot be loaded.
      }
    }
    void loadAuthConfig();
    return () => controller.abort();
  }, []);
  const activeBackend = backend ?? httpBackend;
  return <AuthProvider backend={activeBackend} demo={demoEnabled}>
      <CheckupProvider backend={activeBackend}><AppShell>{children}</AppShell></CheckupProvider>
  </AuthProvider>;
}
