import QRCode from 'qrcode';
import { requireSalon } from '@/lib/auth';
import CopyButton from './CopyButton';

export default async function Share() {
  const salon = await requireSalon();
  const root = process.env.ROOT_DOMAIN || 'hajzi.app';
  const url = `https://${salon.slug}.${root}`;
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 320, color: { dark: '#1b1b1f', light: '#ffffff' } });

  const steps = [
    ['افتحي ملف نشاطك في قوقل', 'من تطبيق قوقل ماب بحسابك كصاحبة المحل، أو ابحثي في قوقل عن اسم صالونك.'],
    ['اختاري "الحجز"', 'من الخريطة: تعديل الملف ثم الحجز. من البحث: اضغطي الحجز مباشرة.'],
    ['اضغطي "إضافة رابط"', `والصقي رابطك ${url}`],
    ['احفظي', 'ولو عندك أكثر من رابط حجز، خلي رابطك هو الرابط المفضّل. قوقل يراجع الرابط قبل ما يظهر وممكن ياخذ وقت.'],
  ];

  return (
    <>
      <h1 style={{ fontSize: 24 }}>رابط الحجز</h1>
      <div className="cols">
        <section className="card stack" style={{ gap: 14 }}>
          <div dir="ltr" style={{ background: 'var(--brand-soft)', borderRadius: 12, padding: 14, fontSize: 17, fontWeight: 600, textAlign: 'center', color: 'var(--brand)', wordBreak: 'break-all' }}>{url}</div>
          <div className="row" style={{ gap: 8 }}>
            <CopyButton text={url} />
            <a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`احجزي موعدك في ${salon.name} من هنا: ${url}`)}`}>شاركيه بالواتساب</a>
          </div>
          <p className="small muted">حطيه بعد في بايو إنستقرام وسناب، وفي الرد التلقائي على الواتساب.</p>
          <div className="stack" style={{ alignItems: 'center', gap: 6 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`باركود رابط ${salon.name}`} width={220} height={220} />
            <a className="btn ghost sm" href={qr} download={`${salon.slug}-qr.png`}>تحميل الباركود للطباعة</a>
          </div>
        </section>
        <section className="card stack" style={{ gap: 14 }}>
          <h2 style={{ fontSize: 18 }}>حطيه في قوقل ماب</h2>
          <p className="small muted">يطلع للي يبحث عن صالونك زر حجز في ملفك على الخريطة، ويوديه لصفحتك على طول.</p>
          {steps.map(([t, b], i) => (
            <div key={i} className="row" style={{ alignItems: 'flex-start', gap: 12, flexWrap: 'nowrap' }}>
              <span style={{ flex: '0 0 28px', height: 28, borderRadius: 14, background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{i + 1}</span>
              <div className="stack" style={{ gap: 2 }}>
                <b>{t}</b>
                <span className="small muted" style={{ wordBreak: 'break-word' }}>{b}</span>
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
