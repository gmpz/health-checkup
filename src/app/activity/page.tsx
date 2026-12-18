import { Suspense } from 'react';
import ActivityLog from '@/components/team/ActivityLog';
export default function Page() { return <Suspense fallback={<p role="status">กำลังโหลด...</p>}><ActivityLog /></Suspense>; }
