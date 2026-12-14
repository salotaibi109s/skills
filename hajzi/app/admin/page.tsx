import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminLogin, isAdmin } from '@/lib/auth';
import { db, type Salon } from '@/lib/db';
import { todayRiyadh } from '@/lib/time';
import { runReminders } from '@/lib/reminders';
import { whatsappConfig } from '@/lib/whatsapp';
import { moyasarEnabled } from '@/lib/moyasar';

export const dynamic = 'force-dynamic';

async function doLogin(fd: FormData) {
  'use server';
  const ok = await adminLogin(String(fd.get('password') || ''));
  redirect(ok ? '/admin' : '/admin?err=1');
}

async function setStatus(fd: FormData) {
  'use server';
  if (!(await isAdmin())) return;
  const id = Number(fd.get('id'));
  const action = String(fd.get('action'));
  if (action === 'activate') {
    // Mark one month paid (extends from the later of today or the current paid-until date).
    db().prepare(`UPDATE salons SET status = 'active', paid_until = date(max(coalesce(paid_until, date('now')), date('now')), '+1 month') WHERE id = ?`).run(id);
  } else if (action === 'trial7') {
    db().prepare(`UPDATE salons SET status = 'trial', trial_ends_at = date(max(coalesce(trial_ends_at, date('now')), date('now')), '+7 day') WHERE id = ?`).run(id);
  } else if (action === 'stop') {
    db().prepare(`UPDATE salons SET status = 'past_due' WHERE id = ?`).run(id);
  }
  revalidatePath('/admin');
}

async function runNow() {
  'use server';
  if (!(await isAdmin())) return;
  const r = await runReminders();
  redirect(`/admin?ran=${r.configured ? `${r.due}-${r.sent}-${r.failed}` : 'off'}`);
}

const LABEL: Record<string, [string, string]> = {
  trial: ['تجربة', 'warn'],
  active: ['نشط', 'ok'],
  past_due: ['متوقف', 'bad'],
  cancelled: ['ملغي', 'bad'],
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ err?: string; ran?: string }> }) {
  if (!process.env.ADMIN_PASSWORD) {
    return <div className="phone" style={{ padding: 40 }}><div className="alert err">حط ADMIN_PASSWORD في ملف ‎.env عشان تفتح لوحة الإدارة.</div></div>;
  }
  if (!(await isAdmin())) {
    const sp = await searchParams;
    return (
      <div className="phone" style={{ padding: '40px 20px' }}>
        <form action={doLogin} className="stack" style={{ gap: 14 }}>
          <h1 style={{ fontSize: 22 }}>لوحة الإدارة</h1>
          <div className="field"><label htmlFor="pw">كلمة المرور</label><input id="pw" name="password" type="password" className="input" required /></div>
          {sp.err && <div className="alert err">كلمة المرور غلط.</div>}
          <button className="btn">دخول</button>
        </form>
      </div>
    );
  }

  const today = todayRiyadh();
  const salons = db()
    .prepare(
      `SELECT s.*, (SELECT COUNT(*) FROM bookings b WHERE b.salon_id = s.id AND b.date >= date('now', 'start of month') AND b.status != 'cancelled') AS month_bookings,
              (SELECT COUNT(*) FROM bookings b WHERE b.salon_id = s.id AND b.reminder_status = 'sent' AND b.reminder_at >= strftime('%Y-%m-01', 'now')) AS month_reminders
       FROM salons s ORDER BY s.created_at DESC`
    )
    .all() as (Salon & { month_bookings: number; month_reminders: number })[];
  const price = Number(process.env.PLAN_PRICE || 0);
  const active = salons.filter((s) => s.status === 'active' && (!s.paid_until || s.paid_until >= today));
  const trials = salons.filter((s) => !s.demo && s.status === 'trial' && (!s.trial_ends_at || s.trial_ends_at >= today));
  const root = process.env.ROOT_DOMAIN || 'hajzi.app';
  const sp = await searchParams;
  const wa = !!whatsappConfig();
  const online = db()
    .prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS total FROM subscription_payments WHERE applied_at >= strftime('%Y-%m-01', 'now')`)
    .get() as { n: number; total: number };
  const reminders = salons.reduce((a, s) => a + s.month_reminders, 0);
  const failedRecent = db()
    .prepare(`SELECT COUNT(*) AS n FROM bookings WHERE reminder_status = 'failed' AND reminder_at >= datetime('now', '-7 day')`)
    .get() as { n: number };

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <div style={{ background: '#1b1b1f', color: '#fff' }}>
        <div className="wrap" style={{ padding: '16px 20px' }}><b>حجزي · لوحة الإدارة</b></div>
      </div>
      <div className="wrap stack" style={{ padding: '24px 20px', gap: 20 }}>
        <div className="row" style={{ gap: 12 }}>
          <div className="card stack" style={{ flex: '1 1 180px', gap: 2 }}><span className="small muted">صالونات مشتركة</span><b style={{ fontSize: 26 }}>{active.length}</b></div>
          <div className="card stack" style={{ flex: '1 1 180px', gap: 2 }}><span className="small muted">دخل الاشتراكات الشهري</span><b style={{ fontSize: 26 }}>{price ? `${active.length * price} ر.س` : '—'}</b></div>
          <div className="card stack" style={{ flex: '1 1 180px', gap: 2 }}><span className="small muted">في الفترة التجريبية</span><b style={{ fontSize: 26 }}>{trials.length}</b></div>
          <div className="card stack" style={{ flex: '1 1 180px', gap: 2 }}><span className="small muted">كل الصالونات</span><b style={{ fontSize: 26 }}>{salons.length}</b></div>
          <div className="card stack" style={{ flex: '1 1 180px', gap: 2 }}><span className="small muted">مدفوعات ميسّر هالشهر</span><b style={{ fontSize: 26 }}>{online.total / 100} ر.س</b><span className="small muted">{online.n} عملية</span></div>
          <div className="card stack" style={{ flex: '1 1 180px', gap: 2 }}><span className="small muted">تذكيرات واتساب هالشهر</span><b style={{ fontSize: 26 }}>{reminders}</b></div>
        </div>
        <section className="card row between" style={{ gap: 12 }}>
          <div className="stack" style={{ gap: 2 }}>
            <b>تذكير الواتساب التلقائي</b>
            <span className="small muted">
              {wa ? 'مربوط. النظام يرسل التذكيرات كل ١٥ دقيقة.' : 'مو مربوط. حط WHATSAPP_TOKEN و WHATSAPP_PHONE_NUMBER_ID (شوف الـ README).'}
              {failedRecent.n > 0 && ` · ${failedRecent.n} رسالة ما انرسلت آخر ٧ أيام (التفاصيل في سجل السيرفر).`}
            </span>
          </div>
          {wa && <form action={runNow}><button className="btn ghost sm">أرسل التذكيرات المستحقة الحين</button></form>}
        </section>
        {sp.ran && (
          <div className={`alert ${sp.ran === 'off' ? 'err' : 'ok'}`}>
            {sp.ran === 'off' ? 'الواتساب مو مربوط.' : (() => { const [d, ok, f] = sp.ran!.split('-'); return `مستحقة: ${d} · انرسلت: ${ok} · فشلت: ${f}`; })()}
          </div>
        )}
        <section className="card stack" style={{ overflowX: 'auto' }}>
          <table className="t" style={{ minWidth: 900 }}>
            <thead>
              <tr><th scope="col">الصالون</th><th scope="col">التواصل</th><th scope="col">الحالة</th><th scope="col">ينتهي</th><th scope="col">حجوزات الشهر</th><th scope="col">تذكيرات الشهر</th><th scope="col">إجراء</th></tr>
            </thead>
            <tbody>
              {salons.map((s) => {
                const ends = s.status === 'trial' ? s.trial_ends_at : s.paid_until;
                const expired = !!ends && ends < today && (s.status === 'trial' || s.status === 'active');
                const [label, tone] = s.demo ? ['تجريبي للعرض', 'gray'] : expired ? ['منتهي', 'bad'] : LABEL[s.status] ?? [s.status, 'gray'];
                return (
                  <tr key={s.id}>
                    <td><b>{s.name}</b><div className="small muted" dir="ltr" style={{ textAlign: 'right' }}><a href={`/s/${s.slug}`}>{s.slug}.{root}</a></div></td>
                    <td className="small"><div dir="ltr" style={{ textAlign: 'right' }}>{s.owner_email}</div><div dir="ltr" style={{ textAlign: 'right' }}>{s.phone}</div></td>
                    <td><span className={`chip ${tone}`}>{label}</span></td>
                    <td className="small">{ends ?? '—'}</td>
                    <td>{s.month_bookings}</td>
                    <td>{s.month_reminders}</td>
                    <td>
                      <div className="row" style={{ gap: 6 }}>
                        <form action={setStatus}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="action" value="activate" /><button className="btn sm">استلمت الدفع (+شهر)</button></form>
                        <form action={setStatus}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="action" value="trial7" /><button className="btn ghost sm">تمديد التجربة ٧ أيام</button></form>
                        <form action={setStatus}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="action" value="stop" /><button className="btn ghost sm">إيقاف</button></form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
        <p className="small muted">
          {moyasarEnabled()
            ? <>الصالونات تدفع الاشتراك بنفسها من صفحة &quot;الاشتراك والدفع&quot; عن طريق ميسّر، ويتفعّل الشهر تلقائياً. زر &quot;استلمت الدفع&quot; للي تدفع بتحويل بنكي.</>
            : <>الاشتراك يُحصَّل يدوياً، وتسجّله هنا بزر &quot;استلمت الدفع&quot;. لتفعيل الدفع عن طريق ميسّر حط MOYASAR_SECRET_KEY (شوف الـ README).</>}
        </p>
      </div>
    </div>
  );
}
