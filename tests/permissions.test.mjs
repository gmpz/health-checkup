import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const resolve = createRequire(import.meta.url).resolve;
const output = mkdtempSync(path.join(tmpdir(), 'health-permissions-'));
execFileSync(process.execPath, [resolve('typescript/bin/tsc'), 'src/lib/demoBackend.ts', 'src/lib/authenticate.ts', 'src/lib/server/sessionStore.ts', '--outDir', output, '--module', 'commonjs', '--target', 'es2022', '--skipLibCheck']);
const { default: { createDemoBackend } } = await import(pathToFileURL(path.join(output, 'demoBackend.js')).href);
const { default: { normalizeCaseForm } } = await import(pathToFileURL(path.join(output, 'normalizeCaseForm.js')).href);
const { default: { emptyExam, definitionsForAge, syncExams, examMetrics } } = await import(pathToFileURL(path.join(output, 'screening.js')).href);
after(() => rmSync(output, { recursive: true, force: true }));
const form = { patient_ref:'TEST',case_source:'walk_in',age:'30',gender:'other',service_datetime:'2026-12-15T09:00',package_id:'demo-package',package_name:'',lab_sent:false,lab_status:'in_transit',lab_referral_unit:'',result_summary:'normal',abnormal_findings:[],abnormal_other:'',claim_status:'pending' };

test('master service_lab_code controls exam behavior', () => {
 const packages=[{id:'5',name:'อายุ 35–44 ปี',min_age:35,max_age:44,items:[],abnormalities:[],exams:[
  {key:'33',label:'ซักประวัติ',labType:'1',serviceLab:'ทำที่ รพ.สต. ได้'},
  {key:'39',label:'FPG',labType:'2',serviceLab:'เจาะ/เก็บสิ่งส่งตรวจส่ง รพ.'},
  {key:'42',label:'คัดกรองวัณโรค (CXR กลุ่มเสี่ยงสูง)',labType:'3',serviceLab:'ส่งต่อ/ตรวจเฉพาะข้อบ่งชี้'},
  {key:'44',label:'ตรวจเพิ่มเติม',labType:'4',serviceLab:'ตามความเสี่ยง/ตามดุลยพินิจ'},
 ]}];
 const definitions=definitionsForAge(packages,40,'male');
 assert.equal(definitions.length,4);
 assert.equal('lab' in definitions[0],false);
 assert.equal('lab' in definitions[1],true);
 assert.equal('referral' in definitions[2],true);
 assert.equal('additional' in definitions[3],true);
 assert.equal(definitions[0].serviceLab,'ทำที่ รพ.สต. ได้');
 const records=syncExams([ {...emptyExam('39'),status:'done',lab:true}, {...emptyExam('44'),status:'done'} ],40,'male',definitions);
 assert.equal(records[1].lab,true);
 assert.equal(records[3].lab,false);
 assert.equal(examMetrics(records,definitions).labEligible,1);
 assert.equal(examMetrics(records,definitions).done,1);
});

test('hidden follow-up answers are cleared when the controlling answer changes', () => {
 const cleaned = normalizeCaseForm({...form, age:'11', history:{disease_status:'ไม่มี',diseases:'เบาหวาน|อื่นๆ',disease_other:'เก่า',medication_status:'ไม่มี',medications:'ยาเก่า',allergy_status:'ไม่มี',allergies:'แพ้เก่า',family:'เบาหวาน'}, behaviors:{smoking:'ยังใช้'}});
 assert.equal(cleaned.history.diseases,'');
 assert.equal(cleaned.history.disease_other,'');
 assert.equal(cleaned.history.medications,'');
 assert.equal(cleaned.history.allergies,'');
 assert.equal(cleaned.history.family,'เบาหวาน');
 assert.deepEqual(cleaned.behaviors,{});
 const otherOff = normalizeCaseForm({...form,history:{disease_status:'มี',diseases:'เบาหวาน',disease_other:'เก่า'}});
 assert.equal(otherOff.history.diseases,'เบาหวาน');
 assert.equal(otherOff.history.disease_other,'');
});

test('Lab and CXR follow-up fields are cleared when their status no longer applies', () => {
 const cleaned = normalizeCaseForm({...form,age:'50',gender:'male',exam_records:[
  {...emptyExam('hpv_dna'),status:'done',lab:true,send_to_referral:false,referral_unit:'หน่วยเก่า',lab_progress:'waiting',lab_result:'abnormal',received_date:'2026-12-12'},
  {...emptyExam('cxr'),status:'done',screening_result:'normal',referral_decided:true,refer_case:true,refer_destination:'หน่วยเก่า'},
 ]});
 const lab=cleaned.exam_records.find(x=>x.key==='hpv_dna');
 assert.equal(lab.referral_unit,''); assert.equal(lab.lab_result,'pending'); assert.equal(lab.received_date,'');
 const cxr=cleaned.exam_records.find(x=>x.key==='cxr');
 assert.equal(cxr.refer_case,false); assert.equal(cxr.refer_destination,'');
});

test('OAuth identity determines role and unit, including admin; failures leave no session', async () => {
 const b = createDemoBackend();
 await assert.rejects(b.load());
 for (const [unit, identity] of [['01073','demo-user'],['01072','demo-admin'],['','demo-user'],['1','demo-user'],['01072','unknown']]) {
  await assert.rejects(b.signIn(unit, identity)); assert.equal(await b.getProfile(), null);
 }
 await b.signIn('01072'); assert.equal((await b.getProfile()).role,'user');
 await assert.rejects(b.updateProfile({full_name:'Hacked',service_unit:'Other',role:'admin',service_unit_code:'01073'}));
 assert.equal((await b.getProfile()).role,'user');
 await b.signOut(); await assert.rejects(b.saveCase(form));
});

test('users share their unit, cannot read or mutate other units; admin can see all', async () => {
 const b = createDemoBackend(); await b.signIn('01072');
 await b.saveCase({...form, service_unit_code:'01073', service_unit:'Spoofed', id:'forged'});
 let d = await b.load(); const northId = d.cases[0].id;
 assert.match(d.cases[0].case_number,/^HC-01072-\d{8}-0001$/);
 assert.equal(d.cases[0].service_unit_code,'01072'); assert.notEqual(northId,'forged');
 await b.signIn('01073','demo-south'); d = await b.load();
 assert.equal(d.cases.length,0); assert.equal(d.activities.length,0);
 assert.ok(d.users.every(x => x.service_unit_code === '01073'));
 assert.ok(d.referralUnits.every(x => x.service_unit_code === '01073'));
 await assert.rejects(b.saveCase(form,northId)); await assert.rejects(b.deleteCase(northId));
 await b.saveCase({...form,patient_ref:'SOUTH'}); const southId=(await b.load()).cases[0].id;
 assert.match((await b.load()).cases[0].case_number,/^HC-01073-\d{8}-0001$/);
 await b.saveReferralUnit('South custom');
 await b.signIn('01072','demo-colleague'); d = await b.load();
 assert.equal(d.cases.length,1); assert.equal(d.cases[0].id,northId);
 assert.ok(d.activities.every(x => x.service_unit_code === '01072'));
 assert.ok(!d.referralUnits.some(x=>x.name==='South custom'));
 await b.saveCase({...form,patient_ref:'COLLEAGUE'},northId);
 assert.equal((await b.load()).cases[0].case_number,d.cases[0].case_number);
 assert.equal((await b.load()).activities[0].actor_id,'demo-colleague');
 await b.signIn('00003','demo-admin'); d = await b.load();
 assert.equal(d.cases.length,2); assert.equal(d.users.length,4);
 assert.ok(d.activities.some(x => x.service_unit_code === '01073'));
 await b.saveCase({...form,patient_ref:'ADMIN EDIT'},southId);
 d = await b.load(); assert.equal(d.cases.find(x=>x.id===southId).service_unit_code,'01073');
 assert.equal(d.activities[0].actor_id,'demo-admin'); assert.equal(d.activities[0].service_unit_code,'01073');
 await b.deleteCase(southId); assert.equal((await b.load()).activities[0].entity_name,'ADMIN EDIT');
 await b.signIn('01073','demo-south'); d = await b.load();
 assert.equal(d.cases.length,0); assert.equal(d.activities[0].action,'delete');
 assert.ok(d.activities.every(x=>x.service_unit_code==='01073'));
});

test('demo master selects seven packages from age', async () => {
 const b=createDemoBackend(); await b.signIn('01072'); const d=await b.load();
 assert.equal(d.packages.length,7);
 assert.deepEqual(d.packages.map(x=>[x.name,x.min_age,x.max_age]),[
  ['อายุ 0–5 ปี',0,5],['อายุ 6–12 ปี',6,12],['อายุ 13–24 ปี',13,24],
  ['อายุ 25–34 ปี',25,34],['อายุ 35–44 ปี',35,44],['อายุ 45–59 ปี',45,59],['อายุ 60 ปีขึ้นไป',60,120],
 ]);
 for (const [age, expected] of [[0,'อายุ 0–5 ปี'],[5,'อายุ 0–5 ปี'],[6,'อายุ 6–12 ปี'],[12,'อายุ 6–12 ปี'],[13,'อายุ 13–24 ปี'],[24,'อายุ 13–24 ปี'],[25,'อายุ 25–34 ปี'],[34,'อายุ 25–34 ปี'],[35,'อายุ 35–44 ปี'],[44,'อายุ 35–44 ปี'],[45,'อายุ 45–59 ปี'],[59,'อายุ 45–59 ปี'],[60,'อายุ 60 ปีขึ้นไป'],[120,'อายุ 60 ปีขึ้นไป']]) {
  await b.saveCase({...form,patient_ref:`AGE-${age}`,age:String(age)});
  assert.equal((await b.load()).cases[0].package_name,expected);
 }
});

test('case numbers use the authenticated unit, remain stable on edit, and are not reused', async () => {
 const b=createDemoBackend(); await b.signIn('01072');
 await assert.rejects(b.saveCase({...form,case_source:undefined}),/เลือกที่มาของเคส/);
 await b.saveCase({...form,case_source:'mor_prom',case_number:'HC-99999-99999999-9999',service_unit_code:'01073'});
 const first=(await b.load()).cases[0];
 assert.equal(first.case_source,'mor_prom');
 assert.match(first.case_number,/^HC-01072-\d{8}-0001$/);
 await b.saveCase({...form,patient_ref:'EDIT',case_number:'HC-99999-99999999-9999',service_unit_code:'01073'},first.id);
 assert.equal((await b.load()).cases[0].case_number,first.case_number);
 await b.deleteCase(first.id);
 await b.saveCase(form);
 assert.equal((await b.load()).cases[0].case_number,first.case_number.replace(/0001$/,'0002'));
});

test('packages are shared admin-only master; referrals are scoped, add-only for users', async () => {
 const b=createDemoBackend(); await b.signIn('01072'); let d=await b.load();
 const master=d.referralUnits[0]; assert.equal(master.source,'master');
 const pkg={name:'Shared',min_age:0,max_age:120,items:[],abnormalities:[]};
 await assert.rejects(b.savePackage(pkg)); await assert.rejects(b.savePackage({...d.packages[0],name:'Changed'}));
 await assert.rejects(b.deletePackage('demo-package')); await assert.rejects(b.deleteReferralUnit(master.id));
 assert.equal((await b.load()).activities.length,0);
 await b.saveReferralUnit('Custom'); d=await b.load();
 await assert.rejects(b.deleteReferralUnit(d.referralUnits.find(x=>x.source==='custom').id));
 await assert.rejects(b.saveReferralUnit('Custom'));
 await b.signIn('00003','demo-admin'); await b.savePackage(pkg);
 const shared=(await b.load()).packages.find(x=>x.name==='Shared');
 await b.signIn('01073','demo-south'); d=await b.load(); assert.ok(d.packages.some(x=>x.id===shared.id));
 assert.equal(d.activities.length,0); await b.saveReferralUnit('Custom');
 await b.signIn('00003','demo-admin'); await b.savePackage({...shared,name:'Updated'}); await b.deletePackage(shared.id);
 d=await b.load(); assert.equal(d.activities[0].service_unit_code,'master');
 d.activities.length=0; assert.ok((await b.load()).activities.length>0);
});

const { default: { authenticate } } = await import(pathToFileURL(path.join(output, 'authenticate.js')).href);
test('login handoff keeps the selected admin identity and rejects stale user responses', async () => {
 const backend = createDemoBackend();
 const admin = await authenticate(backend, '00003', true, 'demo-admin');
 assert.equal(admin.id, 'demo-admin'); assert.equal(admin.role, 'admin');
 const user = await authenticate(backend, '01072', true, 'demo-user');
 assert.equal(user.role, 'user');
 const stale = { ...backend, signIn: async code => backend.signIn(code, 'demo-user') };
 await assert.rejects(authenticate(stale, '00003', true, 'demo-admin'));
 assert.equal(await backend.getProfile(), null);
 await assert.rejects(authenticate(backend, '01072', true));
});

test('demo login accepts database user IDs and server-derived roles', async () => {
 const backend = createDemoBackend();
 const connected = { ...backend, getProfile: async () => {
  const profile = await backend.getProfile();
  return profile && { ...profile, id: 'database-user-id', demo_account_id: profile.id, role: 'user' };
 } };
 const profile = await authenticate(connected, '00003', true, 'demo-admin');
 assert.equal(profile.id, 'database-user-id');
 assert.equal(profile.role, 'user');
});

const { default: { createSessionStore, SESSION_IDLE_MS, SESSION_TTL_MS } } = await import(pathToFileURL(path.join(output, 'server/sessionStore.js')).href);
test('server sessions keep independent identities over one shared data store', async () => {
 let time = Date.parse('2026-12-15T09:00:00Z');
 const store = createSessionStore(() => time);
 const north = await store.login('01072', 'demo-user');
 const colleague = await store.login('01072', 'demo-colleague');
 const south = await store.login('01073', 'demo-south');
 const admin = await store.login('00003', 'demo-admin');
 assert.match(north, /^[a-f0-9]{64}$/);
 assert.equal(store.get('forged'), undefined);
 await store.get(north).backend.saveCase(form);
 assert.equal((await store.load(colleague)).cases.length, 1);
 assert.equal((await store.load(south)).cases.length, 0);
 assert.equal((await store.load(admin)).cases.length, 1);
 const users = (await store.load(admin)).users;
 assert.equal(users.find(u=>u.id==='demo-user').logged_in, true);
 assert.equal(users.find(u=>u.id==='demo-user').last_login_at, new Date(time).toISOString());
 assert.equal(store.get(north).profile.role, 'user');
 assert.equal(store.get(admin).profile.role, 'admin');
 time += 1000;
 const second = await store.login('01072','demo-user');
 assert.equal(store.status('demo-user').active_sessions, 2);
 store.revoke(north);
 assert.equal(store.status('demo-user').logged_in,true);
 assert.equal(store.status('demo-user').active_sessions,1);
 const rotated = await store.login('01072','demo-user',second);
 assert.notEqual(rotated,second); assert.equal(store.get(second),undefined);
 store.revoke(rotated); assert.equal(store.status('demo-user').logged_in,false);
 assert.equal(store.status('demo-user').last_login_at,new Date(time).toISOString());
 await assert.rejects(store.load(north));
});

test('session expiry is enforced server-side and last-login history survives logout/expiry', async () => {
 let time = Date.parse('2026-12-15T09:00:00Z');
 const store = createSessionStore(() => time);
 const token = await store.login('01072','demo-user');
 const lastLogin = store.status('demo-user').last_login_at;
 time += SESSION_IDLE_MS;
 assert.equal(store.get(token),undefined);
 assert.equal(store.status('demo-user').logged_in,false);
 assert.equal(store.status('demo-user').last_login_at,lastLogin);
 const active = await store.login('01072','demo-user');
 const start = time;
 while (time - start < SESSION_TTL_MS) { time += SESSION_IDLE_MS / 2; store.get(active); }
 assert.equal(store.get(active),undefined);
 assert.equal(store.status('demo-user').active_sessions,0);
 const old = await store.login('01072','demo-user');
 await assert.rejects(store.login('01073','demo-user',old));
 assert.equal(store.get(old),undefined);
 assert.equal(store.status('demo-user').logged_in,false);
});
