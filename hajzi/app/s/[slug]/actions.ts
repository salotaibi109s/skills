'use server';

import { redirect } from 'next/navigation';
import { db, getSalonBySlug, listServices, listStaff, lockSalon, salonIsOpenForBooking, tx } from '@/lib/db';
import { availableSlots } from '@/lib/slots';
import { isValidSaudiMobile, waNumber } from '@/lib/time';
import { bookingCode } from '@/lib/auth';

type BookState = { error: string; values?: { name: string; phone: string } };

export async function book(_prev: BookState, fd: FormData): Promise<BookState> {
  const slug = String(fd.get('slug') || '');
  const salon = await getSalonBySlug(slug);
  if (!salon || !salonIsOpenForBooking(salon)) return { error: 'الحجز غير متاح حالياً.' };

  const serviceId = Number(fd.get('service'));
  const staffId = Number(fd.get('staff')) || null;
  const date = String(fd.get('date') || '');
  const start = Number(fd.get('start'));
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const phone = String(fd.get('phone') || '').trim();
  // Echo name and phone back so they stay in the form after an error.
  // The checkbox is only on the page when reminders are on; without it there is nothing to opt into.
  const optin = fd.get('wa_optin') === '1';
  const fail = (error: string): BookState => ({ error, values: { name, phone } });

  if (!name) return fail('اكتبي اسمك.');
  if (!isValidSaudiMobile(phone)) return fail('رقم الجوال غير صحيح. اكتبيه مثل 05xxxxxxxx');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(start)) return fail('اختاري اليوم والوقت.');

  const service = (await listServices(salon.id)).find((s) => s.id === serviceId);
  if (!service) return fail('اختاري الخدمة.');
  if (salon.demo) return fail('هذي صفحة حجز تجريبية، فالحجز ما ينحفظ. عجبتك؟ سجّلي صالونك في كُحلة وتصير لك صفحة مثلها.');
  const staff = await listStaff(salon.id);
  if (staffId && !staff.some((s) => s.id === staffId)) return fail('الموظفة غير متاحة.');

  const code = bookingCode();
  // Check and insert in one transaction, holding the salon's lock, so two people can't take the same slot.
  const ok = await tx(async (t) => {
    await lockSalon(t, salon.id);
    const slot = (await availableSlots(salon, service, staff, date, staffId, t)).find((s) => s.start === start);
    if (!slot) return false;
    await t.run(
      `INSERT INTO bookings (salon_id, service_id, staff_id, customer_name, customer_phone, date, start_min, end_min, code, reminder_optin)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [salon.id, service.id, slot.staffId, name, waNumber(phone), date, start, start + service.duration_min, code, optin ? 1 : 0]
    );
    return true;
  });

  if (!ok) return fail('هالوقت انحجز قبل شوي. اختاري وقت ثاني.');
  redirect(`/s/${salon.slug}/b/${code}`);
}

export async function cancelBooking(fd: FormData) {
  const slug = String(fd.get('slug') || '');
  const code = String(fd.get('code') || '');
  const salon = await getSalonBySlug(slug);
  if (!salon || salon.demo) return;
  await db.run(`UPDATE bookings SET status = 'cancelled' WHERE salon_id = ? AND code = ? AND status = 'confirmed'`, [salon.id, code]);
  redirect(`/s/${slug}/b/${code}`);
}
