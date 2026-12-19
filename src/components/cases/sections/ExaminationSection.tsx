"use client";
import { useState } from 'react';
import type { ExamRecord, LabResultOption, LabStatusOption, ReferralUnit, SectionProps } from '@/lib/checkupTypes';
import { labResultCode, labResultForCode, labResultLabel } from '@/lib/labResult';
import { labProgressForCode, labStatusCode, labStatusLabel } from '@/lib/labStatus';
import { splitReferralUnit } from '@/lib/referralUnitValue';
import { examMetrics, syncExams, type ExamDefinition } from '@/lib/screening';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

function ExamMetricCard({label,completed,total}: {label:string;completed:number;total:number}) {
  const tone = total === 0 ? 'text-muted-foreground'
    : completed === total ? 'text-emerald-700 dark:text-emerald-300'
    : completed === 0 ? 'text-amber-700 dark:text-amber-300'
    : 'text-sky-700 dark:text-sky-300';
  return <div className="surface p-3"><p className="text-xs text-muted-foreground">{label}</p><p className={cn('mt-1 text-xl font-semibold',tone)}>{completed}/{total}</p></div>;
}

const LAB_STATUS_TONE = {
  pending: 'text-muted-foreground',
  sent: 'text-sky-700 dark:text-sky-300',
  waiting: 'text-amber-700 dark:text-amber-300',
  received: 'text-emerald-700 dark:text-emerald-300',
} as const;

const LAB_RESULT_TONE = {
  pending: 'text-amber-700 dark:text-amber-300',
  normal: 'text-emerald-700 dark:text-emerald-300',
  abnormal: 'text-destructive',
} as const;

export default function ExaminationSection({form,set,referralUnits,labStatusOptions,labResultOptions,definitions}:SectionProps & {referralUnits:ReferralUnit[];labStatusOptions:LabStatusOption[];labResultOptions:LabResultOption[];definitions:ExamDefinition[]}) {
  const [openLabs,setOpenLabs] = useState<Set<string>>(() => new Set());
  const [openReferrals,setOpenReferrals] = useState<Set<string>>(() => new Set());
  const [openSkipped,setOpenSkipped] = useState<Set<string>>(() => new Set());
  const [openAdditional,setOpenAdditional] = useState(false);
  function setLabOpen(key:string,open:boolean) {
    setOpenLabs(current => {const next=new Set(current);if(open)next.add(key);else next.delete(key);return next});
  }
  function setReferralOpen(key:string,open:boolean) {
    setOpenReferrals(current => {const next=new Set(current);if(open)next.add(key);else next.delete(key);return next});
  }
  function setSkippedOpen(key:string,open:boolean) {
    setOpenSkipped(current => {const next=new Set(current);if(open)next.add(key);else next.delete(key);return next});
  }
  const records = syncExams(form.exam_records ?? [],form.age,form.gender,definitions);
  const metrics = examMetrics(records,definitions);
  const defaultReferralUnit = referralUnits.find(unit => unit.source === 'master')?.name ?? '';
  function patch(key:string,changes:Partial<ExamRecord>) {
    set({exam_records:records.map(record => record.key === key ? {...record,...changes} : record)});
  }
  if (!definitions.length) return <p className="text-sm text-muted-foreground">ระบุอายุเพื่อแสดงรายการตรวจตามกลุ่มวัย</p>;
  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-3"><ExamMetricCard label="รายการตรวจ" completed={metrics.completed} total={metrics.total}/><ExamMetricCard label="สถานะเจาะ/เก็บสิ่งส่งตรวจ (ทำ/ไม่ทำ)" completed={metrics.labChecklistCompleted} total={metrics.labEligible}/><ExamMetricCard label="ผลตรวจจากสิ่งส่งตรวจ" completed={metrics.labReceived} total={metrics.labTotal}/></div>
    <div><div className="mb-2 flex justify-between text-sm"><span>ความคืบหน้าเช็กลิสต์</span><strong>{metrics.percent}%</strong></div><Progress value={metrics.percent}/></div>
    <div className="space-y-2">{definitions.map((exam,index)=>{const record=records[index];const canLab='lab' in exam;const canRefer='referral' in exam;const canAdditional='additional' in exam;const needsDetails = canAdditional && record.status==='done' && !record.note.trim() || record.status==='skipped' && !canAdditional && !record.skip_reason.trim() || canRefer && record.status==='done' && (record.screening_result==='pending' || record.screening_result==='risk' && (!record.referral_decided || record.refer_case && !record.refer_destination.trim()));return <section key={exam.key} className="rounded-lg border border-border bg-card p-3">
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 text-sm font-medium"><span>{index + 1}. {exam.label}</span>{canLab && <span className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300">เจาะ/เก็บสิ่งส่งตรวจ</span>}</p><div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"><span className={cn(needsDetails && 'font-medium text-amber-700 dark:text-amber-300')}>{canAdditional?(record.status==='done'?(record.note.trim()?'มีรายการตรวจเพิ่มเติม':'รอระบุรายการตรวจเพิ่มเติม'):record.status==='skipped'?'ไม่มีรายการตรวจเพิ่มเติม':'รอเลือก'):record.status==='done'?(canRefer&&record.screening_result==='pending'?'รอผลคัดกรอง':canRefer&&record.screening_result==='risk'&&!record.referral_decided?'รอเลือกการส่งต่อ':canRefer&&record.refer_case&&!record.refer_destination.trim()?'รอระบุปลายทางส่งต่อ':'ตรวจแล้ว'):record.status==='skipped'?(record.skip_reason.trim()?'ไม่ได้ตรวจ':'รอเหตุผลที่ไม่ได้ตรวจ'):'รอตรวจ'}{canRefer&&record.screening_result==='normal'?' · ปกติ':canRefer&&record.screening_result==='risk'?' · มีความเสี่ยง':''}{record.refer_case?' · ส่งต่อเคส':''}</span>{record.status==='done'&&record.lab&&<span className={cn('font-medium', LAB_STATUS_TONE[record.lab_progress])}>· สิ่งส่งตรวจ {labStatusLabel(labStatusOptions, record.lab_progress)}</span>}{record.status==='done'&&record.lab&&record.lab_progress==='received'&&<span className={cn('font-medium', LAB_RESULT_TONE[record.lab_result])}>· ผลตรวจ {labResultLabel(labResultOptions, record.lab_result)}</span>}</div></div>
        <div className="flex shrink-0 flex-wrap gap-1">
          {canAdditional ? [false,true].map(value=><Button key={String(value)} size="sm" variant="outline" type="button" aria-pressed={value?record.status==='done':record.status==='skipped'} className={cn((value?record.status==='done':record.status==='skipped')?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>{patch(exam.key,{status:value?'done':'skipped',note:value?record.note:''});setOpenAdditional(value)}}>{value?'มี':'ไม่มี'}</Button>) :
          <><Button size="sm" variant="outline" type="button" aria-pressed={record.status==='done'} className={cn(record.status==='done'?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>{patch(exam.key,{status:'done',lab:canLab,skip_reason:record.status==='skipped'?'':record.skip_reason});setSkippedOpen(exam.key,false);if(canLab)setLabOpen(exam.key,true)}}>ตรวจแล้ว</Button><Button size="sm" variant="outline" type="button" aria-pressed={record.status==='skipped'} className={cn(record.status==='skipped'?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>{patch(exam.key,{status:'skipped',skip_reason:record.status==='skipped'?record.skip_reason:'',...(canLab?{lab:false,send_to_referral:false,referral_unit:'',referral_unit_code:'',referral_unit_name:'',lab_progress:'pending' as const,lab_result:'pending' as const,lab_reference:'',sent_date:'',received_date:''}:{}),...(canRefer?{screening_result:'pending' as const,refer_case:false,referral_decided:false,refer_destination:'',refer_destination_code:'',refer_destination_name:''}:{})});setSkippedOpen(exam.key,true);setLabOpen(exam.key,false)}}>ไม่ได้ตรวจ</Button></>}
        </div>
      </div>
      {canAdditional && record.status==='done' && <div className="mt-3 space-y-2"><button type="button" aria-expanded={openAdditional} onClick={()=>setOpenAdditional(!openAdditional)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring">ระบุรายการตรวจเพิ่มเติม <ChevronDown aria-hidden="true" className={cn('size-4 transition-transform',openAdditional&&'rotate-180')}/></button>{openAdditional && <Textarea aria-label="ระบุรายการตรวจเพิ่มเติม" placeholder="ระบุรายการตรวจเพิ่มเติม" value={record.note} onChange={event=>patch(exam.key,{note:event.target.value})}/>}</div>}
      {!canAdditional && record.status==='skipped' && <div className="mt-3 space-y-2"><button type="button" aria-expanded={openSkipped.has(exam.key)} onClick={()=>setSkippedOpen(exam.key,!openSkipped.has(exam.key))} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring">เหตุผลที่ไม่ได้ตรวจ <ChevronDown aria-hidden="true" className={cn('size-4 transition-transform',openSkipped.has(exam.key)&&'rotate-180')}/></button>{openSkipped.has(exam.key) && <Textarea aria-label={`เหตุผลที่ไม่ได้ตรวจ ${exam.label}`} placeholder="ระบุเหตุผลที่ไม่ได้ตรวจ เช่น ผู้รับบริการไม่พร้อม" value={record.skip_reason} onChange={event=>patch(exam.key,{skip_reason:event.target.value})}/>}</div>}
      {(canLab || canRefer) && record.status==='done' && <div className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
        {canLab && <button type="button" aria-expanded={openLabs.has(exam.key)} onClick={()=>setLabOpen(exam.key,!openLabs.has(exam.key))} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring">รายละเอียดสิ่งส่งตรวจ <ChevronDown aria-hidden="true" className={cn('size-4 transition-transform',openLabs.has(exam.key)&&'rotate-180')}/></button>}
        {canRefer && <div className="w-full space-y-2">
          {record.status==='done' && <><div className="flex flex-wrap items-center gap-2"><span className="w-full text-muted-foreground sm:mr-auto sm:w-auto">ผลคัดกรองเบื้องต้น</span>{([['normal','ปกติ'],['risk','มีความเสี่ยง']] as const).map(([value,label])=><Button key={value} size="sm" variant="outline" type="button" aria-pressed={record.screening_result===value} className={cn(record.screening_result===value?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>{patch(exam.key,{screening_result:value,...(value==='normal'?{refer_case:false,referral_decided:false,refer_destination:'',refer_destination_code:'',refer_destination_name:''}:{})});setReferralOpen(exam.key,value==='risk')}}>{label}</Button>)}</div>
          {record.screening_result==='risk' && <><button type="button" aria-expanded={openReferrals.has(exam.key)} aria-controls={`referral-details-${exam.key}`} onClick={()=>setReferralOpen(exam.key,!openReferrals.has(exam.key))} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring">รายละเอียดการส่งต่อ <ChevronDown aria-hidden="true" className={cn('size-4 transition-transform',openReferrals.has(exam.key)&&'rotate-180')}/></button>{openReferrals.has(exam.key) && <div id={`referral-details-${exam.key}`} className="space-y-3 rounded-md border border-border bg-muted/30 p-3"><p className="font-medium text-foreground">การส่งตรวจ CXR และส่งต่อ</p><div className="space-y-1"><p className="field-label">ส่งโรงพยาบาลแม่ข่ายหรือไม่</p><div className="flex flex-wrap gap-2">{[false,true].map(value=><Button key={String(value)} size="sm" variant="outline" type="button" aria-pressed={record.referral_decided&&record.refer_case===value} className={cn(record.referral_decided&&record.refer_case===value?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>{const destination=value?(record.refer_destination || defaultReferralUnit):'';const parts=splitReferralUnit(destination);patch(exam.key,{referral_decided:true,refer_case:value,refer_destination:destination,refer_destination_code:parts.code,refer_destination_name:parts.name})}}>{value?'ส่งแม่ข่าย':'ไม่ส่ง'}</Button>)}</div></div>{record.referral_decided&&record.refer_case && <label className="field-label">หน่วยแม่ข่าย<NativeSelect className="mt-1 w-full" value={record.refer_destination} onChange={event=>{const unit=referralUnits.find(item=>item.name===event.target.value);const parts=splitReferralUnit(unit?.name??event.target.value);patch(exam.key,{refer_destination:event.target.value,refer_destination_code:unit?.code??parts.code,refer_destination_name:parts.name})}}><NativeSelectOption value="">เลือกหน่วยแม่ข่าย</NativeSelectOption>{record.refer_destination && !referralUnits.some(unit => unit.name === record.refer_destination) && <NativeSelectOption value={record.refer_destination}>{record.refer_destination}</NativeSelectOption>}{referralUnits.map(unit=><NativeSelectOption key={unit.id} value={unit.name}>{unit.name}</NativeSelectOption>)}</NativeSelect></label>}</div>}</>}
          </>}
        </div>}
      </div>}
      {canLab && record.status==='done' && record.lab && openLabs.has(exam.key) && <div id={`lab-details-${exam.key}`} className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-3 rounded-md border border-border bg-muted/30 p-3"><p className="text-sm font-medium">การเจาะ/เก็บสิ่งส่งตรวจและผลตรวจ</p>
            <div className="space-y-1"><p className="field-label">ส่งสิ่งส่งตรวจไปโรงพยาบาลแม่ข่ายหรือไม่</p><div className="flex flex-wrap gap-2">{[false,true].map(value=><Button key={String(value)} size="sm" variant="outline" type="button" aria-pressed={record.send_to_referral===value} className={cn(record.send_to_referral===value?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>patch(exam.key,{send_to_referral:value,referral_unit:value?record.referral_unit:'',referral_unit_code:value?record.referral_unit_code:'',referral_unit_name:value?record.referral_unit_name:''})}>{value?'ส่งแม่ข่าย':'ไม่ส่ง'}</Button>)}</div></div>
            <div className="grid gap-3 sm:grid-cols-2">
              {record.send_to_referral && <label className="field-label">หน่วยแม่ข่าย<NativeSelect className="mt-1" value={record.referral_unit} onChange={event=>{const unit=referralUnits.find(item=>item.name===event.target.value);const parts=unit?splitReferralUnit(unit.name):{code:'',name:''};patch(exam.key,{referral_unit:event.target.value,referral_unit_code:unit?.code??parts.code,referral_unit_name:parts.name})}}><NativeSelectOption value="">เลือกหน่วยแม่ข่าย</NativeSelectOption>{record.referral_unit&&!referralUnits.some(unit=>unit.name===record.referral_unit)&&<NativeSelectOption value={record.referral_unit}>{record.referral_unit}</NativeSelectOption>}{referralUnits.map(unit=><NativeSelectOption key={unit.id} value={unit.name}>{unit.name}</NativeSelectOption>)}</NativeSelect></label>}
              <div className="space-y-1 sm:col-span-2"><p className="field-label">สถานะสิ่งส่งตรวจ</p><div className="flex flex-wrap gap-2">{labStatusOptions.map(({code,name})=>{const value=labProgressForCode(code);return value && <Button key={code} size="sm" variant="outline" type="button" aria-pressed={labStatusCode(record.lab_progress)===code} className={cn(labStatusCode(record.lab_progress)===code?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>patch(exam.key,{lab_progress:value})}>{name}</Button>})}</div></div>
              {record.lab_progress==='received' && <div className="space-y-1 sm:col-span-2"><p className="field-label">ผลตรวจ</p><div className="flex flex-wrap gap-2">{labResultOptions.map(({code,name})=>{const value=labResultForCode(code);return value && <Button key={code} size="sm" variant="outline" type="button" aria-pressed={labResultCode(record.lab_result)===code} className={cn(labResultCode(record.lab_result)===code?'border-primary bg-primary text-primary-foreground':'bg-transparent')} onClick={()=>patch(exam.key,{lab_result:value})}>{name}</Button>})}</div></div>}
              <label className="field-label">เลขอ้างอิงสิ่งส่งตรวจ (ถ้ามี)<Input className="mt-1" value={record.lab_reference} onChange={event=>patch(exam.key,{lab_reference:event.target.value})}/></label>
              {record.lab_progress!=='pending' && <label className="field-label">วันที่ส่งสิ่งส่งตรวจ<Input className="mt-1" type="date" value={record.sent_date} onChange={event=>patch(exam.key,{sent_date:event.target.value})}/></label>}
              {record.lab_progress==='received' && <label className="field-label">วันที่ได้รับผลตรวจ<Input className="mt-1" type="date" value={record.received_date} onChange={event=>patch(exam.key,{received_date:event.target.value})}/></label>}
            </div>
          </div>
      </div>}
    </section>})}</div>
    {metrics.pendingLabs>0 && <p className="text-sm text-muted-foreground">ยังมีสิ่งส่งตรวจที่รอผล สามารถบันทึกแบบร่างและกลับมากรอกภายหลังได้</p>}
  </div>;
}
