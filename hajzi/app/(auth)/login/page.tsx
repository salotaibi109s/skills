import Link from 'next/link';
import { LoginForm } from '../AuthForms';

export default function LoginPage() {
  return (
    <div className="phone" style={{ padding: '40px 20px' }}>
      <div className="stack" style={{ gap: 20 }}>
        <h1 style={{ fontSize: 24 }}>دخول صاحبة الصالون</h1>
        <LoginForm />
        <p className="small muted" style={{ textAlign: 'center' }}>
          ما عندك حساب؟ <Link href="/signup">سجلي مجاناً</Link>
        </p>
      </div>
    </div>
  );
}
