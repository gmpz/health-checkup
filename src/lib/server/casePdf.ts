import 'server-only';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { GENDER } from '../checkupLabels';
import { labResultLabel } from '../labResult';
import { labStatusLabel } from '../labStatus';
import { packageNameForCase } from '../demoPackages';
import { normalizeCaseForm } from '../normalizeCaseForm';
import { referralUnitLabel } from '../referralUnitValue';
import { ageGroupFor, caseProgress, definitionsForAge } from '../screening';
import { SYMPTOM_ITEMS } from '../symptomItems';
import type { PdfReceipt } from '../backend';
import type { CheckupCase, CheckupPackage, LabResultOption, LabStatusOption } from '../checkupTypes';

const run = promisify(execFile);
const BEHAVIORS = [
  ['smoking','บุหรี่/บุหรี่ไฟฟ้า'],['alcohol','แอลกอฮอล์'],['exercise','ออกกำลังกายเพียงพอตามวัย'],
  ['depressed','2Q: หดหู่ เศร้า สิ้นหวัง'],['anhedonia','2Q: เบื่อ ไม่สนใจทำอะไร'],
] as const;

function escape(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}
function show(value: unknown) { return escape(String(value ?? '').trim() || '—'); }
function field(label: string, value: unknown) { return `<div class="field"><dt>${escape(label)}</dt><dd>${show(value)}</dd></div>`; }
function section(number: number, title: string, body: string) { return `<section><h2>${number}. ${escape(title)}</h2>${body}</section>`; }
function row(label: string, answer: unknown, details = '') {
  return `<div class="history-row"><div class="row"><span>${escape(label)}</span><strong>${show(answer)}</strong></div>${details ? `<div class="details">${details}</div>` : ''}</div>`;
}
function date(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(parsed);
}
function reportHtml(item: CheckupCase, packages: CheckupPackage[], statuses: LabStatusOption[], results: LabResultOption[], receipt: PdfReceipt) {
  const definitions = definitionsForAge(packages, item.age, item.gender);
  const clean = normalizeCaseForm(item, definitions);
  const progress = caseProgress(clean, packages);
  const ageGroup = ageGroupFor(item.age);
  const records = clean.exam_records ?? [];
  const general = `<dl class="grid">${[
    field('ที่มาของเคส', item.case_source === 'mor_prom' ? 'หมอพร้อม' : item.case_source === 'walk_in' ? 'Walk-in' : '—'),
    field('เลขลงทะเบียน / visit_id / HN', item.patient_ref), field('ชื่อ–สกุล', item.patient_name),
    field('อายุ / เพศ', `${item.age} ปี · ${item.gender ? GENDER[item.gender] : '—'}`),
    field('วัน/เดือน/ปีเกิด', item.birth_date), field('โทรศัพท์', item.phone),
    field('กลุ่มวัย / แพ็กเกจ', `${ageGroup?.label ?? '—'} · ${packageNameForCase(item, packages)}`),
    field('ผู้ให้ข้อมูล', item.informant), field('ตั้งครรภ์/ให้นมบุตร', item.pregnant_or_breastfeeding ? 'ใช่' : 'ไม่ใช่'),
    field('วันและเวลารับบริการ', date(item.service_datetime)),
  ].join('')}</dl>`;
  const symptoms = SYMPTOM_ITEMS.map(({ key, label }) => row(label, item.symptoms?.[key] ?? item.symptoms?.[label])).join('');
  const history = [
    row('โรคประจำตัว', clean.history?.disease_status, clean.history?.disease_status === 'มี'
      ? `<p>รายการโรค: ${show(clean.history.diseases?.replaceAll('|', ', '))}</p>${clean.history.disease_other ? `<p>อื่นๆ: ${show(clean.history.disease_other)}</p>` : ''}` : ''),
    row('ยาที่ใช้ประจำ', clean.history?.medication_status, clean.history?.medication_status === 'มี' ? `<p>รายการยา: ${show(clean.history.medications)}</p>` : ''),
    row('แพ้ยา/อาหาร', clean.history?.allergy_status, clean.history?.allergy_status === 'มี' ? `<p>สิ่งที่แพ้: ${show(clean.history.allergies)}</p>` : ''),
    row('ผ่าตัด/นอน รพ. ใน 1 ปี', clean.history?.surgery),
    row('ญาติสายตรงเป็น', clean.history?.family?.replaceAll('|', ', ')),
    row('วัคซีนตามเกณฑ์อายุ', clean.history?.vaccination),
  ].join('');
  const behaviors = Number(item.age) < 13 ? '<p>ไม่ใช้สำหรับอายุต่ำกว่า 13 ปี</p>'
    : `<dl class="grid">${BEHAVIORS.map(([key, label]) => field(label, clean.behaviors?.[key])).join('')}</dl>`;
  const exams = definitions.map((exam, index) => {
    const record = records[index];
    const lab = 'lab' in exam;
    const cxr = 'referral' in exam;
    const additional = 'additional' in exam;
    const status = record.status === 'done' ? additional ? 'มี' : 'ตรวจแล้ว' : record.status === 'skipped' ? additional ? 'ไม่มี' : 'ไม่ได้ตรวจ' : 'ยังไม่ระบุ';
    const labDetails = lab && record.status === 'done' ? `<dl class="grid details-grid">${[
      field('ส่งสิ่งส่งตรวจไปโรงพยาบาลแม่ข่าย', record.send_to_referral ? 'ส่ง' : 'ไม่ส่ง'),
      record.send_to_referral ? field('หน่วยแม่ข่าย', referralUnitLabel(record.referral_unit_code, record.referral_unit_name) || record.referral_unit) : '',
      field('สถานะสิ่งส่งตรวจ', labStatusLabel(statuses, record.lab_progress)),
      field('ผลตรวจ', labResultLabel(results, record.lab_result)),
      field('เลขอ้างอิงสิ่งส่งตรวจ', record.lab_reference),
      field('วันที่ส่งสิ่งส่งตรวจ', record.sent_date), field('วันที่ได้รับผลตรวจ', record.received_date),
    ].join('')}</dl>` : '';
    const cxrDetails = cxr && record.status === 'done' ? `<dl class="grid details-grid">${[
      field('ผลคัดกรองเบื้องต้น', record.screening_result === 'normal' ? 'ปกติ' : record.screening_result === 'risk' ? 'มีความเสี่ยง' : 'ยังไม่ระบุ'),
      record.screening_result === 'risk' ? field('ส่งโรงพยาบาลแม่ข่าย', record.referral_decided ? record.refer_case ? 'ส่ง' : 'ไม่ส่ง' : 'ยังไม่ระบุ') : '',
      record.screening_result === 'risk' && record.refer_case ? field('หน่วยแม่ข่าย', referralUnitLabel(record.refer_destination_code, record.refer_destination_name) || record.refer_destination) : '',
    ].join('')}</dl>` : '';
    return `<div class="exam"><div class="row"><strong>${index + 1}. ${escape(exam.label)}${lab ? ' · เจาะ/เก็บสิ่งส่งตรวจ' : ''}</strong><strong>${status}</strong></div>${
      record.status === 'skipped' && !additional ? `<p>เหตุผลที่ไม่ได้ตรวจ: ${show(record.skip_reason)}</p>` : ''}${
      additional && record.status === 'done' ? `<p>รายการตรวจเพิ่มเติม: ${show(record.note)}</p>` : ''}${labDetails}${cxrDetails}</div>`;
  }).join('');
  const documentEnd = `<div class="document-end">
    <section class="document-parties"><div class="grid">
      <div class="party"><h3>ผู้ออกเอกสาร</h3><p>ชื่อ–สกุล ${show(receipt.actorName)}</p><p>ลายมือชื่อ ..............................................................</p><p>วันและเวลา ${date(receipt.generatedAt)}</p></div>
      <div class="party"><h3>ผู้รับเอกสาร</h3><p>ชื่อ–สกุล ................................................................</p><p>ลายมือชื่อ ..............................................................</p><p>วันที่รับเอกสาร .......................................................</p></div>
    </div></section>
    <section class="remarks"><h2>หมายเหตุ :</h2><ol>
      <li><strong>การติดตามประวัติสุขภาพ:</strong> ท่านสามารถติดตามการตรวจสุขภาพที่มีการบันทึกเข้าสู่ระบบได้ผ่านแอปพลิเคชันหมอพร้อม</li>
      <li><strong>การใช้เอกสารเพื่อเข้ารับบริการ:</strong> ท่านสามารถใช้เอกสารฉบับนี้เป็นใบนําทางในการติดต่อขอรับบริการ ปรึกษาด้านสุขภาพ หรือเข้ารับการตรวจเพิ่มเติม<br>ณ หน่วยบริการที่ระบุไว้ข้างต้น หรือหน่วยบริการสาธารณสุขใกล้บ้าน</li>
      <li><strong>ข้อควรทราบเกี่ยวกับผลการตรวจ:</strong> เอกสารฉบับนี้เป็นการรายงานผลการตรวจคัดกรองสุขภาพเบื้องต้น ไม่ถือเป็นการสิ้นสุดการวินิจฉัยโรค<br>หากพบผลการตรวจที่ควรติดตามเพิ่มเติม ควรปรึกษาแพทย์หรือบุคลากรทางการแพทย์เพื่อรับการตรวจประเมินและคําแนะนําเพิ่มเติม</li>
    </ol></section></div>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>${escape(item.case_number)}</title><style>
    @page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;color:#173b36;background:#fff;font-family:Arial,Tahoma,sans-serif;font-size:11px;line-height:1.45}
    h1{font-size:22px;margin:3px 0 0}h2{font-size:15px;margin:0 0 10px;break-after:avoid-page;page-break-after:avoid}p{margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere}
    .header{border-bottom:2px solid #176b5b;padding-bottom:12px;margin-bottom:16px}.eyebrow{font-size:10px;font-weight:700;letter-spacing:.12em;color:#607b74}
    section{border-top:1px solid #cbdad6;padding-top:12px;margin-top:16px}section:first-of-type{border-top:0}
    .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 18px}.field{min-width:0;break-inside:avoid}.field dt{color:#607b74;font-size:10px}.field dd{margin:2px 0 0;font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}
    .history-row{padding:7px 0;border-bottom:1px solid #e1e9e6;break-inside:avoid}.row{display:flex;justify-content:space-between;gap:15px}.row strong:last-child{flex-shrink:0}
    .details{border-left:2px solid #cbdad6;padding-left:10px;margin-top:5px;color:#526a64}.exam{border:1px solid #cbdad6;box-shadow:inset -1px 0 #cbdad6;padding:9px;margin-bottom:9px;break-inside:avoid}
    .details-grid{border-top:1px solid #cbdad6;margin-top:8px;padding-top:7px}
    .document-end{break-inside:avoid}.party{min-width:0;border:1px solid #cbdad6;box-shadow:inset -1px 0 #cbdad6;padding:10px;break-inside:avoid}.party h3{font-size:12px;margin:0 0 8px}.party p{margin:10px 0}
    .remarks h2{font-size:11px}.remarks ol{margin:0;padding-left:22px}.remarks li{padding-left:3px;margin:0 0 8px;break-inside:avoid}.remarks li:last-child{margin-bottom:0}
  </style></head><body><div class="header"><div class="eyebrow">HEALTH CHECKUP · CASE REPORT</div><h1>รายงานบันทึกการตรวจสุขภาพ</h1>
    <p>${escape(item.service_unit)} (${escape(item.service_unit_code)})</p>
    <p>เลขเคส ${escape(item.case_number)}</p>
    <p>เลขอ้างอิงเอกสาร ${escape(receipt.reference)}</p>
    <p>รายการตรวจ ${progress.completed}/${progress.total} (${progress.percent}%) · รอผลสิ่งส่งตรวจ ${progress.pendingLabs} · ${progress.ready ? 'เคสสมบูรณ์' : 'ข้อมูลยังไม่ครบ'}</p></div>
    ${section(1, 'ข้อมูลทั่วไป', general)}${section(2, 'อาการและการสัมผัสโรค (วันนี้และ 14 วันที่ผ่านมา)', symptoms)}${section(3, 'ประวัติสุขภาพ', history)}
    ${section(4, 'พฤติกรรมเสี่ยงและสุขภาพจิต', behaviors)}${section(5, 'รายการตรวจตามช่วงอายุ', `<p>รายการตรวจ ${progress.completed}/${progress.total} · สถานะเจาะ/เก็บสิ่งส่งตรวจ ${progress.labChecklistCompleted}/${progress.labEligible} · ผลตรวจจากสิ่งส่งตรวจ ${progress.labReceived}/${progress.labTotal}</p>${exams}`)}${documentEnd}
    </body></html>`;
}

function chromePath() {
  return process.env.PDF_CHROME_PATH || (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : '/usr/bin/google-chrome');
}

export async function createCasePdf(item: CheckupCase, packages: CheckupPackage[], statuses: LabStatusOption[], results: LabResultOption[], receipt: PdfReceipt) {
  const directory = await mkdtemp(join(tmpdir(), 'health-case-pdf-'));
  try {
    const source = join(directory, 'report.html');
    const output = join(directory, 'report.pdf');
    await writeFile(source, reportHtml(item, packages, statuses, results, receipt), { mode: 0o600 });
    await run(chromePath(), [
      '--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking',
      '--no-first-run', '--no-default-browser-check', '--no-pdf-header-footer',
      `--user-data-dir=${join(directory, 'profile')}`, `--print-to-pdf=${output}`,
      pathToFileURL(source).href,
    ], { timeout: 30000, maxBuffer: 1024 * 1024 });
    const pdf = await readFile(output);
    if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error('ไฟล์ PDF ไม่ถูกต้อง');
    return pdf;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
