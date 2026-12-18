import { randomBytes } from 'node:crypto';
import { createDemoBackend, createDemoData } from '../demoBackend';
import type { Backend, Profile, UserSessionStatus } from '../backend';
import type { CheckupPackage } from '../checkupTypes';
import type { ServiceUnit } from '../serviceUnits';

export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const SESSION_IDLE_MS = 30 * 60 * 1000;
interface Session { backend: Backend; profile: Profile; expiresAt: number; lastSeen: number }

// Server process memory for the prototype. Replace with a shared persistent store for production.
export function createSessionStore(now = Date.now) {
  const data = createDemoData();
  const sessions = new Map<string, Session>();
  const history = new Map<string, { lastLogin: number; lastSeen: number }>();
  function prune() {
    const time = now();
    for (const [token, session] of sessions) {
      if (time >= session.expiresAt || time - session.lastSeen >= SESSION_IDLE_MS) sessions.delete(token);
    }
  }
  function get(token?: string, touch = true) {
    prune();
    const session = token ? sessions.get(token) : undefined;
    if (session && touch) {
      session.lastSeen = now();
      const entry = history.get(session.profile.id);
      if (entry) entry.lastSeen = session.lastSeen;
    }
    return session;
  }
  function status(userId: string): UserSessionStatus {
    prune();
    const count = [...sessions.values()].filter(s => s.profile.id === userId).length;
    const entry = history.get(userId);
    return { logged_in: count > 0, active_sessions: count,
      last_login_at: entry ? new Date(entry.lastLogin).toISOString() : null,
      last_seen_at: entry ? new Date(entry.lastSeen).toISOString() : null };
  }
  return {
    get, status,
    setPackages(packages: CheckupPackage[]) { data.packages = packages; },
    revoke(token?: string) { if (token) sessions.delete(token); },
    async login(unitCode: string, accountId: string, previousToken?: string, selectedUnit?: ServiceUnit) {
      // Revoke the old session even if re-authentication fails.
      if (previousToken) sessions.delete(previousToken);
      const backend = createDemoBackend(data, selectedUnit);
      await backend.signIn(unitCode, accountId);
      const profile = await backend.getProfile();
      if (!profile) throw new Error('ไม่พบข้อมูลบัญชี');
      const timestamp = now();
      const token = randomBytes(32).toString('hex');
      sessions.set(token, { backend, profile, lastSeen: timestamp, expiresAt: timestamp + SESSION_TTL_MS });
      history.set(profile.id, { lastLogin: timestamp, lastSeen: timestamp });
      return token;
    },
    async load(token: string) {
      const session = get(token);
      if (!session) throw new Error('Session หมดอายุ กรุณาเข้าสู่ระบบใหม่');
      const result = await session.backend.load();
      return { ...result, users: result.users.map(user => ({ ...user, ...status(user.id) })) };
    },
  };
}
