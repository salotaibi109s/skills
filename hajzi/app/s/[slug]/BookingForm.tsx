'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { book } from './actions';
import ServiceArt from '@/app/ServiceArt';

type Svc = { id: number; name: string; price: number; dur: string; desc: string | null; photo: string | null; full: string | null };
type Person = { id: number; name: string };
type Day = { date: string; wd: string; num: number; month: string; label: string; first: boolean };
type Slot = { start: number; label: string };

/** Morning until 12:00, afternoon until 16:00, evening after. */
const PARTS: [string, (m: number) => boolean][] = [
  ['الصباح', (m) => m < 720],
  ['الظهر والعصر', (m) => m >= 720 && m < 960],
  ['المساء', (m) => m >= 960],
];

function scrollTo(id: string) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  );
}

export default function BookingForm({
  slug, services, staff, days, initialService, reminders,
}: { slug: string; services: Svc[]; staff: Person[]; days: Day[]; initialService: number; reminders: boolean }) {
  const [serviceId, setServiceId] = useState(initialService);
  const [staffId, setStaffId] = useState(0);
  const [date, setDate] = useState(days[0]?.date ?? '');
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [viewing, setViewing] = useState<Svc | null>(null);
  const [state, action, pending] = useActionState(book, { error: '' });
  const dialog = useRef<HTMLDialogElement>(null);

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

  useEffect(() => {
    if (viewing && !dialog.current?.open) dialog.current?.showModal();
  }, [viewing]);

  useEffect(() => {
    if (state.error) scrollTo('book-error');
  }, [state]);

  const svc = services.find((s) => s.id === serviceId);
  const day = days.find((d) => d.date === date);
  const dayIndex = days.findIndex((d) => d.date === date);
  const person = staff.find((p) => p.id === staffId);
  const slot = slots?.find((s) => s.start === start);
  const hasStaff = staff.length > 1;
  const n = (k: number) => '١٢٣٤'[k - 1];

  function closeViewer() {
    dialog.current?.close();
  }

  return (
    <form action={action} className="booking">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="service" value={serviceId || ''} />
      <input type="hidden" name="staff" value={staffId} />
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="start" value={start ?? ''} />

      <section id="step-service" className="step" aria-labelledby="h-service">
        <h2 id="h-service"><span className="step-n" aria-hidden="true">{n(1)}</span> اختاري الخدمة</h2>
        <ul className="svc-grid" role="list">
          {services.map((s) => {
            const on = s.id === serviceId;
            return (
              <li key={s.id} className={`svc ${on ? 'on' : ''}`}>
                <div className="svc-media">
                  {s.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.photo} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <ServiceArt name={s.name} className="svc-art" />
                  )}
                  {on && <span className="svc-tick"><Check /></span>}
                </div>
                <button type="button" className="svc-pick" aria-pressed={on} onClick={() => setServiceId(s.id)}>
                  <span className="svc-name">{s.name}</span>
                  {s.desc && <span className="svc-desc">{s.desc}</span>}
                  <span className="svc-meta">
                    <span className="muted">{s.dur}</span>
                    <b>{s.price} ر.س</b>
                  </span>
                </button>
                {s.full && (
                  <button type="button" className="svc-zoom" onClick={() => setViewing(s)} aria-label={`كبّري صورة ${s.name}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M11 8v6M8 11h6" /></svg>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {hasStaff && (
        <section id="step-staff" className="step" aria-labelledby="h-staff">
          <h2 id="h-staff"><span className="step-n" aria-hidden="true">{n(2)}</span> الموظفة</h2>
          <div className="row" style={{ gap: 8 }} role="group" aria-labelledby="h-staff">
            <button type="button" className="pill" aria-pressed={staffId === 0} onClick={() => setStaffId(0)}>أي موظفة</button>
            {staff.map((p) => (
              <button type="button" key={p.id} className="pill" aria-pressed={staffId === p.id} onClick={() => setStaffId(p.id)}>{p.name}</button>
            ))}
          </div>
        </section>
      )}

      <section id="step-time" className="step" aria-labelledby="h-time">
        <h2 id="h-time"><span className="step-n" aria-hidden="true">{n(hasStaff ? 3 : 2)}</span> اليوم والوقت</h2>
        {day && <p className="small muted" aria-live="polite">{day.label}</p>}
        <div className="days" role="group" aria-label="اليوم">
          {days.map((d, i) => (
            <button type="button" key={d.date} className="day" aria-pressed={d.date === date} aria-label={d.label} onClick={() => setDate(d.date)}>
              <span>{d.wd}</span>
              <b>{d.num}</b>
              {(i === 0 || d.num === 1) && <small>{d.month}</small>}
            </button>
          ))}
        </div>
        {!serviceId ? (
          <p className="hint">اختاري الخدمة أول، وتطلع لك الأوقات المتاحة.</p>
        ) : slots === null ? (
          <div className="grid4" aria-busy="true" aria-label="نجيب الأوقات المتاحة">
            {Array.from({ length: 8 }, (_, i) => <span key={i} className="slot skel" />)}
          </div>
        ) : slots.length === 0 ? (
          <div className="hint">
            <p>ما فيه أوقات فاضية في هاليوم.</p>
            {dayIndex >= 0 && dayIndex < days.length - 1 && (
              <button type="button" className="btn ghost sm" onClick={() => setDate(days[dayIndex + 1].date)}>
                شوفي {days[dayIndex + 1].wd === 'بكرة' ? 'بكرة' : `يوم ${days[dayIndex + 1].wd}`}
              </button>
            )}
          </div>
        ) : (
          PARTS.map(([title, test]) => {
            const part = slots.filter((s) => test(s.start));
            if (!part.length) return null;
            return (
              <div key={title} className="slot-part" role="group" aria-label={title}>
                <h3>{title}</h3>
                <div className="grid4">
                  {part.map((s) => (
                    <button type="button" key={s.start} className="slot" aria-pressed={s.start === start} onClick={() => setStart(s.start)}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>

      <section id="step-details" className="step" aria-labelledby="h-details">
        <h2 id="h-details"><span className="step-n" aria-hidden="true">{n(hasStaff ? 4 : 3)}</span> بياناتك</h2>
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
        <p className="pay-note small">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h3" /></svg>
          الدفع في الصالون. ما فيه أي مبلغ أونلاين.
        </p>
        {state.error && <div id="book-error" className="alert err" role="alert">{state.error}</div>}
      </section>

      <div className="bar" role="region" aria-label="ملخص الحجز">
        <div className="bar-in">
          <div className="bar-sum" aria-live="polite">
            {svc ? (
              <>
                <b>{svc.name} · {svc.price} ر.س</b>
                <span className="small muted">
                  {slot && day ? `${day.wd === 'اليوم' || day.wd === 'بكرة' ? day.wd : day.label} · ${slot.label}${person ? ` · ${person.name}` : ''}` : svc.dur}
                </span>
              </>
            ) : (
              <span className="muted">ما اخترتي خدمة للحين</span>
            )}
          </div>
          {!svc ? (
            <button type="button" className="btn" onClick={() => scrollTo('step-service')}>اختاري الخدمة</button>
          ) : start === null ? (
            <button type="button" className="btn" onClick={() => scrollTo('step-time')}>اختاري الوقت</button>
          ) : (
            <button className="btn" disabled={pending}>{pending ? 'لحظة…' : 'أكدي الحجز'}</button>
          )}
        </div>
      </div>

      <dialog ref={dialog} className="viewer" onClose={() => setViewing(null)} onClick={(e) => e.target === dialog.current && closeViewer()} aria-label={viewing?.name}>
        {viewing && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={viewing.full ?? viewing.photo ?? ''} alt={viewing.name} />
            <div className="viewer-body">
              <div className="stack" style={{ gap: 2 }}>
                <b>{viewing.name}</b>
                {viewing.desc && <span className="small">{viewing.desc}</span>}
                <span className="small muted">{viewing.dur} · {viewing.price} ر.س</span>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="btn sm"
                  autoFocus
                  onClick={() => {
                    setServiceId(viewing.id);
                    closeViewer();
                  }}
                >
                  {viewing.id === serviceId ? 'مختارة' : 'اختاري هالخدمة'}
                </button>
                <button type="button" className="btn ghost sm" onClick={closeViewer}>سكّري</button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </form>
  );
}
