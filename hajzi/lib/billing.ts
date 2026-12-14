import { db, lockSalon, tx, type Salon } from './db';
import { appUrl, sendMail } from './mail';
import { createInvoice, fetchInvoice, moyasarEnabled } from './moyasar';
import { addDays, fullDateLabel, todayRiyadh } from './time';

export type SubscriptionPayment = {
  id: number; salon_id: number; moyasar_id: string; amount: number; url: string; status: string;
  expires_at: string; created_at: string; paid_at: string | null; applied_at: string | null; paid_until_after: string | null;
};

/** Monthly price in SAR. */
export const planPrice = () => Number(process.env.PLAN_PRICE || 0);

export const onlineBillingEnabled = () => moyasarEnabled() && planPrice() > 0;

/** The last day the salon can take bookings, whether on trial or paid. */
export function accessEndsOn(s: Salon): string | null {
  if (s.status === 'trial') return s.trial_ends_at;
  if (s.status === 'active') return s.paid_until;
  return null;
}

/**
 * A payment page for one month. Reuses the salon's open invoice when there is one for the
 * current price, so pressing "pay" twice does not leave two unpaid invoices behind.
 */
export async function checkoutUrl(salon: Salon): Promise<string> {
  const amount = planPrice() * 100;
  const now = new Date();
  const open = await db.one<{ url: string }>(
    `SELECT url FROM subscription_payments
     WHERE salon_id = ? AND status = 'initiated' AND amount = ? AND expires_at > ? ORDER BY id DESC LIMIT 1`,
    [salon.id, amount, new Date(now.getTime() + 3600e3).toISOString()]
  );
  if (open) return open.url;

  const expires = addDays(todayRiyadh(), 3);
  const inv = await createInvoice({
    amount,
    description: `اشتراك كُحلة لمدة شهر · ${salon.name}`,
    callbackUrl: `${appUrl()}/api/moyasar/callback`,
    expiresAt: expires,
  });
  await db.run(
    `INSERT INTO subscription_payments (salon_id, moyasar_id, amount, url, status, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [salon.id, inv.id, amount, inv.url, inv.status, `${expires}T23:59:59+03:00`, now.toISOString()]
  );
  return inv.url;
}

/**
 * Asks Moyasar for the invoice's real status. Never trusts what a callback says.
 * When it is paid for the right amount, adds one month, once.
 */
export async function syncPayment(p: SubscriptionPayment): Promise<'applied' | 'paid' | string> {
  if (p.applied_at) return 'paid';
  const inv = await fetchInvoice(p.moyasar_id);
  const paid = inv.status === 'paid' && inv.amount === p.amount && inv.currency === 'SAR';
  if (!paid) {
    if (inv.status !== p.status) await db.run('UPDATE subscription_payments SET status = ? WHERE id = ?', [inv.status, p.id]);
    if (inv.status === 'paid') console.error(`[billing] invoice ${inv.id} paid with unexpected amount ${inv.amount} ${inv.currency}`);
    return inv.status;
  }
  const applied = await tx(async (t) => {
      // Lock the salon, then re-read: a callback and the sweep may race on the same invoice.
      await lockSalon(t, p.salon_id);
      const row = await t.one<{ applied_at: string | null }>('SELECT applied_at FROM subscription_payments WHERE id = ?', [p.id]);
      if (!row || row.applied_at) return false;
      const salon = await t.one<Salon>('SELECT * FROM salons WHERE id = ?', [p.salon_id]);
      if (!salon) return false;
      // Paying early never loses days: the new month starts after the trial or the current period.
      const today = todayRiyadh();
      const from = [today, salon.paid_until ?? '', salon.status === 'trial' ? salon.trial_ends_at ?? '' : ''].sort().at(-1)!;
      const until = (await t.one<{ d: string }>(`SELECT (?::date + interval '1 month')::date AS d`, [from]))!.d;
      await t.run(`UPDATE salons SET status = 'active', paid_until = ? WHERE id = ?`, [until, salon.id]);
      await t.run(`UPDATE subscription_payments SET status = 'paid', paid_at = ?, applied_at = now(), paid_until_after = ? WHERE id = ?`, [
        inv.paid_at ?? new Date().toISOString(),
        until,
        p.id,
      ]);
      return true;
    });
  if (applied) console.log(`[billing] salon ${p.salon_id} paid invoice ${p.moyasar_id}`);
  return applied ? 'applied' : 'paid';
}

/** Re-checks open invoices from the last week (all salons, or one), in case a callback never arrived. */
export async function syncOpenPayments(salonId?: number): Promise<number> {
  if (!moyasarEnabled()) return 0;
  const rows = await db.all<SubscriptionPayment>(
    `SELECT * FROM subscription_payments WHERE applied_at IS NULL AND status = 'initiated' AND created_at > ?
     ${salonId ? 'AND salon_id = ?' : ''} ORDER BY id`,
    [new Date(Date.now() - 7 * 86400e3).toISOString(), ...(salonId ? [salonId] : [])]
  );
  let applied = 0;
  for (const p of rows) {
    try {
      if ((await syncPayment(p)) === 'applied') applied++;
    } catch (e) {
      console.error(`[billing] could not check invoice ${p.moyasar_id}:`, e instanceof Error ? e.message : e);
    }
  }
  return applied;
}

export function paymentByMoyasarId(id: string): Promise<SubscriptionPayment | undefined> {
  return db.one<SubscriptionPayment>('SELECT * FROM subscription_payments WHERE moyasar_id = ?', [id]);
}

export const NOTICE_DAYS = 3;

/** Emails each salon once per period when its trial or subscription ends within NOTICE_DAYS. */
export async function sendRenewalNotices(): Promise<number> {
  if (!onlineBillingEnabled()) return 0;
  const today = todayRiyadh();
  const soon = addDays(today, NOTICE_DAYS);
  const salons = await db.all<Salon>(
    `SELECT * FROM salons WHERE demo = 0 AND
       ((status = 'trial' AND trial_ends_at BETWEEN ? AND ?) OR (status = 'active' AND paid_until BETWEEN ? AND ?))`,
    [today, soon, today, soon]
  );
  let sent = 0;
  for (const s of salons) {
    const ends = accessEndsOn(s)!;
    // Only the server that flips the column sends the email, so two servers never both send it.
    const mine = await db.run('UPDATE salons SET billing_notice_for = ? WHERE id = ? AND billing_notice_for IS DISTINCT FROM ?::date', [ends, s.id, ends]);
    if (mine !== 1) continue;
    const what = s.status === 'trial' ? 'الفترة التجريبية' : 'اشتراكك';
    const day = fullDateLabel(ends);
    const link = `${appUrl()}/dashboard/billing`;
    await sendMail({
      to: s.owner_email,
      subject: `${what} في كُحلة ينتهي ${day}`,
      text: `هلا،\n\n${what} لـ ${s.name} ينتهي يوم ${day}. بعده صفحة الحجز توقف عن استقبال الحجوزات.\nجددي من هنا${planPrice() ? ` (${planPrice()} ر.س بالشهر)` : ''}: ${link}`,
      html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.7;color:#1b1b1f">
<p>هلا،</p>
<p>${what} لـ <b>${escapeHtml(s.name)}</b> ينتهي يوم <b>${day}</b>. بعده صفحة الحجز توقف عن استقبال الحجوزات.</p>
<p><a href="${link}" style="display:inline-block;background:#8E3B6B;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">جددي الاشتراك${planPrice() ? ` (${planPrice()} ر.س بالشهر)` : ''}</a></p>
</div>`,
    });
    sent++;
  }
  return sent;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
