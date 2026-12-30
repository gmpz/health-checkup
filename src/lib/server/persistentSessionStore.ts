import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { prisma } from './prisma';
import { DEMO_ACCOUNTS } from '../demoAccounts';
import { verifyServiceUnit, type ServiceUnit } from '../serviceUnits';
import type { ActivityRecord, Profile, UserSessionStatus } from '../backend';
import type { CheckupPackage } from '../checkupTypes';
import { SESSION_IDLE_MS, SESSION_TTL_MS } from './sessionStore';
import { loadCases } from './cases';
import { mapProviderIdentity, PROVIDER_ISSUER, ProviderIdentityError } from './providerId';

const ISSUER = 'demo';
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const subjectHash = (accountId: string) => hash(`demo:${accountId}`);
const demoIdentity = (value: string) => DEMO_ACCOUNTS.find(account => subjectHash(account.id) === value);

type StoredSession = Awaited<ReturnType<typeof prisma.app_session.findUnique>>;
export interface ActiveSession { id: string; userId: string; profile: Profile }

export function createPersistentSessionStore(now = Date.now) {
  let packages: CheckupPackage[] = [];

  async function writeActivity(session: ActiveSession, event: Pick<ActivityRecord,'action'|'entity'|'entity_id'|'entity_name'|'service_unit_code'|'service_unit'>) {
    await prisma.app_activity.create({ data: {
      actor_user_id: session.userId, actor_session_id: session.id,
      actor_name: session.profile.full_name, action: event.action, entity: event.entity,
      entity_id: event.entity_id, entity_name: event.entity_name,
      service_unit_code: event.service_unit_code, service_unit: event.service_unit,
      occurred_at: new Date(now()),
    } });
  }

  async function revokeRow(row: NonNullable<StoredSession>, reason: string) {
    const changed = await prisma.app_session.updateMany({ where: { id: row.id, revoked_at: null },
      data: { revoked_at: new Date(now()), revoke_reason: reason } });
    if (changed.count && ['logout','idle','expired'].includes(reason)) {
      const user = await prisma.app_user.findUnique({ where: { id: row.user_id } });
      if (user) await prisma.app_activity.create({ data: {
        actor_user_id: user.id, actor_session_id: row.id, actor_name: user.full_name,
        action: reason === 'logout' ? 'logout' : 'expire', entity: 'session', entity_id: row.id,
        entity_name: reason === 'logout' ? 'ออกจากระบบ' : 'Session หมดอายุ',
        service_unit_code: row.service_unit_code, service_unit: user.service_unit, occurred_at: new Date(now()),
      } });
    }
  }

  async function get(token?: string): Promise<ActiveSession | null> {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const row = await prisma.app_session.findUnique({ where: { token_hash: hash(token) }, include: { user: true } });
    if (!row || row.revoked_at) return null;
    const time = now();
    if (time >= row.expires_at.getTime() || time - row.last_seen_at.getTime() >= SESSION_IDLE_MS) {
      await revokeRow(row, time >= row.expires_at.getTime() ? 'expired' : 'idle');
      return null;
    }
    if (row.user.status !== 'active' || row.service_unit_code !== row.user.service_unit_code) {
      await revokeRow(row, 'identity_changed');
      return null;
    }
    const admin = await prisma.app_admin.findFirst({ where: { issuer: row.user.issuer, subject_hash: row.user.subject_hash, status: 'active' } });
    const role: Profile['role'] = admin ? 'admin' : 'user';
    if (role !== row.role_snapshot) {
      await revokeRow(row, 'role_changed');
      return null;
    }
    const identity = row.user.issuer === ISSUER ? demoIdentity(row.user.subject_hash) : undefined;
    if ((row.user.issuer === ISSUER && (!identity || process.env.ENABLE_DEMO_AUTH !== 'true')) ||
      ![ISSUER, PROVIDER_ISSUER].includes(row.user.issuer)) {
      await revokeRow(row, 'identity_changed');
      return null;
    }
    if (time - row.last_seen_at.getTime() >= 15000) {
      await prisma.app_session.update({ where: { id: row.id }, data: { last_seen_at: new Date(time) } });
    }
    return { id: row.id, userId: row.user.id, profile: {
      id: row.user.id, demo_account_id: identity?.id, email: '', full_name: row.user.full_name,
      position: row.user.position ?? undefined, service_unit_code: row.user.service_unit_code,
      service_unit: row.user.service_unit, role,
    } };
  }

  async function login(unitCode: string, accountId: string, selectedUnit: ServiceUnit) {
    if (process.env.ENABLE_DEMO_AUTH !== 'true') throw new Error('ปิดการเข้าสู่ระบบทดลองแล้ว');
    const identity = DEMO_ACCOUNTS.find(account => account.id === accountId);
    if (!identity) throw new Error('ไม่พบบัญชี OAuth ทดลอง');
    verifyServiceUnit(unitCode, selectedUnit.code);
    verifyServiceUnit(unitCode, identity.service_unit_code);
    await prisma.app_user.createMany({ data: DEMO_ACCOUNTS.map(account => ({
      issuer: ISSUER, subject_hash: subjectHash(account.id), full_name: account.full_name,
      position: account.position ?? null, service_unit_code: account.service_unit_code,
      service_unit: account.service_unit,
    })), skipDuplicates: true });
    const previous = await prisma.app_user.findUnique({ where: { issuer_subject_hash: { issuer: ISSUER, subject_hash: subjectHash(accountId) } } });
    const user = await prisma.app_user.upsert({ where: { issuer_subject_hash: { issuer: ISSUER, subject_hash: subjectHash(accountId) } },
      create: { issuer: ISSUER, subject_hash: subjectHash(accountId), full_name: identity.full_name,
        position: identity.position ?? null, service_unit_code: unitCode, service_unit: selectedUnit.name },
      update: { full_name: identity.full_name, position: identity.position ?? null,
        service_unit_code: unitCode, service_unit: selectedUnit.name } });
    if (previous && previous.service_unit_code !== unitCode) {
      await prisma.app_session.updateMany({ where: { user_id: user.id, revoked_at: null },
        data: { revoked_at: new Date(now()), revoke_reason: 'unit_changed' } });
    }
    if (user.status !== 'active') throw new Error('บัญชีผู้ใช้งานไม่เปิดใช้งาน');
    const admin = await prisma.app_admin.findFirst({ where: { issuer: ISSUER, subject_hash: user.subject_hash, status: 'active' } });
    const role = admin ? 'admin' : 'user';
    const token = randomBytes(32).toString('hex');
    const createdAt = new Date(now());
    await prisma.$transaction(async tx => {
      const row = await tx.app_session.create({ data: {
        user_id: user.id, token_hash: hash(token), service_unit_code: unitCode, role_snapshot: role,
        created_at: createdAt, last_seen_at: createdAt, expires_at: new Date(now() + SESSION_TTL_MS),
      } });
      await tx.app_activity.create({ data: {
        actor_user_id: user.id, actor_session_id: row.id, actor_name: user.full_name,
        action: 'login', entity: 'session', entity_id: row.id, entity_name: 'เข้าสู่ระบบ',
        service_unit_code: unitCode, service_unit: selectedUnit.name, occurred_at: createdAt,
      } });
    });
    return token;
  }

  async function loginProvider(profile: unknown, selectedUnit: ServiceUnit, oldToken?: string) {
    const identity = mapProviderIdentity(profile, selectedUnit.code);
    const token = randomBytes(32).toString('hex');
    const createdAt = new Date(now());
    await prisma.$transaction(async tx => {
      // Upsert locks this identity until commit, serializing simultaneous logins.
      const user = await tx.app_user.upsert({
        where: { issuer_subject_hash: { issuer: identity.issuer, subject_hash: identity.subject_hash } },
        create: { ...identity, service_unit: selectedUnit.name },
        update: { full_name: identity.full_name, position: identity.position,
          service_unit_code: selectedUnit.code, service_unit: selectedUnit.name },
      });
      if (user.status !== 'active') throw new ProviderIdentityError('บัญชีผู้ใช้งานไม่เปิดใช้งาน');
      const admin = await tx.app_admin.findFirst({ where: { issuer: identity.issuer, subject_hash: identity.subject_hash, status: 'active' } });
      // One current login per identity: an old session cannot retain the previous Org.
      await tx.app_session.updateMany({ where: { revoked_at: null, OR: [
        { user_id: user.id }, ...(oldToken ? [{ token_hash: hash(oldToken) }] : []),
      ] }, data: { revoked_at: createdAt, revoke_reason: 'login_replaced' } });
      const row = await tx.app_session.create({ data: {
        user_id: user.id, token_hash: hash(token), service_unit_code: selectedUnit.code,
        role_snapshot: admin ? 'admin' : 'user', created_at: createdAt, last_seen_at: createdAt,
        expires_at: new Date(now() + SESSION_TTL_MS),
      } });
      await tx.app_activity.create({ data: {
        actor_user_id: user.id, actor_session_id: row.id, actor_name: user.full_name,
        action: 'login', entity: 'session', entity_id: row.id, entity_name: 'เข้าสู่ระบบด้วย Provider ID',
        service_unit_code: selectedUnit.code, service_unit: selectedUnit.name, occurred_at: createdAt,
      } });
    });
    return token;
  }

  async function revoke(token?: string) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return;
    const row = await prisma.app_session.findUnique({ where: { token_hash: hash(token) } });
    if (row && !row.revoked_at) await revokeRow(row, 'logout');
  }

  async function load(token: string) {
    const session = await get(token);
    if (!session) throw new Error('Session หมดอายุ กรุณาเข้าสู่ระบบใหม่');
    const scope = session.profile.role === 'admin' ? {} : { service_unit_code: session.profile.service_unit_code };
    const [users, activities, admins, cases] = await Promise.all([
      prisma.app_user.findMany({ where: { ...scope, status: 'active' }, orderBy: { full_name: 'asc' } }),
      prisma.app_activity.findMany({ where: scope, orderBy: { occurred_at: 'desc' } }),
      prisma.app_admin.findMany({ where: { status: 'active' }, select: { issuer: true, subject_hash: true } }),
      loadCases(session),
    ]);
    const userIds = users.map(user => user.id);
    const rows = await prisma.app_session.findMany({ where: { user_id: { in: userIds } },
      select: { user_id: true, service_unit_code: true, role_snapshot: true,
        created_at: true, last_seen_at: true, expires_at: true, revoked_at: true } });
    const current = now();
    const status = (id: string): UserSessionStatus => {
      const own = rows.filter(row => row.user_id === id);
      const user = users.find(item => item.id === id);
      const currentRole = admins.some(admin => admin.issuer === user?.issuer && admin.subject_hash === user?.subject_hash) ? 'admin' : 'user';
      const active = own.filter(row => !row.revoked_at && row.service_unit_code === user?.service_unit_code &&
        row.role_snapshot === currentRole && current < row.expires_at.getTime() && current - row.last_seen_at.getTime() < SESSION_IDLE_MS);
      return { logged_in: active.length > 0, active_sessions: active.length,
        last_login_at: own.length ? new Date(Math.max(...own.map(row => row.created_at.getTime()))).toISOString() : null,
        last_seen_at: own.length ? new Date(Math.max(...own.map(row => row.last_seen_at.getTime()))).toISOString() : null };
    };
    return { cases, packages, referralUnits: [],
      users: users.map(user => ({ id: user.id, email: '', full_name: user.full_name,
        position: user.position ?? undefined, service_unit_code: user.service_unit_code,
        service_unit: user.service_unit, role: admins.some(admin => admin.issuer === user.issuer && admin.subject_hash === user.subject_hash) ? 'admin' as const : 'user' as const,
        ...status(user.id) })),
      activities: activities.map(activity => ({ id: activity.id, occurred_at: activity.occurred_at.toISOString(),
        actor_id: activity.actor_user_id, actor_name: activity.actor_name,
        service_unit_code: activity.service_unit_code, service_unit: activity.service_unit,
        action: activity.action as ActivityRecord['action'], entity: activity.entity as ActivityRecord['entity'],
        entity_id: activity.entity_id, entity_name: activity.entity_name })),
    };
  }

  return { get, login, loginProvider, revoke, load, record: writeActivity,
    setPackages(value: CheckupPackage[]) { packages = value; } };
}
