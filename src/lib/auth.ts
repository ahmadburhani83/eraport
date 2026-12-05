import crypto from 'crypto';
import { cookies } from 'next/headers';

export interface SessionUser {
  id: string;
  userid: string;
  nama: string;
  level: string;
  ptk_id: string | null;
  sekolah_id: string;
  sekolah_nama: string;
  semester_id: string;
  nama_semester: string;
}

const COOKIE_NAME = 'erapor_session';

function getSecret(): string {
  return process.env.SESSION_SECRET || 'dev-erapor-secret-change-in-production-32chars';
}

export function signSession(payload: SessionUser): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE_NAME)?.value);
}

export function verifyUserPassword(inputPassword: string, storedHash: string, salt?: string | null): boolean {
  if (!storedHash) return false;
  const sha512Plain = crypto.createHash('sha512').update(inputPassword).digest('hex');
  if (storedHash === sha512Plain) return true;
  if (salt) {
    const salted1 = crypto.createHash('sha512').update(inputPassword + salt).digest('hex');
    const salted2 = crypto.createHash('sha512').update(salt + inputPassword).digest('hex');
    const salted3 = crypto.createHash('sha512').update(sha512Plain + salt).digest('hex');
    const salted4 = crypto.createHash('sha512').update(salt + sha512Plain).digest('hex');
    if ([salted1, salted2, salted3, salted4].includes(storedHash)) return true;
  }
  return storedHash === inputPassword;
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
