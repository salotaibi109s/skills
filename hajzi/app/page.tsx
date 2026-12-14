import Link from 'next/link';

const how = [
  ['سجّلي خدماتك', 'الخدمات والأسعار والموظفات وأوقات الدوام. خمس دقايق وتخلصين.'],
  ['يوصلك تطبيقك', 'باسم صالونك وألوانه. العميلة تضيفه لشاشة جوالها بضغطة، بدون متجر تطبيقات.'],
  ['حطيه في قوقل ماب', 'ينحط في خانة الحجز بملفك على قوقل، وفي بايو إنستقرام والواتساب.'],
];
const features = [
  ['حجز ٢٤ ساعة', 'العميلة تحجز حتى وأنتِ نايمة أو مشغولة.'],
  ['باسم صالونك أنتِ', 'رابط باسمك وألوانك، وعميلاتك ما يشوفن إلا صالونك.'],
  ['تذكير بالواتساب', 'قبل الموعد بيوم توصل العميلة رسالة تذكير تلقائياً، فيها رابط تلغي منه لو ما بتجي.'],
  ['لوحة اليوم', 'مواعيد كل موظفة في شاشة وحدة، وتضيفين مواعيد الاتصالات بعد.'],
  ['بدون تداخل', 'الوقت المحجوز يتقفل، فما ينحجز موعدين فوق بعض.'],
  ['الدفع في الصالون', 'ما فيه عمولات ولا ربط بنكي. العميلة تدفع لك مثل العادة.'],
];

export default function Home() {
  const price = process.env.PLAN_PRICE;
  return (
    <div>
      <header className="wrap row between" style={{ padding: '18px 20px' }}>
        <div className="row" style={{ gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>ح</div>
          <b style={{ fontSize: 19 }}>حجزي</b>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Link className="btn ghost sm" href="/login">دخول</Link>
          <Link className="btn sm" href="/signup">ابدئي مجاناً</Link>
        </div>
      </header>

      <section style={{ background: 'var(--brand-soft)' }}>
        <div className="wrap stack" style={{ padding: '56px 20px', gap: 18, maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(30px, 6vw, 44px)' }}>خلّي عميلاتك يحجزن من قوقل ماب بضغطة</h1>
          <p style={{ fontSize: 18, color: '#4a4650' }}>
            رابط حجز لصالونك يشتغل ٢٤ ساعة: العميلة تختار الخدمة والموظفة والوقت، ويوصلها تأكيد. وأنتِ تشوفين يومك كامل في شاشة وحدة.
          </p>
          <div className="row">
            <Link className="btn" href="/signup">جهّزي رابطك في ٥ دقائق</Link>
            <Link className="btn outline" href="/s/lamsa">شوفي صفحة حجز تجريبية</Link>
          </div>
          <span className="small muted">تجربة مجانية {process.env.TRIAL_DAYS || 14} يوم · بدون بطاقة</span>
        </div>
      </section>

      <section className="wrap stack" style={{ padding: '48px 20px 16px', gap: 18 }}>
        <h2 style={{ fontSize: 28 }}>كيف يشتغل؟</h2>
        <div className="cols">
          {how.map(([t, b], i) => (
            <div key={t} className="card stack" style={{ gap: 6 }}>
              <span style={{ width: 34, height: 34, borderRadius: 17, background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{i + 1}</span>
              <b style={{ fontSize: 18 }}>{t}</b>
              <span className="muted">{b}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap stack" style={{ padding: '32px 20px', gap: 18 }}>
        <h2 style={{ fontSize: 28 }}>وش تحصلين؟</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {features.map(([t, b]) => (
            <div key={t} className="soft stack" style={{ gap: 4 }}>
              <b style={{ fontSize: 17 }}>{t}</b>
              <span className="muted">{b}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ padding: '32px 20px 64px', display: 'flex', justifyContent: 'center' }}>
        <div className="card stack" style={{ maxWidth: 440, width: '100%', textAlign: 'center', border: '2px solid var(--brand)', padding: 28, gap: 12 }}>
          <span className="muted">اشتراك شهري</span>
          <b style={{ fontSize: 38 }}>{price ? `${price} ر.س` : 'السعر عند التواصل'}</b>
          <span className="muted">كل المزايا · موظفات بدون حد · إلغاء في أي وقت</span>
          <Link className="btn" href="/signup">ابدئي التجربة المجانية</Link>
          {process.env.SUPPORT_WHATSAPP && (
            <a className="small" href={`https://wa.me/${process.env.SUPPORT_WHATSAPP}`}>عندك سؤال؟ كلمينا واتساب</a>
          )}
        </div>
      </section>
    </div>
  );
}
