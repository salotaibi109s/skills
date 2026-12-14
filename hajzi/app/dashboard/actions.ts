'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { bookingCode, requireSalon } from '@/lib/auth';
import { DEMO_LOCKED, requireEditableSalon } from '@/lib/demo';
import { db, listServices, listStaff, lockSalon, tx } from '@/lib/db';
import { isValidSaudiMobile, parseHHMM, waNumber } from '@/lib/time';
import { MAX_LOGO_BYTES, sniffImage } from '@/lib/logo';
import { deleteMedia, mediaPath, saveMedia, type MediaKind } from '@/lib/media';

const STATUSES = new Set(['confirmed', 'done', 'no_show', 'cancelled']);

export async function setBookingStatus(fd: FormData) {
  const salon = await requireEditableSalon();
  const id = Number(fd.get('id'));
  const status = String(fd.get('status'));
  if (!STATUSES.has(status)) return;
  await db.run('UPDATE bookings SET status = ? WHERE id = ? AND salon_id = ?', [status, id, salon.id]);
  revalidatePath('/dashboard');
}

export async function addManualBooking(fd: FormData) {
  const salon = await requireEditableSalon();
  const date = String(fd.get('date'));
  const start = parseHHMM(String(fd.get('time') || ''));
  const service = (await listServices(salon.id)).find((s) => s.id === Number(fd.get('service')));
  const staff = await listStaff(salon.id);
  const staffId = Number(fd.get('staff')) || null;
  const name = String(fd.get('name') || '').trim().slice(0, 60) || 'عميلة';
  const phone = String(fd.get('phone') || '').trim();
  const back = `/dashboard?date=${date}`;
  if (!service || !/^\d{4}-\d{2}-\d{2}$/.test(date)) redirect(back + '&err=data');
  if (phone && !isValidSaudiMobile(phone)) redirect(back + '&err=phone');

  // Staff-entered bookings may fall outside the online grid (e.g. 4:15), so only check overlaps.
  const ok = await tx(async (t) => {
    await lockSalon(t, salon.id); // one booking at a time per salon, like the online booking
    const end = start + service!.duration_min;
    const people = staff.length ? (staffId ? [staffId] : staff.map((s) => s.id)) : [null];
    const busy = await t.all<{ staff_id: number | null; start_min: number; end_min: number }>(
      `SELECT staff_id, start_min, end_min FROM bookings WHERE salon_id = ? AND date = ? AND status != 'cancelled'`,
      [salon.id, date]
    );
    const who = people.find((p) => !busy.some((b) => (p === null || b.staff_id === p || b.staff_id === null) && start < b.end_min && b.start_min < end));
    if (who === undefined) return false;
    await t.run(
      `INSERT INTO bookings (salon_id, service_id, staff_id, customer_name, customer_phone, date, start_min, end_min, code, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual')`,
      [salon.id, service!.id, who, name, phone ? waNumber(phone) : '', date, start, end, bookingCode()]
    );
    return true;
  });
  redirect(back + (ok ? '&ok=1' : '&err=busy'));
}

export async function saveSalon(fd: FormData) {
  const salon = await requireEditableSalon();
  const name = String(fd.get('name') || '').trim().slice(0, 60) || salon.name;
  const color = /^#[0-9a-fA-F]{6}$/.test(String(fd.get('color'))) ? String(fd.get('color')) : salon.color;
  const address = String(fd.get('address') || '').trim().slice(0, 120) || null;
  const phone = String(fd.get('phone') || '').trim().slice(0, 20) || null;
  const open = parseHHMM(String(fd.get('open') || '10:00'));
  const close = parseHHMM(String(fd.get('close') || '22:00'));
  const step = [15, 20, 30, 60].includes(Number(fd.get('step'))) ? Number(fd.get('step')) : 30;
  const days = fd.getAll('days').map(Number).filter((d) => d >= 0 && d <= 6);
  await db.run(
    `UPDATE salons SET name = ?, color = ?, address = ?, phone = ?, open_min = ?, close_min = ?, slot_step = ?, days_open = ? WHERE id = ?`,
    [name, color, address, phone, open, Math.max(close, open + 60), step, days.join(','), salon.id]
  );
  revalidatePath('/dashboard', 'layout');
  redirect('/dashboard/settings?saved=1');
}

export async function uploadLogo(fd: FormData) {
  const salon = await requireEditableSalon();
  const file = fd.get('logo');
  if (!(file instanceof File) || file.size === 0) redirect('/dashboard/settings?logo=empty');
  if (file.size > MAX_LOGO_BYTES) redirect('/dashboard/settings?logo=big');
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(buf);
  if (!mime) redirect('/dashboard/settings?logo=type');

  // The version in the URL changes on every upload, so browsers and the PWA icon pick up the new logo.
  const url = `/s/${salon.slug}/logo?v=${Date.now().toString(36)}`;
  await tx(async (t) => {
    await t.run(
      `INSERT INTO salon_logos (salon_id, mime, data, updated_at) VALUES (?, ?, ?, now())
       ON CONFLICT (salon_id) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at`,
      [salon.id, mime, buf]
    );
    await t.run('UPDATE salons SET logo_url = ? WHERE id = ?', [url, salon.id]);
  });
  revalidatePath('/dashboard', 'layout');
  redirect('/dashboard/settings?logo=ok');
}

export async function removeLogo() {
  const salon = await requireEditableSalon();
  await tx(async (t) => {
    await t.run('DELETE FROM salon_logos WHERE salon_id = ?', [salon.id]);
    await t.run('UPDATE salons SET logo_url = NULL WHERE id = ?', [salon.id]);
  });
  revalidatePath('/dashboard', 'layout');
  redirect('/dashboard/settings?logo=removed');
}

export async function addService(fd: FormData) {
  const salon = await requireEditableSalon();
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const dur = Math.min(600, Math.max(10, Number(fd.get('duration')) || 30));
  const price = Math.max(0, Math.round(Number(fd.get('price')) || 0));
  const description = String(fd.get('description') || '').replace(/\s+/g, ' ').trim().slice(0, 160) || null;
  if (name) await db.run('INSERT INTO services (salon_id, name, duration_min, price, description) VALUES (?, ?, ?, ?, ?)', [salon.id, name, dur, price, description]);
  revalidatePath('/dashboard/settings');
}

export async function toggleService(fd: FormData) {
  const salon = await requireEditableSalon();
  await db.run('UPDATE services SET active = 1 - active WHERE id = ? AND salon_id = ?', [Number(fd.get('id')), salon.id]);
  revalidatePath('/dashboard/settings');
}

export async function addStaff(fd: FormData) {
  const salon = await requireEditableSalon();
  const name = String(fd.get('name') || '').trim().slice(0, 40);
  if (name) await db.run('INSERT INTO staff (salon_id, name) VALUES (?, ?)', [salon.id, name]);
  revalidatePath('/dashboard/settings');
}

export async function toggleStaff(fd: FormData) {
  const salon = await requireEditableSalon();
  await db.run('UPDATE staff SET active = 1 - active WHERE id = ? AND salon_id = ?', [Number(fd.get('id')), salon.id]);
  revalidatePath('/dashboard/settings');
}

export async function setReminders(fd: FormData) {
  const salon = await requireEditableSalon();
  await db.run('UPDATE salons SET wa_reminders = ? WHERE id = ?', [fd.get('on') === '1' ? 1 : 0, salon.id]);
  revalidatePath('/dashboard/settings');
  redirect('/dashboard/settings?saved=1');
}

/** Which photo a form is about: the salon's cover, or one of its own services. */
async function photoTarget(fd: FormData) {
  const salon = await requireEditableSalon();
  const kind: MediaKind = fd.get('kind') === 'cover' ? 'cover' : 'service';
  if (kind === 'cover') return { salon, kind, id: salon.id, key: 'cover' };
  const id = Number(fd.get('id'));
  const own = await db.one('SELECT 1 FROM services WHERE id = ? AND salon_id = ?', [id, salon.id]);
  return own ? { salon, kind, id, key: `svc-${id}` } : null;
}

const PHOTO_ERRORS = { big: 'الصورة كبيرة حيل. جربي صورة ثانية.', type: 'الصورة لازم تكون JPG أو PNG.' };

/** Called from the photo uploader with the resized photo and its thumbnail (both made in the browser). */
export async function uploadPhoto(fd: FormData): Promise<{ error: string }> {
  if ((await requireSalon()).demo) return { error: DEMO_LOCKED };
  const t = await photoTarget(fd);
  if (!t) return { error: 'الخدمة غير موجودة.' };
  const full = fd.get('full');
  const thumb = fd.get('thumb');
  if (!(full instanceof Blob) || !(thumb instanceof Blob) || !full.size || !thumb.size) return { error: 'اختاري صورة أول.' };
  const err = await saveMedia(t.kind, t.id, t.salon.id, Buffer.from(await full.arrayBuffer()), Buffer.from(await thumb.arrayBuffer()));
  if (err) return { error: PHOTO_ERRORS[err] };
  const url = mediaPath(t.salon.slug, t.key);
  if (t.kind === 'cover') await db.run('UPDATE salons SET cover_url = ? WHERE id = ?', [url, t.salon.id]);
  else await db.run('UPDATE services SET photo_url = ? WHERE id = ?', [url, t.id]);
  revalidatePath('/dashboard/settings');
  return { error: '' };
}

export async function removePhoto(fd: FormData): Promise<{ error: string } | void> {
  if ((await requireSalon()).demo) return { error: DEMO_LOCKED };
  const t = await photoTarget(fd);
  if (!t) return;
  await deleteMedia(t.kind, t.id, t.salon.id);
  if (t.kind === 'cover') await db.run('UPDATE salons SET cover_url = NULL WHERE id = ?', [t.salon.id]);
  else await db.run('UPDATE services SET photo_url = NULL WHERE id = ?', [t.id]);
  revalidatePath('/dashboard/settings');
}

export async function updateService(fd: FormData) {
  const salon = await requireEditableSalon();
  const id = Number(fd.get('id'));
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const dur = Math.min(600, Math.max(10, Number(fd.get('duration')) || 30));
  const price = Math.max(0, Math.round(Number(fd.get('price')) || 0));
  const description = String(fd.get('description') || '').replace(/\s+/g, ' ').trim().slice(0, 160) || null;
  const changed = name
    ? await db.run('UPDATE services SET name = ?, duration_min = ?, price = ?, description = ? WHERE id = ? AND salon_id = ?', [
        name, dur, price, description, id, salon.id,
      ])
    : 0;
  revalidatePath('/dashboard/settings');
  redirect(changed ? `/dashboard/settings?saved=1#svc-${id}` : '/dashboard/settings');
}
