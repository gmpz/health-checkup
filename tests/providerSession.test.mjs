import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import ts from 'typescript';

const moduleUrl = source => 'data:text/javascript;base64,' + Buffer.from(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText).toString('base64');
const providerUrl = moduleUrl(readFileSync('src/lib/server/providerId.ts', 'utf8').replace("import 'server-only';", ''));
const { providerSubjectHash, PROVIDER_ISSUER } = await import(providerUrl);
let state;
const hash = value => createHash('sha256').update(value).digest('hex');
const prisma = {
  app_user: {
    async upsert({ where, create, update }) {
      const key = where.issuer_subject_hash;
      let user = state.users.find(row => row.issuer === key.issuer && row.subject_hash === key.subject_hash);
      if (user) Object.assign(user, update);
      else { user = { id: `user-${state.users.length}`, status: 'active', ...create }; state.users.push(user); }
      return { ...user };
    },
    async findUnique({ where }) { return state.users.find(row => row.id === where.id); },
  },
  app_admin: { async findFirst({ where }) { return state.admins.find(row => Object.entries(where).every(([key, value]) => row[key] === value)); } },
  app_session: {
    async create({ data }) { const row = { id: `session-${state.sessions.length}`, revoked_at: null, ...data }; state.sessions.push(row); return row; },
    async findUnique({ where, include }) {
      const row = state.sessions.find(item => item.token_hash === where.token_hash);
      return row && { ...row, ...(include?.user ? { user: { ...state.users.find(user => user.id === row.user_id) } } : {}) };
    },
    async updateMany({ where, data }) {
      let count = 0;
      for (const row of state.sessions) {
        if (row.revoked_at !== where.revoked_at) continue;
        if (where.id && row.id !== where.id) continue;
        if (where.OR && !where.OR.some(filter => Object.entries(filter).every(([key, value]) => row[key] === value))) continue;
        Object.assign(row, data); count++;
      }
      return { count };
    },
    async update({ where, data }) { Object.assign(state.sessions.find(row => row.id === where.id), data); },
  },
  app_activity: { async create({ data }) { if (state.failActivity) throw new Error('DB unavailable'); state.activities.push(data); return data; } },
  async $transaction(run) {
    const snapshot = structuredClone(state);
    try { return await run(prisma); } catch (error) { state = snapshot; throw error; }
  },
};
globalThis.__providerSessionTestDb = prisma;
let source = readFileSync('src/lib/server/persistentSessionStore.ts', 'utf8')
  .replace("import 'server-only';", '')
  .replace("import { prisma } from './prisma';", 'const prisma = globalThis.__providerSessionTestDb;')
  .replace("import { DEMO_ACCOUNTS } from '../demoAccounts';", 'const DEMO_ACCOUNTS = [];')
  .replace("import { verifyServiceUnit, type ServiceUnit } from '../serviceUnits';", 'const verifyServiceUnit = () => {};')
  .replace("import { SESSION_IDLE_MS, SESSION_TTL_MS } from './sessionStore';", 'const SESSION_IDLE_MS = 1800000; const SESSION_TTL_MS = 86400000;')
  .replace("import { loadCases } from './cases';", 'const loadCases = async () => [];')
  .replace("from './providerId'", `from '${providerUrl}'`);
const { createPersistentSessionStore } = await import(moduleUrl(source));
const profile = { provider_id: 'provider-1', name_th: 'ทดสอบ ระบบ', role: 'admin', organization: [{ hcode: '00001', position: 'Org 1' }, { hcode: '00002', position: 'Org 2' }] };
const unit = { code: '00002', name: 'Master Org 2' };
beforeEach(() => { state = { users: [], admins: [], sessions: [], activities: [] }; });

test('real login persists only the identity hash, binds Org and survives a fresh store', async () => {
  const store = createPersistentSessionStore(() => 1000);
  const token = await store.loginProvider(profile, unit);
  assert.equal(state.users.length, 1);
  assert.equal(state.users[0].subject_hash, providerSubjectHash('provider-1'));
  assert.equal(state.users[0].position, 'Org 2');
  assert.equal(state.users[0].service_unit, 'Master Org 2');
  assert.equal(state.sessions[0].token_hash, hash(token));
  assert.equal(JSON.stringify(state).includes(token), false);
  assert.equal(state.activities[0].action, 'login');
  const session = await createPersistentSessionStore(() => 1000).get(token);
  assert.equal(session.profile.role, 'user');
  assert.equal(session.profile.service_unit_code, '00002');
  assert.equal(session.profile.demo_account_id, undefined);
  assert.equal('backend' in session, false);
});

test('only an active admin with matching issuer and subject grants admin, changes revoke session', async () => {
  const store = createPersistentSessionStore(() => 1000);
  state.admins.push({ issuer: 'demo', subject_hash: providerSubjectHash('provider-1'), status: 'active' });
  let token = await store.loginProvider(profile, unit);
  assert.equal((await store.get(token)).profile.role, 'user');
  state.admins.push({ issuer: PROVIDER_ISSUER, subject_hash: providerSubjectHash('provider-1'), status: 'active' });
  assert.equal(await store.get(token), null);
  token = await store.loginProvider(profile, unit);
  assert.equal((await store.get(token)).profile.role, 'admin');
  state.admins[1].status = 'inactive';
  assert.equal(await store.get(token), null);
});

test('wrong Org creates nothing; inactive accounts and failed audit writes roll back', async () => {
  const store = createPersistentSessionStore(() => 1000);
  await assert.rejects(store.loginProvider(profile, { code: '00003', name: 'Wrong' }));
  assert.equal(state.users.length, 0);
  await store.loginProvider(profile, unit);
  state.users[0].status = 'inactive';
  const before = structuredClone(state);
  await assert.rejects(store.loginProvider(profile, { code: '00001', name: 'Org 1' }));
  assert.deepEqual(state, before);
  state.users[0].status = 'active';
  state.failActivity = true;
  const beforeFailure = structuredClone(state);
  await assert.rejects(store.loginProvider(profile, unit));
  assert.deepEqual(state, beforeFailure);
});

test('switching Org revokes old sessions and uses the newly selected position', async () => {
  const store = createPersistentSessionStore(() => 1000);
  const oldToken = await store.loginProvider(profile, unit);
  const newToken = await store.loginProvider(profile, { code: '00001', name: 'Master Org 1' }, oldToken);
  assert.equal(state.users.length, 1);
  assert.equal(await store.get(oldToken), null);
  assert.equal((await store.get(newToken)).profile.position, 'Org 1');
  assert.equal((await store.get(newToken)).profile.service_unit_code, '00001');
  await store.revoke(newToken);
  assert.equal(await store.get(newToken), null);
});

test('expired sessions and disabled users cannot resume', async () => {
  let now = 1000;
  const store = createPersistentSessionStore(() => now);
  let token = await store.loginProvider(profile, unit);
  now += 86400001;
  assert.equal(await store.get(token), null);
  token = await store.loginProvider(profile, unit);
  state.users[0].status = 'inactive';
  assert.equal(await store.get(token), null);
});
