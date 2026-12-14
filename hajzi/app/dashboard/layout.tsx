import { supportWhatsapp } from '@/lib/support';
import Link from 'next/link';
import { requireSalon } from '@/lib/auth';
import { logout } from '../(auth)/actions';
import { todayRiyadh } from '@/lib/time';
import { NOTICE_DAYS, onlineBillingEnabled } from '@/lib/billing';

export const dynamic = 'force-dynamic';

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const salon = await requireSalon();
  const today = todayRiyadh();
  let banner: React.ReactNode = null;
  const online = onlineBillingEnabled();
  const support = supportWhatsapp();
  const payLink = online ? <Link href="/dashboard/billing">ادفعي الاشتراك من هنا</Link> : <>تواصلي معنا{support && <> على الواتساب <a href={support.link} target="_blank" rel="noreferrer" dir="ltr">{support.label}</a></>}</>;
  const ends = salon.status === 'trial' ? salon.trial_ends_at : salon.status === 'active' ? salon.paid_until : null;
  const daysLeft = ends ? Math.ceil((Date.parse(ends) - Date.parse(today)) / 86400000) : null;
  if (salon.demo) {
    banner = (
      <div className="alert ok">
        هذي لوحة تجريبية للعرض بس: تقدرين تتنقلين وتشوفين كل شي، بس التعديل مقفل والحجوزات فيها أمثلة. <Link href="/signup">سجّلي صالونك</Link> وتصير لك لوحتك.
      </div>
    );
  } else if (salon.status === 'trial' && daysLeft !== null) {
    banner =
      daysLeft >= 0 ? (
        <div className="alert ok">الفترة التجريبية: باقي {daysLeft} يوم. {daysLeft <= NOTICE_DAYS ? <>عشان ما تتوقف صفحة الحجز، {payLink}.</> : online ? <Link href="/dashboard/billing">اشتركي الحين</Link> : <>للاشتراك {payLink}.</>}</div>
      ) : (
        <div className="alert err">انتهت الفترة التجريبية وصفحة الحجز متوقفة. {payLink} عشان ترجع تشتغل.</div>
      );
  } else if (salon.status === 'active' && daysLeft !== null && daysLeft < 0) {
    banner = <div className="alert err">انتهى الاشتراك وصفحة الحجز متوقفة. {payLink} عشان ترجع تشتغل.</div>;
  } else if (salon.status === 'active' && daysLeft !== null && daysLeft <= NOTICE_DAYS) {
    banner = <div className="alert ok">اشتراكك ينتهي بعد {daysLeft} يوم. {payLink}.</div>;
  } else if (salon.status === 'past_due' || salon.status === 'cancelled') {
    banner = <div className="alert err">الاشتراك متوقف وصفحة الحجز ما تستقبل حجوزات. {payLink} عشان تجددينه.</div>;
  }

  return (
    <div className="dash tenant" style={{ ['--brand' as string]: salon.color }}>
      <nav className="side" aria-label="القائمة">
        <div className="row" style={{ padding: '0 8px 14px', gap: 10 }}>
          {salon.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={salon.logo_url} alt="" style={{ width: 38, height: 38, borderRadius: 12, objectFit: 'cover', background: '#fff' }} />
          ) : (
            <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
              {salon.name.replace(/^(صالون|مشغل)\s+/, '').charAt(0)}
            </div>
          )}
          <strong>{salon.name}</strong>
        </div>
        <Link href="/dashboard">المواعيد</Link>
        <Link href="/dashboard/settings">الإعدادات والخدمات</Link>
        <Link href="/dashboard/share">رابط الحجز وقوقل ماب</Link>
        <Link href="/dashboard/billing">الاشتراك والدفع</Link>
        <a href={`/s/${salon.slug}`} target="_blank">شوفي صفحة الحجز</a>
        <form action={logout} style={{ marginTop: 'auto' }}>
          <button className="btn ghost sm">خروج</button>
        </form>
      </nav>
      <main className="main">
        {banner}
        {children}
      </main>
    </div>
  );
}
