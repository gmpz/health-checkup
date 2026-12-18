import { Suspense } from 'react';
import CaseEditor from '@/components/cases/CaseEditor';
async function Content({ params }: { params: Promise<{caseId: string}> }) {
  const { caseId } = await params;
  return <CaseEditor caseId={caseId} />;
}
export default function Page({ params }: { params: Promise<{caseId: string}> }) {
  return <Suspense fallback={<p role="status" className="p-8 text-center">กำลังโหลด...</p>}><Content params={params}/></Suspense>;
}
