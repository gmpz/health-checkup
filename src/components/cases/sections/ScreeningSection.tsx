"use client";
import type { SectionProps } from '@/lib/checkupTypes';
import { AGE_GROUPS, ageGroupFor } from '@/lib/screening';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SYMPTOM_ITEMS } from '@/lib/symptomItems';

const DISEASES = ['เบาหวาน','ความดันสูง','ไขมันสูง','หัวใจ/หลอดเลือด','โรคไต','หอบหืด/ปอดอุดกั้น','มะเร็ง','HIV/ภูมิคุ้มกันต่ำ','อื่นๆ'];
const FAMILY = ['เบาหวาน','ความดันฯ','ไขมัน/หัวใจ','มะเร็งลำไส้','มะเร็งอื่น'];
const CHOICE = 'h-auto min-h-8 whitespace-normal rounded-md px-3 text-xs';
function ChoiceRow({label,value,options,onChange,divider=true}: {label:string;value?:string;options:readonly string[];onChange:(value:string)=>void;divider?:boolean}) {
  return <div className={cn('flex flex-col items-start gap-2 py-3 sm:flex-row sm:items-center sm:justify-between',divider&&'border-b border-border')}><span className="text-sm">{label}</span><div role="group" aria-label={label} className="flex shrink-0 flex-wrap gap-1">{options.map(option=><Button key={option} type="button" variant="outline" aria-pressed={value===option} onClick={()=>onChange(option)} className={cn(CHOICE,value===option?'border-primary bg-primary text-primary-foreground':'bg-transparent')}>{option}</Button>)}</div></div>;
}
export default function ScreeningSection({form,set,part,packageName}:SectionProps & {part:1|2|3|4;packageName?:string}) {
  const group=ageGroupFor(form.age);
  const history=form.history??{};
  const behaviors=form.behaviors??{};
  const setHistory=(key:string,value:string)=>set({history:{...history,[key]:value}});
  const setBehavior=(key:string,value:string)=>set({behaviors:{...behaviors,[key]:value}});
  if(part===1) return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="field-label">ชื่อ–สกุล<Input value={form.patient_name??''} onChange={e=>set({patient_name:e.target.value})}/></label>
      <label className="field-label">วัน/เดือน/ปีเกิด<Input type="date" value={form.birth_date??''} onChange={e=>set({birth_date:e.target.value})}/></label>
      <label className="field-label">โทรศัพท์<Input type="tel" value={form.phone??''} onChange={e=>set({phone:e.target.value})}/></label>
    </div>
    <div><p className="field-label">กลุ่มวัย</p><div className="mt-2 flex flex-wrap gap-1">{AGE_GROUPS.map(x=><span key={x.key} className={cn('rounded-md border px-3 py-1 text-xs',group?.key===x.key?'border-primary bg-primary text-primary-foreground':'border-border text-muted-foreground')}>{x.label}</span>)}</div></div>
    {packageName && <p className="text-sm text-muted-foreground">แพ็กเกจตามอายุ: <span className="font-medium text-foreground">{packageName}</span></p>}
    <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
      <div><p className="field-label">ผู้ให้ข้อมูล</p><div role="group" aria-label="ผู้ให้ข้อมูล" className="mt-2 flex flex-wrap gap-2">{['ตนเอง','ผู้ปกครอง/ญาติ'].map(value=><Button key={value} type="button" variant="outline" aria-pressed={form.informant===value} onClick={()=>set({informant:value})} className={cn('bg-transparent',form.informant===value?'border-primary bg-primary text-primary-foreground':'')}>{value}</Button>)}</div></div>
      <div><p className="field-label">ตั้งครรภ์/ให้นมบุตร</p><label className="mt-2 flex min-h-8 w-fit cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={!!form.pregnant_or_breastfeeding} onChange={e=>set({pregnant_or_breastfeeding:e.target.checked})} className="size-4 accent-primary"/>ใช่</label></div>
    </div>
  </div>;
  if(part===2) return <div><p className="text-xs text-muted-foreground">วันนี้ และ 14 วันที่ผ่านมา</p>{SYMPTOM_ITEMS.map(({key,label})=><ChoiceRow key={key} label={label} value={form.symptoms?.[key] ?? form.symptoms?.[label]} options={['ไม่มี','มี']} onChange={value=>{const symptoms={...form.symptoms};delete symptoms[label];set({symptoms:{...symptoms,[key]:value as 'ไม่มี'|'มี'}});}}/>)}<p className="mt-3 text-sm text-destructive">หากมีข้อใดในส่วนที่ 2 ให้แจ้งพยาบาลทันที ก่อนเข้ารับการตรวจ</p></div>;
  if(part===3) return <div className="divide-y divide-border">
    <div className="pb-3"><ChoiceRow divider={false} label="โรคประจำตัว" value={history.disease_status} options={['ไม่มี','มี']} onChange={value=>setHistory('disease_status',value)}/>
      {history.disease_status==='มี' && <div className="mt-2 flex flex-wrap gap-2">{DISEASES.map(item=><label key={item} className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs"><input type="checkbox" checked={(history.diseases??'').split('|').includes(item)} onChange={e=>{const values=(history.diseases??'').split('|').filter(Boolean);setHistory('diseases',(e.target.checked?[...values,item]:values.filter(x=>x!==item)).join('|'));}}/>{item}</label>)}{(history.diseases??'').split('|').includes('อื่นๆ') && <Textarea className="basis-full" aria-label="โรคประจำตัวอื่นๆ" placeholder="ระบุโรคอื่นๆ" value={history.disease_other??''} onChange={e=>setHistory('disease_other',e.target.value)} />}</div>}
    </div>
    <div className="py-3"><ChoiceRow divider={false} label="ยาที่ใช้ประจำ" value={history.medication_status} options={['ไม่มี','มี']} onChange={value=>setHistory('medication_status',value)}/>{history.medication_status==='มี' && <Textarea className="mt-2" aria-label="ระบุยาที่ใช้ประจำ" placeholder="ระบุยา" value={history.medications??''} onChange={e=>setHistory('medications',e.target.value)}/>}</div>
    <div className="py-3"><ChoiceRow divider={false} label="แพ้ยา/อาหาร" value={history.allergy_status} options={['ไม่มี','มี']} onChange={value=>setHistory('allergy_status',value)}/>{history.allergy_status==='มี' && <Textarea className="mt-2" aria-label="ระบุการแพ้ยาอาหาร" placeholder="ระบุสิ่งที่แพ้" value={history.allergies??''} onChange={e=>setHistory('allergies',e.target.value)}/>}</div>
    <ChoiceRow divider={false} label="ผ่าตัด/นอน รพ. ใน 1 ปี" value={history.surgery} options={['ไม่มี','มี']} onChange={value=>setHistory('surgery',value)}/>
    <div role="group" aria-label="ญาติสายตรงเป็น" className="space-y-2 py-3"><p className="text-sm">ญาติสายตรงเป็น</p><div className="flex flex-wrap gap-2">{FAMILY.map(item=><label key={item} className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs"><input type="checkbox" checked={(history.family??'').split('|').includes(item)} onChange={e=>{const values=(history.family??'').split('|').filter(Boolean);const next=e.target.checked?[...values,item]:values.filter(x=>x!==item);set({history:{...history,family:next.join('|'),family_status:next.length?'มี':'ไม่มี'}});}}/>{item}</label>)}</div></div>
    <ChoiceRow divider={false} label="วัคซีนตามเกณฑ์อายุ" value={history.vaccination} options={['ครบ','ไม่ครบ','ไม่ทราบ']} onChange={value=>setHistory('vaccination',value)}/>
  </div>;
  return <div className="space-y-2">{Number(form.age)<13 ? <p className="text-sm text-muted-foreground">ส่วนนี้ใช้สำหรับอายุ 13 ปีขึ้นไป</p> : <>
    <ChoiceRow label="บุหรี่/บุหรี่ไฟฟ้า" value={behaviors.smoking} options={['ไม่เคย','เลิกแล้ว','ยังใช้']} onChange={value=>setBehavior('smoking',value)}/>
    <ChoiceRow label="แอลกอฮอล์" value={behaviors.alcohol} options={['ไม่ดื่ม','บางครั้ง','ประจำ']} onChange={value=>setBehavior('alcohol',value)}/>
    <ChoiceRow label="ออกกำลังกายเพียงพอตามวัย" value={behaviors.exercise} options={['ใช่','ไม่']} onChange={value=>setBehavior('exercise',value)}/>
    <ChoiceRow label="2Q: หดหู่ เศร้า สิ้นหวัง" value={behaviors.depressed} options={['ใช่','ไม่']} onChange={value=>setBehavior('depressed',value)}/>
    <ChoiceRow label="2Q: เบื่อ ไม่สนใจทำอะไร" value={behaviors.anhedonia} options={['ใช่','ไม่']} onChange={value=>setBehavior('anhedonia',value)}/>
  </>}</div>;
}
