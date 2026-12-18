"use client";
import { createContext, Fragment, useContext, useEffect, useState } from 'react';
import type { Backend, Profile } from './backend';
import Login from '@/components/auth/Login';
import { SESSION_CHANGED_EVENT } from './httpBackend';
import { authenticate } from './authenticate';
interface AuthState { user: Profile; logout: () => Promise<void>; updateProfile: (profile: Pick<Profile,'full_name'|'service_unit'>) => Promise<void> }
const AuthContext = createContext<AuthState | null>(null);
export function useAuth() { const value=useContext(AuthContext); if(!value) throw new Error('AuthProvider is required'); return value; }
export function AuthProvider({ backend, children, demo = false }: { backend: Backend; children: React.ReactNode; demo?: boolean }) {
  const [user,setUser]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const next = await backend.getProfile();
        if (active) setUser(current => JSON.stringify(current) === JSON.stringify(next) ? current : next);
      } catch { if (active) setError('ไม่สามารถโหลดบัญชีผู้ใช้ได้'); }
      finally { if (active) setLoading(false); }
    }
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh(); };
    void refresh();
    const timer = window.setInterval(onVisible, 30000);
    window.addEventListener('focus', onVisible);
    window.addEventListener(SESSION_CHANGED_EVENT, onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus',onVisible); window.removeEventListener(SESSION_CHANGED_EVENT,onVisible); document.removeEventListener('visibilitychange',onVisible); };
  },[backend]);
  async function login(selectedCode: string, demoAccountId?: string) {
    const profile = await authenticate(backend, selectedCode, demo, demoAccountId);
    setError('');
    setUser(profile);
  }

  async function logout() {try{await backend.signOut();setUser(null);}catch{setError('ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง');}}
  if(loading) return <p role="status" className="p-12 text-center">กำลังโหลดบัญชี...</p>;
  if(!user) return <Login onLogin={login} demo={demo} />;
  return <AuthContext value={{user,logout,updateProfile:async(profile)=>{setUser(await backend.updateProfile(profile));}}}>{error&&<p role="alert" className="p-3 text-destructive">{error}</p>}<Fragment key={user.id}>{children}</Fragment></AuthContext>;
}
