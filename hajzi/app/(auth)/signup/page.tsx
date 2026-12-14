import { salonUrlLabel } from '@/lib/urls';
import Link from 'next/link';
import { SignupForm } from '../AuthForms';

// Reads ROOT_DOMAIN at request time, so the link preview matches the live address.
export const dynamic = 'force-dynamic';

export default function SignupPage() {
  return (
    <div className="phone" style={{ padding: '40px 20px' }}>
      <div className="stack" style={{ gap: 20 }}>
        <div className="stack" style={{ gap: 4 }}>
          <h1 style={{ fontSize: 24 }}>جهّزي رابط الحجز لصالونك</h1>
          <p className="muted">تجربة مجانية {process.env.TRIAL_DAYS || 14} يوم، بدون بطاقة.</p>
        </div>
        <SignupForm linkFor={salonUrlLabel('SLUG')} />
        <p className="small muted" style={{ textAlign: 'center' }}>
          عندك حساب؟ <Link href="/login">سجلي دخول</Link>
        </p>
      </div>
    </div>
  );
}
