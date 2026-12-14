import { db, getSalon, salonIsOpenForBooking, type Salon } from './db';
import { addDays, dateLabel, timeLabel, todayRiyadh } from './time';
import { bookingLink } from './urls';
import { sendTemplate, whatsappConfig } from './whatsapp';

const HOUR = 3600 * 1000;
/** Reminders go out when the appointment is at most this far away… */
const WINDOW_MS = 24 * HOUR;
/** …and not in its last hour, when a reminder no longer helps. */
const MIN_AHEAD_MS = 1 * HOUR;
/** Someone who booked less than this before the appointment just booked it, and gets no reminder. */
const MIN_LEAD_MS = 6 * HOUR;

/** Riyadh is UTC+3 all year (no daylight saving). */
export function startsAt(date: string, startMin: number): number {
  return Date.parse(`${date}T00:00:00+03:00`) + startMin * 60000;
}

type Candidate = {
  id: number; salon_id: number; customer_name: string; customer_phone: string; date: string; start_min: number;
  code: string; created_at: string; service_name: string;
};

export type RunResult = { configured: boolean; due: number; sent: number; failed: number };

let running = false;

/** Sends every reminder that is due. Safe to call often: each booking is claimed before sending, so it gets one message. */
export async function runReminders(now = Date.now()): Promise<RunResult> {
  const cfg = whatsappConfig();
  if (!cfg) return { configured: false, due: 0, sent: 0, failed: 0 };
  if (running) return { configured: true, due: 0, sent: 0, failed: 0 };
  running = true;
  try {
    const today = todayRiyadh();
    const rows = db()
      .prepare(
        `SELECT b.id, b.salon_id, b.customer_name, b.customer_phone, b.date, b.start_min, b.code, b.created_at, s.name AS service_name
         FROM bookings b
         JOIN services s ON s.id = b.service_id
         JOIN salons sa ON sa.id = b.salon_id
         WHERE b.status = 'confirmed' AND b.reminder_status IS NULL AND b.reminder_optin = 1
           AND b.customer_phone != '' AND sa.wa_reminders = 1 AND sa.demo = 0
           AND b.date BETWEEN ? AND ?`
      )
      .all(today, addDays(today, 2)) as Candidate[];

    const salons = new Map<number, Salon | undefined>();
    const salonOf = (id: number) => {
      if (!salons.has(id)) salons.set(id, getSalon(id));
      return salons.get(id);
    };
    const due = rows.filter((b) => {
      // Salons whose trial or subscription ran out don't get reminders (the platform pays per message).
      const salon = salonOf(b.salon_id);
      if (!salon || !salonIsOpenForBooking(salon)) return false;
      const start = startsAt(b.date, b.start_min);
      const created = Date.parse(b.created_at.replace(' ', 'T') + 'Z'); // SQLite datetime('now') is UTC
      return start - now <= WINDOW_MS && start - now > MIN_AHEAD_MS && start - created >= MIN_LEAD_MS;
    });

    const claim = db().prepare(`UPDATE bookings SET reminder_status = 'sending', reminder_at = ? WHERE id = ? AND reminder_status IS NULL`);
    const finish = db().prepare('UPDATE bookings SET reminder_status = ?, reminder_error = ?, reminder_at = ? WHERE id = ?');
    let sent = 0;
    let failed = 0;
    for (const b of due) {
      const salon = salonOf(b.salon_id)!;
      if (claim.run(new Date().toISOString(), b.id).changes !== 1) continue;
      const res = await sendTemplate(cfg, b.customer_phone, [
        b.customer_name,
        salon.name,
        dateLabel(b.date),
        timeLabel(b.start_min),
        b.service_name,
        bookingLink(salon.slug, b.code),
      ]);
      finish.run(res.ok ? 'sent' : 'failed', res.ok ? null : res.error.slice(0, 300), new Date().toISOString(), b.id);
      if (res.ok) sent++;
      else {
        failed++;
        console.error(`[reminders] booking ${b.id} failed: ${res.error}`);
      }
    }
    if (due.length) console.log(`[reminders] due ${due.length}, sent ${sent}, failed ${failed}`);
    return { configured: true, due: due.length, sent, failed };
  } finally {
    running = false;
  }
}
