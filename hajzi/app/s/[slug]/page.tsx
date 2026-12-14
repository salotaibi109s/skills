import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { Metadata, Viewport } from 'next';
import { getSalonBySlug, listServices, listStaff, salonIsOpenForBooking, salonIsPaid } from '@/lib/db';
import { addDays, dateLabel, dayName, durationLabel, isValidSaudiMobile, nowMinRiyadh, timeLabel, todayRiyadh, waNumber, weekday } from '@/lib/time';
import { thumbOf } from '@/lib/media';
import { stockPhoto } from '@/lib/stock';
import BookingForm from './BookingForm';
import { whatsappConfig } from '@/lib/whatsapp';
import { appUrl } from '@/lib/mail';

type P = { params: Promise<{ slug: string }> };
// Metadata, viewport and the page each need the salon: one query per request.
const salonBySlug = cache(getSalonBySlug);

type PS = P & { searchParams: Promise<{ service?: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = await salonBySlug(slug);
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
  const s = await salonBySlug(slug);
  return { themeColor: s?.color ?? '#8E3B6B' };
}

export const dynamic = 'force-dynamic';

export default async function SalonPage({ params, searchParams }: PS) {
  const { slug } = await params;
  const salon = await salonBySlug(slug);
  if (!salon) notFound();

  const open = salonIsOpenForBooking(salon);
  // The salon's own photo first, then a library photo that fits the service name, else a drawing.
  const [serviceRows, staffRows] = await Promise.all([listServices(salon.id), listStaff(salon.id)]);
  const services = serviceRows.map((s) => {
    const stock = s.photo_url ? null : stockPhoto(s.name);
    return {
      id: s.id,
      name: s.name,
      price: s.price,
      dur: durationLabel(s.duration_min),
      desc: s.description,
      photo: thumbOf(s.photo_url) ?? stock?.thumb ?? null,
      full: s.photo_url ?? stock?.full ?? null,
    };
  });
  const staff = staffRows.map((s) => ({ id: s.id, name: s.name }));
  const openDays = salon.days_open.split(',').map(Number);
  const today = todayRiyadh();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
    .filter((d) => openDays.includes(weekday(d)))
    .map((d, i) => ({
      date: d,
      wd: d === today ? 'اليوم' : d === addDays(today, 1) ? 'بكرة' : dayName(d),
      num: Number(d.slice(8)),
      month: new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')),
      label: dateLabel(d),
      first: i === 0,
    }));
  const wanted = Number((await searchParams).service);
  const initial = services.find((s) => s.id === wanted)?.id ?? (services.length === 1 ? services[0].id : 0);

  // Open now? Uses the salon's working days and hours in Riyadh time.
  const now = nowMinRiyadh();
  // Closing time can run past midnight (close_min > 1440): then the early hours belong to yesterday's shift.
  const openToday = openDays.includes(weekday(today));
  const openYesterday = openDays.includes(weekday(addDays(today, -1)));
  const openNow =
    (openToday && now >= salon.open_min && now < salon.close_min) || (openYesterday && salon.close_min > 1440 && now < salon.close_min - 1440);
  const hours = `${timeLabel(salon.open_min)} – ${timeLabel(salon.close_min % 1440)}`;
  // Call works with any number; WhatsApp only with a Saudi mobile.
  const mobile = salon.phone && isValidSaudiMobile(salon.phone) ? waNumber(salon.phone) : null;
  const tel = mobile ? `+${mobile}` : salon.phone?.replace(/[^\d+]/g, '') || null;
  const initialLetter = salon.name.replace(/^(صالون|مشغل)\s+/, '').charAt(0);

  return (
    <div className="tenant" style={{ ['--brand' as string]: salon.color }}>
      {salon.demo ? (
        <p className="demo-ribbon">
          صفحة حجز تجريبية من كُحلة، جربي الخطوات والحجز ما ينحفظ. <a href={`${appUrl()}/signup`}>سوّي صفحة لصالونك</a>
        </p>
      ) : null}
      <header className={`hero ${salon.cover_url ? 'has-cover' : ''}`}>
        {salon.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="hero-cover"
            src={salon.cover_url}
            srcSet={`${thumbOf(salon.cover_url)} 720w, ${salon.cover_url} 1800w`}
            sizes="100vw"
            alt=""
            fetchPriority="high"
          />
        )}
        <div className="phone hero-body">
          {salon.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="hero-logo" src={salon.logo_url} alt="" />
          ) : (
            <div className="hero-logo" aria-hidden="true">{initialLetter}</div>
          )}
          <h1>{salon.name}</h1>
          {salon.address && <p className="small muted">{salon.address}</p>}
          <p className="small hero-hours">
            <span className={`dot ${openNow ? 'on' : ''}`} aria-hidden="true" />
            <span style={{ fontWeight: 600 }}>{openNow ? 'مفتوح الحين' : 'مسكّر الحين'}</span>
            <span className="muted">· {hours}</span>
          </p>
          {(tel || salon.address) && (
            <nav className="hero-actions" aria-label="تواصلي مع الصالون">
              {tel && (
                <a className="btn ghost sm" href={`tel:${tel}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
                  اتصال
                </a>
              )}
              {mobile && (
                <a className="btn ghost sm" href={`https://wa.me/${mobile}`} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8.4 19L4 20Z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2Z" /></svg>
                  واتساب
                </a>
              )}
              {salon.address && (
                <a className="btn ghost sm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${salon.name} ${salon.address}`)}`} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                  الموقع
                </a>
              )}
            </nav>
          )}
        </div>
      </header>

      <main className="phone" style={{ padding: '8px 20px 40px' }}>
        {!open ? (
          <div className="alert err">الحجز أونلاين متوقف مؤقتاً. تواصلي مع الصالون مباشرة{salon.phone ? `: ${salon.phone}` : '.'}</div>
        ) : services.length === 0 ? (
          <div className="alert err">الصالون ما أضاف خدماته بعد.</div>
        ) : (
          <BookingForm
            slug={salon.slug}
            services={services}
            staff={staff}
            days={days}
            initialService={initial}
            reminders={!!salon.wa_reminders && salonIsPaid(salon) && !!whatsappConfig()}
          />
        )}
      </main>
    </div>
  );
}
