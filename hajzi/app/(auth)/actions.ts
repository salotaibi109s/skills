'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { db, RESERVED_SLUGS } from '@/lib/db';
import { createSession, destroySession } from '@/lib/auth';

type S = { error: string };

export async function signup(_p: S, fd: FormData): Promise<S> {
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const slug = String(fd.get('slug') || '').trim().toLowerCase();
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  const phone = String(fd.get('phone') || '').trim();

  if (!name) return { error: 'اكتبي اسم الصالون.' };
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(slug)) return { error: 'الرابط لازم يكون حروف إنجليزية صغيرة وأرقام وشرطة (٣ إلى ٣٠ حرف).' };
  if (RESERVED_SLUGS.has(slug)) return { error: 'هذا الرابط محجوز. اختاري غيره.' };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'البريد الإلكتروني غير صحيح.' };
  if (password.length < 8) return { error: 'كلمة المرور لازم تكون ٨ أحرف أو أكثر.' };

  const exists = db().prepare('SELECT slug, owner_email FROM salons WHERE slug = ? OR owner_email = ?').get(slug, email) as
    | { slug: string; owner_email: string }
    | undefined;
  if (exists) return { error: exists.slug === slug ? 'هذا الرابط مستخدم. اختاري غيره.' : 'فيه حساب بهذا البريد. سجلي دخول.' };

  const trialDays = Number(process.env.TRIAL_DAYS || 14);
  const info = db()
    .prepare(
      `INSERT INTO salons (slug, name, phone, owner_email, password_hash, status, trial_ends_at)
       VALUES (?, ?, ?, ?, ?, 'trial', date('now', ?))`
    )
    .run(slug, name, phone || null, email, bcrypt.hashSync(password, 10), `+${trialDays} day`);
  await createSession(Number(info.lastInsertRowid));
  redirect('/dashboard/settings?welcome=1');
}

export async function login(_p: S, fd: FormData): Promise<S> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  const row = db().prepare('SELECT id, password_hash FROM salons WHERE owner_email = ?').get(email) as
    | { id: number; password_hash: string }
    | undefined;
  if (!row || !bcrypt.compareSync(password, row.password_hash)) return { error: 'البريد أو كلمة المرور غير صحيحة.' };
  await createSession(row.id);
  redirect('/dashboard');
}

export async function logout() {
  await destroySession();
  redirect('/login');
}
