import 'server-only';
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';

function key() {
  const raw = process.env.CASE_DATA_KEY;
  if (!raw || !/^[a-f0-9]{64}$/i.test(raw)) throw new Error('CASE_DATA_KEY ต้องเป็นเลขฐานสิบหก 64 ตัวอักษร');
  return Buffer.from(raw, 'hex');
}

export function encryptCaseValue(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return `v1:${iv.toString('base64')}:${cipher.getAuthTag().toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptCaseValue(value: string) {
  const [version, iv, tag, encrypted] = value.split(':');
  if (version !== 'v1' || !iv || !tag || !encrypted) throw new Error('ข้อมูลเข้ารหัสไม่ถูกต้อง');
  const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64')), decipher.final()]).toString('utf8');
}

export function caseSearchHash(value: string) {
  return createHmac('sha256', key()).update(value.trim().toLowerCase()).digest('hex');
}
