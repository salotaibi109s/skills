import Link from 'next/link';
import { ForgotForm } from '../AuthForms';

export default function ForgotPage() {
  return (
    <div className="phone" style={{ padding: '40px 20px' }}>
      <div className="stack" style={{ gap: 20 }}>
        <div className="stack" style={{ gap: 4 }}>
          <h1 style={{ fontSize: 24 }}>نسيتي كلمة المرور؟</h1>
          <p className="muted">اكتبي البريد اللي سجلتي فيه، ونرسل لك رابط تحطين منه كلمة مرور جديدة.</p>
        </div>
        <ForgotForm />
        <p className="small muted" style={{ textAlign: 'center' }}>
          تذكرتيها؟ <Link href="/login">سجلي دخول</Link>
        </p>
      </div>
    </div>
  );
}
