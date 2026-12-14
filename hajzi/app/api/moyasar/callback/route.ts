import { NextResponse } from 'next/server';
import { paymentByMoyasarId, syncOpenPayments, syncPayment } from '@/lib/billing';

export const dynamic = 'force-dynamic';

let lastSweep = 0;

/**
 * Moyasar calls this when an invoice's status changes. The body is only a hint of which
 * invoice to look at: the status is always read back from Moyasar's API with our secret key,
 * so a forged request cannot activate anything.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown> & { data?: Record<string, unknown> };
  const ids = [body.id, body.invoice_id, body.data?.id, body.data?.invoice_id].filter((v): v is string => typeof v === 'string');
  const known = (await Promise.all(ids.map(paymentByMoyasarId))).find(Boolean);
  try {
    if (known) await syncPayment(known);
    else if (Date.now() - lastSweep > 60_000) {
      lastSweep = Date.now();
      await syncOpenPayments();
    }
  } catch (e) {
    console.error('[billing] callback check failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 500 }); // let Moyasar retry
  }
  return NextResponse.json({ ok: true });
}
