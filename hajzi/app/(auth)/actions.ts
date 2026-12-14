'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { db, RESERVED_SLUGS } from '@/lib/db';
import { createSession, destroySession } from '@/lib/auth';
import { appUrl, sendMail } from '@/lib/mail';
import { consumeResetToken, createResetToken } from '@/lib/reset';

/** `values` echoes back what was typed, so React's form reset after an action doesn't wipe it. */
type S = { error: string; values?: Record<string, string> };

export async function signup(_p: S, fd: FormData): Promise<S> {
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const slug = String(fd.get('slug') || '').trim().toLowerCase();
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  const phone = String(fd.get('phone') || '').trim();
  const fail = (error: string): S => ({ error, values: { name, slug, email, phone } });

  if (!name) return fail('اكتبي اسم الصالون.');
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(slug)) return fail('الرابط لازم يكون حروف إنجليزية صغيرة وأرقام وشرطة (٣ إلى ٣٠ حرف).');
  if (RESERVED_SLUGS.has(slug)) return fail('هذا الرابط محجوز. اختاري غيره.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail('البريد الإلكتروني غير صحيح.');
  if (password.length < 8) return fail('كلمة المرور لازم تكون ٨ أحرف أو أكثر.');

  const exists = await db.one<{ slug: string; owner_email: string }>('SELECT slug, owner_email FROM salons WHERE slug = ? OR owner_email = ?', [slug, email]);
  if (exists) return fail(exists.slug === slug ? 'هذا الرابط مستخدم. اختاري غيره.' : 'فيه حساب بهذا البريد. سجلي دخول.');

  const trialDays = Number(process.env.TRIAL_DAYS || 14);
  let id: number;
  try {
    const row = await db.one<{ id: number }>(
      `INSERT INTO salons (slug, name, phone, owner_email, password_hash, status, trial_ends_at)
       VALUES (?, ?, ?, ?, ?, 'trial', CURRENT_DATE + ?::int) RETURNING id`,
      [slug, name, phone || null, email, bcrypt.hashSync(password, 10), trialDays]
    );
    id = row!.id;
  } catch (e) {
    // Someone took the same link or email a moment ago (unique constraint).
    if ((e as { code?: string }).code === '23505') return fail('هذا الرابط أو البريد صار مستخدم. جربي غيره أو سجلي دخول.');
    throw e;
  }
  await createSession(id);
  redirect('/dashboard/settings?welcome=1');
}

export async function login(_p: S, fd: FormData): Promise<S> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  const row = (await db.one('SELECT id, password_hash FROM salons WHERE owner_email = ?', [email])) as
    | { id: number; password_hash: string }
    | undefined;
  if (!row || !bcrypt.compareSync(password, row.password_hash)) return { error: 'البريد أو كلمة المرور غير صحيحة.', values: { email } };
  await createSession(row.id);
  redirect('/dashboard');
}

export async function logout() {
  await destroySession();
  redirect('/login');
}

type F = { error: string; sent?: boolean; values?: Record<string, string> };

/**
 * Always answers the same way, whether or not the email has an account, so the form
 * cannot be used to find out who is a customer. The email goes out after the response.
 */
export async function requestPasswordReset(_p: F, fd: FormData): Promise<F> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'البريد الإلكتروني غير صحيح.', values: { email } };
  // The demo account's password is public and must stay as it is, so it never gets a reset link.
  const row = await db.one<{ id: number; name: string }>('SELECT id, name FROM salons WHERE owner_email = ? AND demo = 0', [email]);
  const token = row ? await createResetToken(row.id) : null;
  if (row && token) {
    const link = `${appUrl()}/reset?t=${token}`;
    after(() =>
      sendMail({
        to: email,
        subject: 'تغيير كلمة المرور في كُحلة',
        text: `هلا،\n\nوصلنا طلب تغيير كلمة المرور لحساب ${row.name}.\nافتحي الرابط هذا وحطي كلمة مرور جديدة (يشتغل لمدة ساعة):\n${link}\n\nإذا ما طلبتي هالشي، تجاهلي الرسالة وكلمة مرورك ما راح تتغير.`,
        html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.7;color:#1b1b1f">
<p>هلا،</p>
<p>وصلنا طلب تغيير كلمة المرور لحساب <b>${escapeHtml(row.name)}</b>.</p>
<p><a href="${link}" style="display:inline-block;background:#8E3B6B;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">حطي كلمة مرور جديدة</a></p>
<p style="color:#6b6470;font-size:13px">الرابط يشتغل لمدة ساعة. إذا ما طلبتي هالشي، تجاهلي الرسالة وكلمة مرورك ما راح تتغير.</p>
</div>`,
      })
    );
  }
  return { error: '', sent: true };
}

export async function resetPassword(_p: S, fd: FormData): Promise<S> {
  const token = String(fd.get('token') || '');
  const password = String(fd.get('password') || '');
  const confirm = String(fd.get('confirm') || '');
  if (password.length < 8) return { error: 'كلمة المرور لازم تكون ٨ أحرف أو أكثر.' };
  if (password !== confirm) return { error: 'كلمتين المرور مو متطابقتين.' };
  const salonId = await consumeResetToken(token, bcrypt.hashSync(password, 10));
  if (!salonId) return { error: 'الرابط انتهى أو انستخدم قبل. اطلبي رابط جديد.' };
  await createSession(salonId);
  redirect('/dashboard?pw=1');
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
