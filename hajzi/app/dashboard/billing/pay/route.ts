import { NextResponse } from 'next/server';
import { currentSalon } from '@/lib/auth';
import { checkoutUrl, onlineBillingEnabled } from '@/lib/billing';

export const dynamic = 'force-dynamic';

/** Form POST from the billing page: sends the owner to Moyasar's payment page. */
export async function POST(req: Request) {
  const salon = await currentSalon();
  const back = new URL('/dashboard/billing', req.url);
  if (!salon) return NextResponse.redirect(new URL('/login', req.url), 303);
  if (salon.demo) return NextResponse.redirect(back, 303);
  if (!onlineBillingEnabled()) return NextResponse.redirect(back, 303);
  try {
    return NextResponse.redirect(await checkoutUrl(salon), 303);
  } catch (e) {
    console.error('[billing] could not create invoice:', e instanceof Error ? e.message : e);
    back.searchParams.set('err', '1');
    return NextResponse.redirect(back, 303);
  }
}
