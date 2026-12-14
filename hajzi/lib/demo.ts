import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireSalon } from './auth';
import { db, listServices, listStaff, type Salon } from './db';
import { addDays, nowMinRiyadh, todayRiyadh, weekday } from './time';

export const DEMO_LOCKED = 'هذي لوحة تجريبية للعرض بس، والتعديل فيها مقفل.';

/**
 * For dashboard actions that change something. The demo salon is shared by everyone who
 * tries it, so its changes are refused and the owner is sent back to the page she was on.
 */
export async function requireEditableSalon(): Promise<Salon> {
  const salon = await requireSalon();
  if (salon.demo) redirect(await backToDashboard());
  return salon;
}

async function backToDashboard(): Promise<string> {
  const ref = (await headers()).get('referer');
  try {
    const u = new URL(ref ?? '');
    if (u.pathname.startsWith('/dashboard')) return u.pathname + u.search;
  } catch {}
  return '/dashboard';
}

const NAMES = ['سارة القحطاني', 'هيا العتيبي', 'نوف الشهري', 'ريما الدوسري', 'جود المطيري', 'دانة الزهراني', 'أمل الغامدي'];
const TIMES = [630, 660, 780, 840, 990, 1110, 1170]; // 10:30 ص to 7:30 م

/**
 * Gives the demo dashboard a believable day: the first time a day near today is opened,
 * it gets a few sample bookings. The demo never sends reminders (see lib/reminders.ts).
 */
export function fillDemoDay(salon: Salon, date: string) {
  if (!salon.demo) return;
  const today = todayRiyadh();
  if (date < addDays(today, -7) || date > addDays(today, 14)) return;
  if (!salon.days_open.split(',').map(Number).includes(weekday(date))) return;
  const d = db();
  if (d.prepare('SELECT 1 FROM bookings WHERE salon_id = ? AND date = ? LIMIT 1').get(salon.id, date)) return;
  const services = listServices(salon.id);
  const staff = listStaff(salon.id);
  if (!services.length) return;
  const now = date < today ? 24 * 60 : date > today ? -1 : nowMinRiyadh();
  const seed = Number(date.replaceAll('-', '')) % 7;
  const add = d.prepare(
    `INSERT INTO bookings (salon_id, service_id, staff_id, customer_name, customer_phone, date, start_min, end_min, status, code, reminder_optin, reminder_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  d.transaction(() => {
    TIMES.forEach((start, i) => {
      if (start < salon.open_min || start + 120 > salon.close_min) return;
      const svc = services[(i + seed) % services.length];
      const who = staff.length ? staff[i % staff.length].id : null;
      const done = start + svc.duration_min <= now;
      const code = `demo${date.replaceAll('-', '')}${i}`;
      add.run(salon.id, svc.id, who, NAMES[(i + seed) % NAMES.length], `9665000001${String(i).padStart(2, '0')}`, date, start, start + svc.duration_min,
        done ? 'done' : 'confirmed', code, 'sent');
    });
  })();
}
