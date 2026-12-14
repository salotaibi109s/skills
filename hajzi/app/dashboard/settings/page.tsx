import { requireSalon } from '@/lib/auth';
import { listServices, listStaff, salonIsPaid } from '@/lib/db';
import { ALL_DAY_NAMES, durationLabel, hhmm } from '@/lib/time';
import { addService, addStaff, saveSalon, setReminders, toggleService, toggleStaff, updateService } from '../actions';
import { whatsappConfig } from '@/lib/whatsapp';
import LogoUploader from './LogoUploader';
import PhotoUploader from './PhotoUploader';
import ServiceArt from '@/app/ServiceArt';
import { thumbOf } from '@/lib/media';
import { stockPhoto } from '@/lib/stock';

const LOGO_MSG: Record<string, [string, 'ok' | 'err']> = {
  ok: ['انرفع الشعار. صار يطلع في صفحة الحجز وأيقونة التطبيق.', 'ok'],
  removed: ['انشال الشعار.', 'ok'],
  big: ['حجم الصورة أكبر من ١ ميقا. صغّريها وجربي مرة ثانية.', 'err'],
  type: ['الصورة لازم تكون PNG أو JPG.', 'err'],
  empty: ['اختاري صورة أول.', 'err'],
};

const SWATCHES = ['#8E3B6B', '#1F5F8B', '#1F6B52', '#A14A2A', '#2B2B30', '#B03A5B'];

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; welcome?: string; logo?: string }> }) {
  const salon = await requireSalon();
  const sp = await searchParams;
  const [services, staff] = await Promise.all([listServices(salon.id, false), listStaff(salon.id, false)]);
  const openDays = salon.days_open.split(',').map(Number);

  return (
    <>
      {sp.welcome && (
        <div className="alert ok">هلا وغلا! ثلاث خطوات وتصير صفحتك جاهزة: لون الصالون وأوقات الدوام، ثم الخدمات، ثم الموظفات.</div>
      )}
      {sp.saved && <div className="alert ok">انحفظت التغييرات.</div>}
      {sp.logo && LOGO_MSG[sp.logo] && <div className={`alert ${LOGO_MSG[sp.logo][1]}`} role="status">{LOGO_MSG[sp.logo][0]}</div>}

      <section className="card stack" style={{ gap: 14 }}>
        <h2 style={{ fontSize: 18 }}>الصالون وهويته</h2>
        <div className="field">
          <span style={{ fontSize: 14, fontWeight: 600 }}>الشعار</span>
          <LogoUploader current={salon.logo_url} fallback={salon.name.replace(/^(صالون|مشغل)\s+/, '').charAt(0)} />
        </div>
        <div className="field">
          <span style={{ fontSize: 14, fontWeight: 600 }}>صورة الغلاف</span>
          <PhotoUploader
            kind="cover"
            current={thumbOf(salon.cover_url)}
            label="اختاري صورة الغلاف"
            hint="صورة عريضة للصالون من الداخل أو لشغلكم. تطلع فوق صفحة الحجز."
            fallback={<div className="cover-empty" aria-hidden="true" />}
          />
        </div>
        <form action={saveSalon} className="stack" style={{ gap: 14 }}>
          <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <div className="field" style={{ flex: '1 1 220px' }}>
              <label htmlFor="name">اسم الصالون</label>
              <input id="name" name="name" className="input" defaultValue={salon.name} required />
            </div>
            <div className="field" style={{ flex: '1 1 220px' }}>
              <label htmlFor="address">العنوان</label>
              <input id="address" name="address" className="input" defaultValue={salon.address ?? ''} placeholder="الرياض · حي النرجس" />
            </div>
            <div className="field" style={{ flex: '1 1 160px' }}>
              <label htmlFor="phone">جوال الصالون</label>
              <input id="phone" name="phone" className="input" dir="ltr" defaultValue={salon.phone ?? ''} />
            </div>
          </div>
          <fieldset className="field" style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>لون التطبيق</legend>
            <div className="row" style={{ gap: 10 }}>
              {SWATCHES.map((c) => (
                <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                  <input type="radio" name="color" value={c} defaultChecked={salon.color.toLowerCase() === c.toLowerCase()} />
                  <span style={{ width: 32, height: 32, borderRadius: 16, background: c, display: 'inline-block' }} aria-label={c} />
                </label>
              ))}
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="radio" name="color" value={salon.color} defaultChecked={!SWATCHES.some((c) => c.toLowerCase() === salon.color.toLowerCase())} />
                <span className="small muted">اللون الحالي</span>
              </label>
            </div>
          </fieldset>
          <div className="row" style={{ gap: 12 }}>
            <div className="field" style={{ flex: '1 1 120px' }}>
              <label htmlFor="open">يفتح</label>
              <input id="open" name="open" type="time" className="input" defaultValue={hhmm(salon.open_min)} />
            </div>
            <div className="field" style={{ flex: '1 1 120px' }}>
              <label htmlFor="close">يسكّر</label>
              <input id="close" name="close" type="time" className="input" defaultValue={hhmm(salon.close_min)} />
            </div>
            <div className="field" style={{ flex: '1 1 120px' }}>
              <label htmlFor="step">الفاصل بين المواعيد</label>
              <select id="step" name="step" className="input" defaultValue={salon.slot_step}>
                {[15, 20, 30, 60].map((m) => <option key={m} value={m}>{m} دقيقة</option>)}
              </select>
            </div>
          </div>
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>أيام الدوام</legend>
            <div className="row" style={{ gap: 12 }}>
              {ALL_DAY_NAMES.map((d, i) => (
                <label key={i} className="row" style={{ gap: 4 }}>
                  <input type="checkbox" name="days" value={i} defaultChecked={openDays.includes(i)} /> {d}
                </label>
              ))}
            </div>
          </fieldset>
          <div><button className="btn">احفظي</button></div>
        </form>
      </section>

      {whatsappConfig() && (
        <section className="card stack" style={{ gap: 10 }}>
          <div className="row between">
            <h2 style={{ fontSize: 18 }}>تذكير الواتساب التلقائي</h2>
            <span className={`chip ${salon.wa_reminders && salonIsPaid(salon) ? 'ok' : 'gray'}`}>{!salonIsPaid(salon) ? 'مع الاشتراك' : salon.wa_reminders ? 'شغّال' : 'متوقف'}</span>
          </div>
          <p className="small muted">
            قبل الموعد بيوم، توصل العميلة رسالة واتساب فيها اسم الصالون والخدمة والوقت، ورابط تلغي منه لو ما بتجي. ما توصل للي حجزت قبل موعدها بأقل من ٦ ساعات، ولا للي شالت علامة التذكير وهي تحجز.
          </p>
          {salonIsPaid(salon) ? (
            <form action={setReminders}>
              <input type="hidden" name="on" value={salon.wa_reminders ? '0' : '1'} />
              <button className={`btn sm ${salon.wa_reminders ? 'ghost' : ''}`}>{salon.wa_reminders ? 'أوقفي التذكير' : 'شغّلي التذكير'}</button>
            </form>
          ) : (
            <p className="small" style={{ fontWeight: 600 }}>التذكير التلقائي يشتغل بعد ما تشتركين. خلال الفترة التجريبية ذكّري عميلاتك من زر الواتساب جنب كل موعد.</p>
          )}
        </section>
      )}

      <section className="card stack" style={{ gap: 14 }}>
        <h2 style={{ fontSize: 18 }}>الخدمات والأسعار</h2>
        <p className="small muted">صورة حقيقية لكل خدمة تفرق كثير مع العميلة وهي تختار. لين ترفعين صورة شغلكم، تطلع صورة جاهزة من مكتبة كُحلة حسب اسم الخدمة، أو رسم بلون الصالون لو ما لقينا صورة تناسبها.</p>
        {services.length === 0 && <p className="muted">أضيفي أول خدمة تحت.</p>}
        <ul className="svc-admin">
          {services.map((s) => {
            const stock = s.photo_url ? null : stockPhoto(s.name);
            return (
            <li key={s.id} id={`svc-${s.id}`} className={s.active ? '' : 'off'}>
              <PhotoUploader
                kind="service"
                id={s.id}
                current={thumbOf(s.photo_url)}
                label="ارفعي صورتكم"
                hint={stock ? 'صورة مؤقتة من مكتبة كُحلة' : undefined}
                // eslint-disable-next-line @next/next/no-img-element
                fallback={stock ? <img src={stock.thumb} alt="" /> : <ServiceArt name={s.name} />}
              />
              <div className="svc-admin-info">
                <div className="row between" style={{ gap: 8 }}>
                  <strong>{s.name}</strong>
                  {!s.active && <span className="chip gray">مخفية</span>}
                </div>
                <span className="small muted">{durationLabel(s.duration_min)} · {s.price} ر.س</span>
                {s.description && <span className="small">{s.description}</span>}
                <details>
                  <summary className="small">تعديل الخدمة</summary>
                  <form action={updateService} className="stack" style={{ gap: 10, marginTop: 10 }}>
                    <input type="hidden" name="id" value={s.id} />
                    <div className="row" style={{ gap: 10, alignItems: 'flex-end' }}>
                      <div className="field" style={{ flex: '2 1 180px' }}><label htmlFor={`n-${s.id}`}>الاسم</label><input id={`n-${s.id}`} name="name" className="input" defaultValue={s.name} required maxLength={60} /></div>
                      <div className="field" style={{ flex: '1 1 90px' }}><label htmlFor={`d-${s.id}`}>المدة (دقيقة)</label><input id={`d-${s.id}`} name="duration" type="number" min={10} max={600} step={5} className="input" defaultValue={s.duration_min} /></div>
                      <div className="field" style={{ flex: '1 1 90px' }}><label htmlFor={`p-${s.id}`}>السعر (ر.س)</label><input id={`p-${s.id}`} name="price" type="number" min={0} className="input" defaultValue={s.price} /></div>
                    </div>
                    <div className="field"><label htmlFor={`ds-${s.id}`}>وصف قصير (اختياري)</label><textarea id={`ds-${s.id}`} name="description" className="input" rows={2} maxLength={160} defaultValue={s.description ?? ''} placeholder="مثل: يشمل غسيل وسشوار" /></div>
                    <div><button className="btn sm">احفظي</button></div>
                  </form>
                  <form action={toggleService} style={{ marginTop: 10 }}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="btn ghost sm">{s.active ? 'أخفي الخدمة من صفحة الحجز' : 'أظهري الخدمة في صفحة الحجز'}</button>
                  </form>
                </details>
              </div>
            </li>
            );
          })}
        </ul>
        <form action={addService} className="row" style={{ alignItems: 'flex-end', gap: 10 }}>
          <div className="field" style={{ flex: '2 1 200px' }}><label htmlFor="s-name">خدمة جديدة</label><input id="s-name" name="name" className="input" required placeholder="مثل: سشوار" /></div>
          <div className="field" style={{ flex: '1 1 110px' }}><label htmlFor="s-dur">المدة (دقيقة)</label><input id="s-dur" name="duration" type="number" min={10} step={5} className="input" defaultValue={30} /></div>
          <div className="field" style={{ flex: '1 1 110px' }}><label htmlFor="s-price">السعر (ر.س)</label><input id="s-price" name="price" type="number" min={0} className="input" defaultValue={100} /></div>
          <div className="field" style={{ flex: '3 1 260px' }}><label htmlFor="s-desc">وصف قصير (اختياري)</label><input id="s-desc" name="description" className="input" maxLength={160} placeholder="مثل: يشمل غسيل وسشوار" /></div>
          <button className="btn">إضافة</button>
        </form>
      </section>

      <section className="card stack" style={{ gap: 14 }}>
        <h2 style={{ fontSize: 18 }}>الموظفات</h2>
        <p className="small muted">لو ما أضفتي موظفات، الصالون ينحجز كأنه كرسي واحد.</p>
        <div className="row" style={{ gap: 8 }}>
          {staff.map((p) => (
            <form key={p.id} action={toggleStaff} className="row" style={{ gap: 6, background: 'var(--bg)', borderRadius: 12, padding: '6px 10px', opacity: p.active ? 1 : 0.5 }}>
              <input type="hidden" name="id" value={p.id} />
              <span>{p.name}</span>
              <button className="btn ghost sm">{p.active ? 'إيقاف' : 'تفعيل'}</button>
            </form>
          ))}
        </div>
        <form action={addStaff} className="row" style={{ alignItems: 'flex-end', gap: 10 }}>
          <div className="field" style={{ flex: '1 1 200px' }}><label htmlFor="st-name">موظفة جديدة</label><input id="st-name" name="name" className="input" required /></div>
          <button className="btn">إضافة</button>
        </form>
      </section>
    </>
  );
}
