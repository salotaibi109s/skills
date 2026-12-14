import { supportWhatsapp } from '@/lib/support';
import { requireSalon } from '@/lib/auth';
import { db, getSalon, salonIsOpenForBooking } from '@/lib/db';
import { accessEndsOn, onlineBillingEnabled, planPrice, syncOpenPayments, type SubscriptionPayment } from '@/lib/billing';
import { fullDateLabel, todayRiyadh } from '@/lib/time';

export const dynamic = 'force-dynamic';

export default async function Billing({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  let salon = await requireSalon();
  if (salon.demo) {
    return (
      <>
        <h1 style={{ fontSize: 24 }}>الاشتراك والدفع</h1>
        <section className="card stack" style={{ gap: 10 }}>
          <p style={{ margin: 0 }}>هذي لوحة تجريبية للعرض بس، فما فيها اشتراك ولا دفع.</p>
          <p className="muted" style={{ margin: 0 }}>لما تسجّلين صالونك، تدفعين الاشتراك من هنا كل شهر عن طريق ميسّر (مدى، فيزا، Apple Pay)، ويتفعّل الشهر تلقائياً.</p>
          <a className="btn" href="/signup" style={{ alignSelf: 'flex-start' }}>سجّلي صالونك</a>
        </section>
      </>
    );
  }
  const sp = await searchParams;
  // Coming back from the payment page: check open invoices now rather than wait for the callback.
  if (onlineBillingEnabled() && (await syncOpenPayments(salon.id)) > 0) salon = (await getSalon(salon.id))!;

  const today = todayRiyadh();
  const ends = accessEndsOn(salon);
  const open = salonIsOpenForBooking(salon);
  const daysLeft = ends ? Math.ceil((Date.parse(ends) - Date.parse(today)) / 86400000) : null;
  const payments = await db.all<SubscriptionPayment>(
    `SELECT * FROM subscription_payments WHERE salon_id = ? AND applied_at IS NOT NULL ORDER BY id DESC LIMIT 12`,
    [salon.id]
  );
  const support = supportWhatsapp();

  return (
    <>
      <h1 style={{ fontSize: 24 }}>الاشتراك والدفع</h1>
      {sp.err && <div className="alert err">ما قدرنا نفتح صفحة الدفع الحين. جربي بعد شوي، ولو تكررت تواصلي معنا.</div>}

      <section className="card stack" style={{ gap: 12 }}>
        <div className="row between">
          <b>حالة الاشتراك</b>
          <span className={`chip ${!open ? 'bad' : salon.status === 'trial' ? 'warn' : 'ok'}`}>
            {!open ? 'متوقف' : salon.status === 'trial' ? 'فترة تجريبية' : 'مشتركة'}
          </span>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          {open && ends
            ? `${salon.status === 'trial' ? 'التجربة سارية' : 'الاشتراك ساري'} لين ${fullDateLabel(ends)} (باقي ${daysLeft} يوم).`
            : 'صفحة الحجز متوقفة عن استقبال الحجوزات لين تجددين الاشتراك.'}
        </p>
        {onlineBillingEnabled() ? (
          <form method="post" action="/dashboard/billing/pay" target="_blank" className="stack" style={{ gap: 8 }}>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn" style={{ flex: '1 1 220px' }}>ادفعي {planPrice()} ر.س لشهر</button>
              <a className="btn ghost" href="/dashboard/billing">دفعتي؟ حدّثي الصفحة</a>
            </div>
            <span className="small muted">
              صفحة الدفع تفتح في تبويب جديد عن طريق ميسّر (مدى، فيزا، ماستركارد، Apple Pay). بعد ما تدفعين يتفعّل الشهر تلقائياً
              {salon.status === 'trial' && open ? '، ويبدأ بعد نهاية التجربة فما تخسرين ولا يوم' : ''}.
            </span>
          </form>
        ) : (
          <p className="small" style={{ margin: 0 }}>للاشتراك تواصلي معنا{support && <> على الواتساب <a href={support.link} target="_blank" rel="noreferrer" dir="ltr">{support.label}</a></>}، ونتفق على الاشتراك اللي يناسبك.</p>
        )}
      </section>

      {payments.length > 0 && (
        <section className="card stack" style={{ gap: 10 }}>
          <b>المدفوعات</b>
          <table className="t">
            <thead><tr><th scope="col">تاريخ الدفع</th><th scope="col">المبلغ</th><th scope="col">صار الاشتراك لين</th><th scope="col">رقم العملية</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{fullDateLabel((p.paid_at ?? p.applied_at ?? '').slice(0, 10))}</td>
                  <td>{p.amount / 100} ر.س</td>
                  <td>{p.paid_until_after && fullDateLabel(p.paid_until_after)}</td>
                  <td className="small muted" dir="ltr" style={{ textAlign: 'right' }}>{p.moyasar_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
