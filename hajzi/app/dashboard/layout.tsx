import Link from 'next/link';
import { requireSalon } from '@/lib/auth';
import { logout } from '../(auth)/actions';
import { todayRiyadh } from '@/lib/time';

export const dynamic = 'force-dynamic';

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const salon = await requireSalon();
  const today = todayRiyadh();
  let banner: React.ReactNode = null;
  if (salon.status === 'trial' && salon.trial_ends_at) {
    const daysLeft = Math.ceil((Date.parse(salon.trial_ends_at) - Date.parse(today)) / 86400000);
    banner =
      daysLeft >= 0 ? (
        <div className="alert ok">الفترة التجريبية: باقي {daysLeft} يوم. للاشتراك تواصلي معنا {process.env.SUPPORT_WHATSAPP ? `واتساب ${process.env.SUPPORT_WHATSAPP}` : ''}</div>
      ) : (
        <div className="alert err">انتهت الفترة التجريبية وصفحة الحجز متوقفة. اشتركي عشان ترجع تشتغل.</div>
      );
  } else if (salon.status === 'past_due' || salon.status === 'cancelled') {
    banner = <div className="alert err">الاشتراك متوقف وصفحة الحجز ما تستقبل حجوزات. تواصلي معنا لتجديده.</div>;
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
