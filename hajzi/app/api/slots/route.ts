import { NextResponse } from 'next/server';
import { getSalonBySlug, listServices, listStaff, salonIsOpenForBooking } from '@/lib/db';
import { availableSlots } from '@/lib/slots';
import { timeLabel } from '@/lib/time';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const u = new URL(req.url);
  const salon = await getSalonBySlug(u.searchParams.get('slug') || '');
  if (!salon || !salonIsOpenForBooking(salon)) return NextResponse.json({ slots: [] });
  const service = (await listServices(salon.id)).find((s) => s.id === Number(u.searchParams.get('service')));
  const date = u.searchParams.get('date') || '';
  if (!service || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ slots: [] });
  const staffId = Number(u.searchParams.get('staff')) || null;
  const slots = (await availableSlots(salon, service, await listStaff(salon.id), date, staffId)).map((s) => ({ start: s.start, label: timeLabel(s.start) }));
  return NextResponse.json({ slots });
}
