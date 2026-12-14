import Link from 'next/link';
import type { Metadata } from 'next';
import { checkResetToken } from '@/lib/reset';
import { ResetForm } from '../AuthForms';

export const dynamic = 'force-dynamic';
// Keep the token in the URL from leaking to other sites through the Referer header.
export const metadata: Metadata = { referrer: 'no-referrer', robots: { index: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const token = (await searchParams).t || '';
  const valid = (await checkResetToken(token)) !== null;
  return (
    <div className="phone" style={{ padding: '40px 20px' }}>
      <div className="stack" style={{ gap: 20 }}>
        <h1 style={{ fontSize: 24 }}>كلمة مرور جديدة</h1>
        {valid ? (
          <ResetForm token={token} />
        ) : (
          <>
            <div className="alert err">الرابط انتهى أو انستخدم قبل. الروابط تشتغل لمدة ساعة ومرة وحدة بس.</div>
            <Link href="/forgot" className="btn block">اطلبي رابط جديد</Link>
          </>
        )}
      </div>
    </div>
  );
}
