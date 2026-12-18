import type { Backend } from './backend';

export const SESSION_CHANGED_EVENT = 'health-session-changed';
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path, { method, credentials:'same-origin', cache:'no-store',
    headers: body === undefined ? undefined : {'Content-Type':'application/json'},
    body: body === undefined ? undefined : JSON.stringify(body) });
  const value = await response.json();
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
    throw new Error(value.error || 'ไม่สามารถติดต่อระบบได้');
  }
  return value;
}
export function createHttpBackend(): Backend {
  const mutate = (action: string, payload: unknown) => request<void>('/api/checkup','POST',{action,payload});
  return {
    getProfile: () => request('/api/session'),
    signIn: (unitCode,accountId) => request('/api/session','POST',{unitCode,accountId}),
    signOut: () => request('/api/session','DELETE'),
    updateProfile: () => Promise.reject(new Error('ข้อมูลบัญชีอ้างอิงจาก OAuth ไม่สามารถเปลี่ยนเองได้')),
    load: () => request('/api/checkup'),
    saveCase: (form,id) => mutate('saveCase',{form,id}), deleteCase: id => mutate('deleteCase',{id}),
    savePackage: pkg => mutate('savePackage',pkg), deletePackage: id => mutate('deletePackage',{id}),
    saveReferralUnit: name => mutate('saveReferralUnit',{name}), deleteReferralUnit: id => mutate('deleteReferralUnit',{id}),
    addReferralHospital: hoscode => mutate('addReferralHospital',{hoscode}),
    removeReferralHospital: id => mutate('removeReferralHospital',{id}),
  };
}
