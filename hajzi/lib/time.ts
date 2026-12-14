export const TZ = 'Asia/Riyadh';

/** Today's date (YYYY-MM-DD) in Riyadh. */
export function todayRiyadh(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

/** Minutes since midnight right now in Riyadh. */
export function nowMinRiyadh(): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return new Date(date + 'T12:00:00Z').getUTCDay();
}

export function timeLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const suffix = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function hhmm(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

export function parseHHMM(v: string): number {
  const [h, m] = v.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export function dayName(date: string): string {
  return DAY_NAMES[weekday(date)];
}
export const ALL_DAY_NAMES = DAY_NAMES;

export function dateLabel(date: string): string {
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(date + 'T12:00:00Z')
  );
}

export function durationLabel(min: number): string {
  if (min % 60 === 0) {
    const h = min / 60;
    return h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ساعات`;
  }
  return `${min} دقيقة`;
}

/** Saudi mobile → international digits for wa.me (05xxxxxxxx → 9665xxxxxxxx). */
export function waNumber(phone: string): string {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('05')) d = '966' + d.slice(1);
  else if (d.startsWith('5') && d.length === 9) d = '966' + d;
  return d;
}

export function isValidSaudiMobile(phone: string): boolean {
  return /^9665\d{8}$/.test(waNumber(phone));
}

/** e.g. "28 فبراير 2027" */
export function fullDateLabel(date: string): string {
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(date + 'T12:00:00Z')
  );
}
