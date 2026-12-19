"use client";

import { useAuth } from '@/lib/AuthContext';
import { useCheckup } from '@/lib/CheckupContext';
import { Button } from '@/components/ui/button';
import ServiceUnitCard from '@/components/settings/ServiceUnitCard';
import PackageManager from '@/components/settings/PackageManager';
import ReferralUnits from '@/components/settings/ReferralUnits';

export default function Settings() {
  const { user } = useAuth();
  const { packages, referralUnits, referralHospitalOptions = [], loading, error, reload } = useCheckup();

  return (
    <div className="mx-auto min-w-0 max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">แพ็กเกจ & หน่วยแม่ข่าย</h1>
        <p className="mt-1 text-sm text-muted-foreground">จัดการหน่วยบริการ แพ็กเกจตรวจสุขภาพ และหน่วยแม่ข่ายที่ส่งตรวจ Lab</p>
      </div>
      <ServiceUnitCard user={user} />
      {loading ? <p role="status">กำลังโหลด...</p> : error ? (
        <div role="alert" className="surface space-y-3 p-5">
          <p className="text-destructive">{error}</p>
          <Button onClick={() => void reload()}>ลองอีกครั้ง</Button>
        </div>
      ) : (
        <>
          <PackageManager packages={packages} />
          <ReferralUnits units={referralUnits} options={referralHospitalOptions} canEdit canDelete={user.role === 'admin'} showUnit={user.role === 'admin'} />
        </>
      )}
    </div>
  );
}
