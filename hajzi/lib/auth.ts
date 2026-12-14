import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import crypto from 'node:crypto';
import { db, getSalon, type Salon } from './db';

const COOKIE = 'hajzi_session';
const ADMIN_COOKIE = 'hajzi_admin';

export async function createSession(salonId: number) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 30 * 24 * 3600 * 1000);
  db().prepare('INSERT INTO sessions (token, salon_id, expires_at) VALUES (?, ?, ?)').run(token, salonId, expires.toISOString());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', expires, path: '/' });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) db().prepare('DELETE FROM sessions WHERE token = ?').run(token);
  jar.delete(COOKIE);
}

export async function currentSalon(): Promise<Salon | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = db().prepare('SELECT salon_id, expires_at FROM sessions WHERE token = ?').get(token) as
    | { salon_id: number; expires_at: string }
    | undefined;
  if (!row || row.expires_at < new Date().toISOString()) return null;
  return getSalon(row.salon_id) ?? null;
}

export async function requireSalon(): Promise<Salon> {
  const s = await currentSalon();
  if (!s) redirect('/login');
  return s;
}

function adminToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return crypto.createHash('sha256').update('hajzi-admin:' + pw).digest('hex');
}

export async function isAdmin(): Promise<boolean> {
  const t = adminToken();
  if (!t) return false;
  return (await cookies()).get(ADMIN_COOKIE)?.value === t;
}

export async function adminLogin(password: string): Promise<boolean> {
  const t = adminToken();
  if (!t || password !== process.env.ADMIN_PASSWORD) return false;
  (await cookies()).set(ADMIN_COOKIE, t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 24 * 3600 });
  return true;
}

export function bookingCode(): string {
  return crypto.randomBytes(5).toString('base64url');
}
