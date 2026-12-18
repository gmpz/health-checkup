"use client";
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import type { Backend, CheckupData } from './backend';
type Mutations = Pick<Backend,'saveCase'|'deleteCase'|'savePackage'|'deletePackage'|'saveReferralUnit'|'deleteReferralUnit'|'addReferralHospital'|'removeReferralHospital'>;
interface State extends CheckupData, Mutations { loading: boolean; error: string; reload: () => Promise<void> }
const CheckupContext = createContext<State|null>(null);
export function useCheckup() { const value=useContext(CheckupContext);if(!value)throw new Error('CheckupProvider is required');return value; }
export function CheckupProvider({backend, children}:{backend:Backend;children:React.ReactNode}) {
  const { user } = useAuth();
  const [data,setData]=useState<CheckupData>({cases:[],packages:[],referralUnits:[],users:[],activities:[]});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const reload=useCallback(async()=>{try{const next=await backend.load();setData(next);setError('');}catch(e){setError(e instanceof Error?e.message:'โหลดข้อมูลไม่สำเร็จ');}finally{setLoading(false);}},[backend]);
  useEffect(() => {
    let active = true;
    backend.load().then(next => { if (active) { setData(next); setError(''); } })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [backend, user]);
  async function mutate(work:()=>Promise<void>) { await work();await reload(); }
  return <CheckupContext value={{...data,loading,error,reload,saveCase:(form,id)=>mutate(()=>backend.saveCase(form,id)),deleteCase:id=>mutate(()=>backend.deleteCase(id)),savePackage:pkg=>mutate(()=>backend.savePackage(pkg)),deletePackage:id=>mutate(()=>backend.deletePackage(id)),saveReferralUnit:name=>mutate(()=>backend.saveReferralUnit(name)),deleteReferralUnit:id=>mutate(()=>backend.deleteReferralUnit(id)),addReferralHospital:hoscode=>mutate(()=>backend.addReferralHospital(hoscode)),removeReferralHospital:id=>mutate(()=>backend.removeReferralHospital(id))}}>{children}</CheckupContext>;
}
