'use client';

import { useEffect, useState, useActionState } from 'react';
import { book } from './actions';

type Svc = { id: number; name: string; price: number; dur: string };
type Person = { id: number; name: string };
type Day = { date: string; wd: string; num: number; label: string };
type Slot = { start: number; label: string };

export default function BookingForm({ slug, services, staff, days, reminders }: { slug: string; services: Svc[]; staff: Person[]; days: Day[]; reminders: boolean }) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? 0);
  const [staffId, setStaffId] = useState(0);
  const [date, setDate] = useState(days[0]?.date ?? '');
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [state, action, pending] = useActionState(book, { error: '' });

  useEffect(() => {
    if (!date || !serviceId) return;
    let cancelled = false;
    setSlots(null);
    setStart(null);
    fetch(`/api/slots?slug=${encodeURIComponent(slug)}&service=${serviceId}&staff=${staffId}&date=${date}`)
      .then((r) => r.json())
      .then((d) => !cancelled && setSlots(d.slots ?? []))
      .catch(() => !cancelled && setSlots([]));
    return () => {
      cancelled = true;
    };
  }, [slug, serviceId, staffId, date]);

  const svc = services.find((s) => s.id === serviceId);
  const day = days.find((d) => d.date === date);
  const person = staff.find((p) => p.id === staffId);
  const slot = slots?.find((s) => s.start === start);

  return (
    <form action={action} className="stack" style={{ gap: 22 }}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="service" value={serviceId} />
      <input type="hidden" name="staff" value={staffId} />
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="start" value={start ?? ''} />

      <section className="stack" style={{ gap: 10 }}>
        <h2 style={{ fontSize: 15 }}>١. اختاري الخدمة</h2>
        {services.map((s) => (
          <button type="button" key={s.id} className="choice" aria-pressed={s.id === serviceId} onClick={() => setServiceId(s.id)}>
            <span className="stack" style={{ gap: 0 }}>
              <span style={{ fontWeight: 600 }}>{s.name}</span>
              <span className="small muted">{s.dur}</span>
            </span>
            <span style={{ fontWeight: 700, color: 'var(--brand)' }}>{s.price} ر.س</span>
          </button>
        ))}
      </section>

      {staff.length > 1 && (
        <section className="stack" style={{ gap: 10 }}>
          <h2 style={{ fontSize: 15 }}>٢. الموظفة</h2>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="pill" aria-pressed={staffId === 0} onClick={() => setStaffId(0)}>أي موظفة</button>
            {staff.map((p) => (
              <button type="button" key={p.id} className="pill" aria-pressed={staffId === p.id} onClick={() => setStaffId(p.id)}>{p.name}</button>
            ))}
          </div>
        </section>
      )}

      <section className="stack" style={{ gap: 10 }}>
        <h2 style={{ fontSize: 15 }}>{staff.length > 1 ? '٣' : '٢'}. اليوم والوقت</h2>
        <div className="days" role="group" aria-label="اليوم">
          {days.map((d) => (
            <button type="button" key={d.date} className="day" aria-pressed={d.date === date} aria-label={d.label} onClick={() => setDate(d.date)}>
              <span>{d.wd}</span>
              <b>{d.num}</b>
            </button>
          ))}
        </div>
        {slots === null ? (
          <div className="small muted">نجيب الأوقات المتاحة…</div>
        ) : slots.length === 0 ? (
          <div className="small muted">ما فيه أوقات متاحة في هاليوم. جربي يوم ثاني.</div>
        ) : (
          <div className="grid4">
            {slots.map((s) => (
              <button type="button" key={s.start} className="slot" aria-pressed={s.start === start} onClick={() => setStart(s.start)}>
                {s.label}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="stack" style={{ gap: 10 }}>
        <h2 style={{ fontSize: 15 }}>بياناتك</h2>
        <div className="field">
          <label htmlFor="name">الاسم</label>
          <input id="name" name="name" defaultValue={state.values?.name} className="input" required maxLength={60} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="phone">رقم الجوال (واتساب)</label>
          <input id="phone" name="phone" defaultValue={state.values?.phone} className="input" required inputMode="tel" dir="ltr" placeholder="05xxxxxxxx" autoComplete="tel" style={{ textAlign: 'left' }} />
        </div>
        {reminders && (
          <label className="row small" style={{ gap: 8, alignItems: 'flex-start', flexWrap: 'nowrap' }}>
            <input type="checkbox" name="wa_optin" value="1" defaultChecked style={{ marginTop: 3, accentColor: 'var(--brand)' }} />
            <span>أبي يوصلني تذكير بالموعد على الواتساب قبلها بيوم</span>
          </label>
        )}
      </section>

      <div className="stack" style={{ gap: 10, borderTop: '1px solid #ece6ea', paddingTop: 14 }}>
        {svc && day && slot && (
          <div className="small muted">
            {svc.name} · {person?.name ?? 'أي موظفة'} · {day.label} · {slot.label}
          </div>
        )}
        <div className="row between">
          <span>الدفع</span>
          <span style={{ fontWeight: 600 }}>في الصالون</span>
        </div>
        {state.error && <div className="alert err" role="alert">{state.error}</div>}
        <button className="btn block" disabled={start === null || pending}>
          {pending ? 'لحظة…' : 'أكدي الحجز'}
        </button>
      </div>
    </form>
  );
}
