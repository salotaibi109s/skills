import Link from 'next/link';
import { whatsappConfig } from '@/lib/whatsapp';
import { supportWhatsapp } from '@/lib/support';

// Price, trial and support number come from the server's environment at request time.
export const dynamic = 'force-dynamic';

const photos = [
  ['01-haircut.jpg', 'قص وتصفيف'],
  ['02-hair-color.jpg', 'صبغة'],
  ['20-manicure.jpg', 'مناكير'],
  ['16-makeup.jpg', 'مكياج سهرة'],
  ['10-henna.jpg', 'نقش حناء'],
  ['17-facial-device.jpg', 'تنظيف بشرة'],
  ['09-bridal-beauty.jpg', 'باقة العروس'],
  ['13-moroccan-bath.jpg', 'حمام مغربي'],
];

const tiles = [
  { big: '٢٤ ساعة', body: 'الحجز مفتوح حتى وأنتِ مشغولة مع عميلة أو نايمة.', tone: 'plum' },
  { big: 'باسمك أنتِ', body: 'رابط باسم صالونك وشعاره ولونه. عميلاتك ما يشوفن إلا صالونك.', tone: 'light' },
  { big: 'بدون تداخل', body: 'الوقت اللي ينحجز يتقفل على طول، فما يصير موعدين فوق بعض.', tone: 'light' },
  { big: 'صفر عمولة', body: 'اشتراك شهري بس. ما ناخذ شي من حجوزاتك.', tone: 'dark' },
  { big: 'الدفع عندك', body: 'العميلة تدفع في الصالون مثل العادة، بدون ربط بنكي.', tone: 'light' },
  { big: 'بدون تطبيق', body: 'العميلة تضيف صفحة صالونك لشاشة جوالها بضغطة.', tone: 'rose' },
];

const steps = [
  ['سجّلي خدماتك', 'الخدمات والأسعار والموظفات وأوقات الدوام.'],
  ['انسخي رابطك', 'حطيه في قوقل ماب وبايو الانستقرام والواتساب.'],
  ['استقبلي الحجوزات', 'كل حجز يطلع في لوحتك، والتذكير يروح لحاله.'],
];

export default function Home() {
  const price = process.env.PLAN_PRICE;
  const trial = process.env.TRIAL_DAYS || 14;
  const wa = supportWhatsapp()?.digits;
  const remindersLive = !!whatsappConfig();
  return (
    <div className="lp">
      <nav className="lp-nav">
        <div className="lp-in">
          <Link href="/" className="lp-mark">كُحلة</Link>
          <div className="lp-links">
            <a href="#features">المزايا</a>
            <a href="#price">{price ? 'السعر' : 'الاشتراك'}</a>
            <Link href="/login">دخول</Link>
            <Link className="lp-btn sm" href="/signup">ابدئي مجاناً</Link>
          </div>
        </div>
      </nav>

      <header className="lp-hero">
        <h1>صالونك.<br />مفتوح للحجز ٢٤ ساعة.</h1>
        <p className="lp-lead">صفحة حجز باسم صالونك، فيها صور خدماتك وأوقاتك الفاضية. العميلة تحجز من قوقل ماب أو الانستقرام في دقيقة.</p>
        <div className="lp-cta">
          <Link className="lp-btn" href="/signup">ابدئي مجاناً</Link>
          <Link className="lp-more" href="/s/lamsa">شوفي صفحة حجز حية</Link>
        </div>
        <span className="lp-note">تجربة مجانية {trial} يوم · بدون بطاقة</span>
        <div className="lp-stage">
          <figure className="lp-phone back">
            <img src="/images/landing/slots.jpg" alt="اختيار اليوم والوقت في صفحة الحجز" width={640} height={1385} loading="lazy" />
          </figure>
          <figure className="lp-phone front">
            <img src="/images/landing/book.jpg" alt="صفحة حجز صالون فيها صور الخدمات والأسعار" width={640} height={1385} fetchPriority="high" />
          </figure>
        </div>
        <span className="lp-demo">الصور من صالون لمسة، صالون تجريبي.</span>
      </header>

      <section className="lp-band dark">
        <div className="lp-split">
          <div className="lp-copy">
            <h2>تذكير واتساب.<br />يوصل لحاله.</h2>
            <p>قبل الموعد بيوم توصل العميلة رسالة فيها اسم صالونك ووقت موعدها، ورابط تلغي منه لو ما بتجي. وأنتِ ما تضغطين شي.</p>
            <span className="lp-note">{remindersLive ? 'متوفر مع الاشتراك الشهري.' : 'قريباً، مع الاشتراك الشهري.'}</span>
            <ul className="lp-facts">
              <li><b>قبل بيوم</b><span>وقت الرسالة</span></li>
              <li><b>تلقائي</b><span>بدون أي ضغطة منك</span></li>
              <li><b>رابط إلغاء</b><span>يفضى الوقت لغيرها</span></li>
            </ul>
          </div>
          <div className="lp-chat" aria-label="مثال على رسالة التذكير">
            <div className="lp-chat-top"><span className="lp-av">ت</span><b>تذكير المواعيد</b></div>
            <div className="lp-chat-body">
              <p className="lp-bubble">
                هلا نورة،<br />
                نذكّرك بموعدك في صالون لمسة يوم الثلاثاء، 15 ديسمبر الساعة 4:30 م (قص وتصفيف).<br />
                تفاصيل الموعد أو إلغاؤه من هنا:<br />
                <span className="lp-link">lamsa.kohla.app/b/k3Xq9aB2</span><br />
                ننتظرك 🌸
                <small>9:00 ص</small>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-band warm">
        <div className="lp-head">
          <h2>كل خدمة.<br />بصورتها.</h2>
          <p>ارفعي صور شغلك من جوالك. وإذا ما عندك صور للحين، كُحلة تحط لكل خدمة صورة جاهزة من أول يوم.</p>
        </div>
        <ul className="lp-photos">
          {photos.map(([f, n]) => (
            <li key={f}>
              <img src={`/images/services/thumb/${f}`} alt={n} width={512} height={384} loading="lazy" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="lp-band grey">
        <div className="lp-head">
          <h2>يومك كامل.<br />في شاشة وحدة.</h2>
          <p>مواعيد كل موظفة، والدخل المتوقع، ومين وصلها التذكير. وتضيفين مواعيد الاتصالات بنفسك.</p>
        </div>
        <figure className="lp-laptop">
          <div className="lp-screen">
            <img src="/images/landing/dash.jpg" alt="لوحة مواعيد اليوم لصاحبة الصالون" width={1600} height={1000} loading="lazy" />
          </div>
          <div className="lp-base" />
        </figure>
      </section>

      <section className="lp-band" id="features">
        <div className="lp-head">
          <h2>كل اللي يحتاجه صالونك.</h2>
        </div>
        <div className="lp-bento">
          {tiles.map((t) => (
            <div key={t.big} className={`lp-tile ${t.tone}`}>
              <b>{t.big}</b>
              <p>{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-band grey">
        <div className="lp-head">
          <h2>جاهز في خمس دقايق.</h2>
        </div>
        <ol className="lp-steps">
          {steps.map(([t, b]) => (
            <li key={t}><b>{t}</b><span>{b}</span></li>
          ))}
        </ol>
      </section>

      <section className="lp-band plum" id="price">
        <div className="lp-price">
          <h2>اشتراك واحد.<br />كل شي داخل.</h2>
          {price ? (
            <div className="lp-amount"><b>{price}</b><span>ر.س في الشهر</span></div>
          ) : (
            <div className="lp-amount"><b className="ask">جربي {trial} يوم مجاناً</b><span>وبعدها نتفق معك على الاشتراك</span></div>
          )}
          <p>موظفات بدون حد · تذكير واتساب · صور الخدمات · بدون عمولة · إلغاء في أي وقت</p>
          <div className="lp-cta">
            <Link className="lp-btn light" href="/signup">ابدئي تجربة {trial} يوم</Link>
            {wa && <a className="lp-more light" href={`https://wa.me/${wa}`}>عندك سؤال؟ كلمينا واتساب</a>}
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <div className="lp-in">
          <b>كُحلة</b>
          <div className="lp-links">
            <Link href="/signup">ابدئي مجاناً</Link>
            <Link href="/login">دخول</Link>
            <Link href="/s/lamsa">صفحة حجز تجريبية</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
