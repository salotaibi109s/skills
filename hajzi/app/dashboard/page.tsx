import Link from 'next/link';
import { requireSalon } from '@/lib/auth';
import { db, listServices, listStaff } from '@/lib/db';
import { addDays, dateLabel, hhmm, timeLabel, todayRiyadh } from '@/lib/time';
import { addManualBooking, setBookingStatus } from './actions';
import { bookingLink } from '@/lib/urls';
import { fillDemoDay } from '@/lib/demo';

type Row = {
  id: number; staff_id: number | null; customer_name: string; customer_phone: string; start_min: number; end_min: number;
  status: string; service_name: string; price: number; note: string | null; code: string;
  reminder_status: string | null; reminder_at: string | null;
};

const CHIP: Record<string, [string, string]> = {
  confirmed: ['مؤكد', 'ok'],
  done: ['تمت', 'gray'],
  no_show: ['ما حضرت', 'bad'],
  cancelled: ['ملغي', 'bad'],
};

export default async function Today({ searchParams }: { searchParams: Promise<{ date?: string; ok?: string; err?: string; pw?: string }> }) {
  const salon = await requireSalon();
  const sp = await searchParams;
  const today = todayRiyadh();
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : today;
  await fillDemoDay(salon, date);
  const rows = await db.all<Row>(
      `SELECT b.id, b.staff_id, b.customer_name, b.customer_phone, b.start_min, b.end_min, b.status, b.note, b.code, b.reminder_status, b.reminder_at, s.name AS service_name, s.price
       FROM bookings b JOIN services s ON s.id = b.service_id WHERE b.salon_id = ? AND b.date = ? ORDER BY b.start_min`,
    [salon.id, date]
  );
  const [staff, services] = await Promise.all([listStaff(salon.id, false), listServices(salon.id)]);
  const active = rows.filter((r) => r.status !== 'cancelled');
  const expected = active.filter((r) => r.status !== 'no_show').reduce((a, r) => a + r.price, 0);

  const columns: { id: number | null; name: string }[] = staff.filter((s) => s.active || rows.some((r) => r.staff_id === s.id)).map((s) => ({ id: s.id, name: s.name }));
  if (!columns.length || rows.some((r) => r.staff_id === null)) columns.push({ id: null, name: columns.length ? 'بدون موظفة' : 'المواعيد' });

  const reminder = (r: Row) =>
    `https://wa.me/${r.customer_phone}?text=${encodeURIComponent(
      `هلا ${r.customer_name}، تذكير من ${salon.name}: موعدك ${dateLabel(date)} الساعة ${timeLabel(r.start_min)} (${r.service_name}).\nللإلغاء: ${bookingLink(salon.slug, r.code)}\nننتظرك 🌸`
    )}`;

  return (
    <>
      <div className="row between">
        <div className="stack" style={{ gap: 0 }}>
          <h1 style={{ fontSize: 24 }}>{date === today ? 'مواعيد اليوم' : 'المواعيد'}</h1>
          <span className="muted">{dateLabel(date)}</span>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <Link className="btn ghost sm" href={`/dashboard?date=${addDays(date, -1)}`}>اليوم السابق</Link>
          {date !== today && <Link className="btn ghost sm" href="/dashboard">اليوم</Link>}
          <Link className="btn ghost sm" href={`/dashboard?date=${addDays(date, 1)}`}>اليوم التالي</Link>
        </div>
      </div>

      {sp.pw && <div className="alert ok">تغيّرت كلمة المرور، وانطلعتي من أي جهاز ثاني كان داخل على الحساب.</div>}
      {sp.ok && <div className="alert ok">انضاف الموعد.</div>}
      {sp.err === 'busy' && <div className="alert err">هالوقت مشغول. اختاري وقت أو موظفة ثانية.</div>}
      {sp.err === 'phone' && <div className="alert err">رقم الجوال غير صحيح.</div>}

      <div className="row" style={{ gap: 12 }}>
        <div className="card stack" style={{ flex: '1 1 160px', gap: 2 }}><span className="small muted">الحجوزات</span><b style={{ fontSize: 24 }}>{active.length}</b></div>
        <div className="card stack" style={{ flex: '1 1 160px', gap: 2 }}><span className="small muted">الدخل المتوقع</span><b style={{ fontSize: 24 }}>{expected} ر.س</b></div>
        <div className="card stack" style={{ flex: '1 1 160px', gap: 2 }}><span className="small muted">أونلاين</span><b style={{ fontSize: 24 }}>{active.filter((r) => r.note !== 'manual').length}</b></div>
      </div>

      <div className="cols">
        {columns.map((c) => {
          const list = rows.filter((r) => r.staff_id === c.id);
          return (
            <section key={String(c.id)} className="card stack" style={{ gap: 10 }}>
              <div className="row between">
                <h2 style={{ fontSize: 16 }}>{c.name}</h2>
                <span className="small muted">{list.filter((r) => r.status !== 'cancelled').length} مواعيد</span>
              </div>
              {list.length === 0 && <span className="small muted">ما فيه مواعيد.</span>}
              {list.map((r) => (
                <div key={r.id} className="appt" style={{ opacity: r.status === 'cancelled' ? 0.55 : 1 }}>
                  <div className="row between small">
                    <b>{timeLabel(r.start_min)}</b>
                    <span className={`chip ${CHIP[r.status]?.[1] ?? 'gray'}`}>{CHIP[r.status]?.[0] ?? r.status}</span>
                  </div>
                  <div style={{ fontWeight: 600 }}>{r.customer_name}</div>
                  <div className="small muted">{r.service_name} · {r.price} ر.س</div>
                  {r.reminder_status === 'sent' && <div className="small" style={{ color: 'var(--ok)' }}>✓ انرسل لها تذكير واتساب</div>}
                  {r.reminder_status === 'failed' && <div className="small" style={{ color: 'var(--bad)' }}>ما قدرنا نرسل التذكير التلقائي. ذكّريها من زر الواتساب.</div>}
                  {r.status === 'confirmed' && (
                    <div className="row" style={{ gap: 6 }}>
                      {r.customer_phone && <a className="btn wa sm" href={reminder(r)} target="_blank" rel="noreferrer">تذكير واتساب</a>}
                      <form action={setBookingStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="done" /><button className="btn ghost sm">تمت</button></form>
                      <form action={setBookingStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="no_show" /><button className="btn ghost sm">ما حضرت</button></form>
                      <form action={setBookingStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="cancelled" /><button className="btn ghost sm">إلغاء</button></form>
                    </div>
                  )}
                </div>
              ))}
            </section>
          );
        })}
      </div>

      {services.length > 0 && (
        <section className="card stack">
          <h2 style={{ fontSize: 16 }}>إضافة موعد (اتصال أو حضور مباشر)</h2>
          <form action={addManualBooking} className="row" style={{ alignItems: 'flex-end', gap: 10 }}>
            <input type="hidden" name="date" value={date} />
            <div className="field" style={{ flex: '1 1 160px' }}>
              <label htmlFor="m-service">الخدمة</label>
              <select id="m-service" name="service" className="input">{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </div>
            {staff.some((s) => s.active) && (
              <div className="field" style={{ flex: '1 1 130px' }}>
                <label htmlFor="m-staff">الموظفة</label>
                <select id="m-staff" name="staff" className="input">
                  <option value="0">أي موظفة</option>
                  {staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <div className="field" style={{ flex: '1 1 110px' }}>
              <label htmlFor="m-time">الوقت</label>
              <input id="m-time" name="time" type="time" className="input" required defaultValue={hhmm(salon.open_min)} step={300} />
            </div>
            <div className="field" style={{ flex: '1 1 140px' }}>
              <label htmlFor="m-name">الاسم</label>
              <input id="m-name" name="name" className="input" />
            </div>
            <div className="field" style={{ flex: '1 1 140px' }}>
              <label htmlFor="m-phone">الجوال</label>
              <input id="m-phone" name="phone" className="input" dir="ltr" placeholder="05xxxxxxxx" />
            </div>
            <button className="btn">إضافة</button>
          </form>
        </section>
      )}
    </>
  );
}
