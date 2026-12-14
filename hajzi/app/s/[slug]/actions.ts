'use server';

import { redirect } from 'next/navigation';
import { db, getSalonBySlug, listServices, listStaff, salonIsOpenForBooking } from '@/lib/db';
import { availableSlots } from '@/lib/slots';
import { isValidSaudiMobile, waNumber } from '@/lib/time';
import { bookingCode } from '@/lib/auth';

export async function book(_prev: { error: string }, fd: FormData): Promise<{ error: string }> {
  const slug = String(fd.get('slug') || '');
  const salon = getSalonBySlug(slug);
  if (!salon || !salonIsOpenForBooking(salon)) return { error: 'الحجز غير متاح حالياً.' };

  const serviceId = Number(fd.get('service'));
  const staffId = Number(fd.get('staff')) || null;
  const date = String(fd.get('date') || '');
  const start = Number(fd.get('start'));
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const phone = String(fd.get('phone') || '').trim();

  if (!name) return { error: 'اكتبي اسمك.' };
  if (!isValidSaudiMobile(phone)) return { error: 'رقم الجوال غير صحيح. اكتبيه مثل 05xxxxxxxx' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(start)) return { error: 'اختاري اليوم والوقت.' };

  const service = listServices(salon.id).find((s) => s.id === serviceId);
  if (!service) return { error: 'اختاري الخدمة.' };
  const staff = listStaff(salon.id);
  if (staffId && !staff.some((s) => s.id === staffId)) return { error: 'الموظفة غير متاحة.' };

  const code = bookingCode();
  // Check and insert in one transaction so two people can't take the same slot.
  const ok = db().transaction(() => {
    const slot = availableSlots(salon, service, staff, date, staffId).find((s) => s.start === start);
    if (!slot) return false;
    db()
      .prepare(
        `INSERT INTO bookings (salon_id, service_id, staff_id, customer_name, customer_phone, date, start_min, end_min, code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(salon.id, service.id, slot.staffId, name, waNumber(phone), date, start, start + service.duration_min, code);
    return true;
  }).immediate();

  if (!ok) return { error: 'هالوقت انحجز قبل شوي. اختاري وقت ثاني.' };
  redirect(`/s/${salon.slug}/b/${code}`);
}

export async function cancelBooking(fd: FormData) {
  const slug = String(fd.get('slug') || '');
  const code = String(fd.get('code') || '');
  const salon = getSalonBySlug(slug);
  if (!salon) return;
  db().prepare(`UPDATE bookings SET status = 'cancelled' WHERE salon_id = ? AND code = ? AND status = 'confirmed'`).run(salon.id, code);
  redirect(`/s/${slug}/b/${code}`);
}
