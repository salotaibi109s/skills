import { db, getSalonBySlug } from '@/lib/db';
import { hhmm } from '@/lib/time';

export const dynamic = 'force-dynamic';

// Riyadh is UTC+3 all year (no DST).
function utcStamp(date: string, min: number): string {
  const d = new Date(`${date}T${hhmm(min)}:00+03:00`);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

const esc = (s: string) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const salon = getSalonBySlug(slug);
  if (!salon) return new Response('Not found', { status: 404 });
  const b = db()
    .prepare(`SELECT b.*, s.name AS service_name FROM bookings b JOIN services s ON s.id = b.service_id WHERE b.salon_id = ? AND b.code = ?`)
    .get(salon.id, code) as { date: string; start_min: number; end_min: number; service_name: string; code: string } | undefined;
  if (!b) return new Response('Not found', { status: 404 });

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//hajzi//booking//AR',
    'BEGIN:VEVENT',
    `UID:${b.code}@hajzi`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART:${utcStamp(b.date, b.start_min)}`,
    `DTEND:${utcStamp(b.date, b.end_min)}`,
    `SUMMARY:${esc(`${b.service_name} · ${salon.name}`)}`,
    salon.address ? `LOCATION:${esc(salon.address)}` : '',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc('موعدك بعد ساعتين')}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');

  return new Response(ics, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="booking-${b.code}.ics"` },
  });
}
