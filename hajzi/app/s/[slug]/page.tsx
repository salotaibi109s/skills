import { notFound } from 'next/navigation';
import type { Metadata, Viewport } from 'next';
import { getSalonBySlug, listServices, listStaff, salonIsOpenForBooking } from '@/lib/db';
import { addDays, dateLabel, dayName, todayRiyadh, weekday, durationLabel } from '@/lib/time';
import BookingForm from './BookingForm';
import { whatsappConfig } from '@/lib/whatsapp';

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = getSalonBySlug(slug);
  if (!s) return {};
  return {
    title: `احجزي موعدك · ${s.name}`,
    description: `احجزي موعدك في ${s.name} أونلاين.`,
    manifest: `/s/${s.slug}/manifest.webmanifest`,
    icons: { icon: `/s/${s.slug}/icon`, apple: `/s/${s.slug}/icon` },
    appleWebApp: { capable: true, title: s.name, statusBarStyle: 'default' },
  };
}

export async function generateViewport({ params }: P): Promise<Viewport> {
  const { slug } = await params;
  const s = getSalonBySlug(slug);
  return { themeColor: s?.color ?? '#8E3B6B' };
}

export const dynamic = 'force-dynamic';

export default async function SalonPage({ params }: P) {
  const { slug } = await params;
  const salon = getSalonBySlug(slug);
  if (!salon) notFound();

  const open = salonIsOpenForBooking(salon);
  const services = listServices(salon.id).map((s) => ({ id: s.id, name: s.name, price: s.price, dur: durationLabel(s.duration_min) }));
  const staff = listStaff(salon.id).map((s) => ({ id: s.id, name: s.name }));
  const openDays = salon.days_open.split(',').map(Number);
  const today = todayRiyadh();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
    .filter((d) => openDays.includes(weekday(d)))
    .map((d) => ({ date: d, wd: dayName(d), num: Number(d.slice(8)), label: dateLabel(d) }));

  return (
    <div className="tenant" style={{ ['--brand' as string]: salon.color }}>
      <div style={{ background: 'var(--brand-soft)' }}>
        <div className="phone row" style={{ padding: '24px 20px 18px', gap: 14 }}>
          {salon.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={salon.logo_url} alt="" style={{ width: 56, height: 56, borderRadius: 16, objectFit: 'cover', background: '#fff' }} />
          ) : (
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700 }}>
              {salon.name.replace(/^(صالون|مشغل)\s+/, '').charAt(0)}
            </div>
          )}
          <div className="stack" style={{ gap: 2 }}>
            <h1 style={{ fontSize: 21 }}>{salon.name}</h1>
            {salon.address && <div className="small muted">{salon.address}</div>}
          </div>
        </div>
      </div>

      <div className="phone" style={{ padding: '18px 20px 40px' }}>
        {!open ? (
          <div className="alert err">الحجز أونلاين متوقف مؤقتاً. تواصلي مع الصالون مباشرة{salon.phone ? `: ${salon.phone}` : '.'}</div>
        ) : services.length === 0 ? (
          <div className="alert err">الصالون ما أضاف خدماته بعد.</div>
        ) : (
          <BookingForm slug={salon.slug} services={services} staff={staff} days={days} reminders={!!salon.wa_reminders && !!whatsappConfig()} />
        )}
      </div>
    </div>
  );
}
