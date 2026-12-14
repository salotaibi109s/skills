import { notFound } from 'next/navigation';
import { db, getSalonBySlug, salonIsPaid, type Booking } from '@/lib/db';
import { dateLabel, timeLabel, todayRiyadh } from '@/lib/time';
import { cancelBooking } from '../../actions';
import { whatsappConfig } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export default async function BookingDone({ params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const salon = await getSalonBySlug(slug);
  if (!salon) notFound();
  const b = await db.one<Booking & { service_name: string; price: number; staff_name: string | null }>(
    `SELECT b.*, s.name AS service_name, s.price AS price, st.name AS staff_name
     FROM bookings b JOIN services s ON s.id = b.service_id LEFT JOIN staff st ON st.id = b.staff_id
     WHERE b.salon_id = ? AND b.code = ?`,
    [salon.id, code]
  );
  if (!b) notFound();

  const cancelled = b.status === 'cancelled';
  const canCancel = b.status === 'confirmed' && b.date >= todayRiyadh();

  const Row = ({ k, v }: { k: string; v: string }) => (
    <div className="row between" style={{ fontSize: 14 }}>
      <span className="muted">{k}</span>
      <span style={{ fontWeight: 600 }}>{v}</span>
    </div>
  );

  return (
    <div className="tenant phone" style={{ ['--brand' as string]: salon.color, padding: '36px 20px 32px' }}>
      <div className="stack" style={{ gap: 18 }}>
        <div className="stack" style={{ alignItems: 'center', textAlign: 'center', gap: 8 }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: cancelled ? 'var(--bad-soft)' : 'var(--ok-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {cancelled ? (
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#A32B2B" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#12733D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            )}
          </div>
          <h1 style={{ fontSize: 22 }}>{cancelled ? 'تم إلغاء الحجز' : 'تم تأكيد حجزك'}</h1>
          {!cancelled && <p className="muted small">احفظي هالصفحة. منها تقدرين تضيفين الموعد للتقويم أو تلغينه.</p>}
          {!cancelled && b.reminder_optin === 1 && b.customer_phone && salon.wa_reminders === 1 && salonIsPaid(salon) && whatsappConfig() && (
            <p className="small" style={{ color: 'var(--ok)' }}>بيوصلك تذكير على الواتساب قبل موعدك بيوم.</p>
          )}
        </div>

        <div className="card stack">
          <Row k="الصالون" v={salon.name} />
          <Row k="الخدمة" v={b.service_name} />
          {b.staff_name && <Row k="الموظفة" v={b.staff_name} />}
          <Row k="الموعد" v={`${dateLabel(b.date)} · ${timeLabel(b.start_min)}`} />
          {salon.address && <Row k="المكان" v={salon.address} />}
          <div style={{ height: 1, background: '#ece6ea' }} />
          <Row k="المبلغ (يُدفع في الصالون)" v={`${b.price} ر.س`} />
        </div>

        {!cancelled && (
          <div className="stack" style={{ gap: 10 }}>
            <a className="btn outline" href={`/s/${salon.slug}/b/${b.code}/ics`}>أضيفي الموعد للتقويم</a>
            {canCancel && (
              <form action={cancelBooking}>
                <input type="hidden" name="slug" value={salon.slug} />
                <input type="hidden" name="code" value={b.code} />
                <button className="btn ghost block">إلغاء الحجز</button>
              </form>
            )}
          </div>
        )}
        <a href={`/s/${salon.slug}`} className="small" style={{ textAlign: 'center' }}>حجز موعد جديد</a>
      </div>
    </div>
  );
}
