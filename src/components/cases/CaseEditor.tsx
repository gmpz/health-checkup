"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCheckup } from '@/lib/CheckupContext';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import CaseForm from './CaseForm';
import CaseSummary from './CaseSummary';
import type { CaseFormData } from '@/lib/checkupTypes';
import { toDateTimeInput } from '@/lib/formatDate';
export default function CaseEditor({ caseId }: { caseId?: string }) {
  const { cases, packages, referralUnits, labStatusOptions = [], labResultOptions = [], loading, error, saveCase, deleteCase } = useCheckup();
  const { user } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  const [initial] = useState<CaseFormData>(() => ({patient_ref:'', age:'', gender:'', service_datetime:toDateTimeInput(new Date()), package_id:'', package_name:'', lab_sent:false, lab_status:'in_transit', lab_referral_unit:'', result_summary:'normal', abnormal_findings:[], abnormal_other:'', claim_status:'pending', exam_records:[], overall_status:'pending'}));
  const item = cases.find(c => c.id === caseId);
  async function submit(form: CaseFormData) {
    setBusy(true); setMessage(''); setSaved(false);
    try { await saveCase(form, caseId); if (caseId) setSaved(true); else router.push('/'); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'บันทึกไม่สำเร็จ'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!caseId || !window.confirm('ยืนยันลบเคสนี้? เคสจะถูกซ่อนจากรายการ แต่ข้อมูลยังคงอยู่ในระบบ')) return;
    setBusy(true);
    try { await deleteCase(caseId); router.push('/'); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'ลบไม่สำเร็จ'); }
    finally { setBusy(false); }
  }
  if (loading) return <p role="status" className="p-8 text-center">กำลังโหลด...</p>;
  if (error) return <p role="alert" className="text-destructive">{error}</p>;
  if (caseId && !item) return <div className="space-y-4"><h1>ไม่พบเคสนี้</h1><Link href="/">กลับรายการเคส</Link></div>;
  if (!user?.service_unit) return <div className="surface space-y-4 p-6"><p>กรุณาระบุหน่วยบริการก่อนบันทึกเคส</p><Button nativeButton={false} render={<Link href="/settings" />}>ไปหน้าตั้งค่า</Button></div>;
  return <div className="mx-auto min-w-0 max-w-4xl space-y-5 print:max-w-none"><div className="case-screen-only space-y-5"><Link href="/" className="block w-fit text-sm text-muted-foreground">← กลับรายการเคส</Link>{item ? <CaseSummary item={item} packages={packages} /> : <h1 className="text-2xl font-semibold">บันทึกเคสใหม่</h1>}{message && <p role="alert" className="text-destructive">{message}</p>}<CaseForm key={caseId ? `${caseId}-${item?.version ?? 0}` : 'new'} initial={item ? {...item, service_datetime:toDateTimeInput(item.service_datetime)} : initial} packages={packages} referralUnits={referralUnits.filter(unit => unit.service_unit_code === (item?.service_unit_code || user.service_unit_code))} labStatusOptions={labStatusOptions} labResultOptions={labResultOptions} submitting={busy} saveFeedback={saved ? 'บันทึกการแก้ไขเรียบร้อยแล้ว' : undefined} onSubmit={submit} onDelete={caseId ? <Button variant="destructive" disabled={busy} onClick={remove}>ลบเคส</Button> : undefined}/></div></div>;
}
