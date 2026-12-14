import { db, type Salon, type Service, type Staff } from './db';
import { nowMinRiyadh, todayRiyadh, weekday } from './time';

export type Slot = { start: number; staffId: number | null };

type Busy = { staff_id: number | null; start_min: number; end_min: number };

function busyFor(salonId: number, date: string): Busy[] {
  return db()
    .prepare(`SELECT staff_id, start_min, end_min FROM bookings WHERE salon_id = ? AND date = ? AND status != 'cancelled'`)
    .all(salonId, date) as Busy[];
}

const overlaps = (a1: number, a2: number, b1: number, b2: number) => a1 < b2 && b1 < a2;

/**
 * Free start times for a service on a date. With staffId set, only that person;
 * otherwise any active staff member (the first free one is assigned).
 * A salon with no staff is treated as one chair.
 */
export function availableSlots(salon: Salon, service: Service, staff: Staff[], date: string, staffId: number | null): Slot[] {
  const open = salon.days_open.split(',').map(Number);
  if (!open.includes(weekday(date))) return [];
  const today = todayRiyadh();
  if (date < today) return [];
  const minStart = date === today ? nowMinRiyadh() + 30 : 0;

  const busy = busyFor(salon.id, date);
  const people: (number | null)[] = staff.length ? (staffId ? [staffId] : staff.map((s) => s.id)) : [null];

  const out: Slot[] = [];
  for (let t = salon.open_min; t + service.duration_min <= salon.close_min; t += salon.slot_step) {
    if (t < minStart) continue;
    const end = t + service.duration_min;
    const free = people.find((p) =>
      !busy.some((b) => (p === null || b.staff_id === p || b.staff_id === null) && overlaps(t, end, b.start_min, b.end_min))
    );
    if (free !== undefined) out.push({ start: t, staffId: free });
  }
  return out;
}
