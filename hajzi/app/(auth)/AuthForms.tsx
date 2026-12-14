'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { login, requestPasswordReset, resetPassword, signup } from './actions';

export function SignupForm({ rootDomain }: { rootDomain: string }) {
  const [state, action, pending] = useActionState(signup, { error: '' });
  const [slug, setSlug] = useState('');
  return (
    <form action={action} className="stack" style={{ gap: 14 }}>
      <div className="field">
        <label htmlFor="name">اسم الصالون</label>
        <input id="name" name="name" defaultValue={state.values?.name} className="input" required placeholder="صالون لمسة" />
      </div>
      <div className="field">
        <label htmlFor="slug">رابط صالونك</label>
        <input
          id="slug" name="slug" className="input" required dir="ltr" style={{ textAlign: 'left' }} placeholder="lamsa"
          value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
        />
        <span className="small muted" dir="ltr" style={{ textAlign: 'right' }}>{(slug || 'lamsa') + '.' + rootDomain}</span>
      </div>
      <div className="field">
        <label htmlFor="phone">جوال الصالون</label>
        <input id="phone" name="phone" defaultValue={state.values?.phone} className="input" inputMode="tel" dir="ltr" style={{ textAlign: 'left' }} placeholder="05xxxxxxxx" />
      </div>
      <div className="field">
        <label htmlFor="email">البريد الإلكتروني</label>
        <input id="email" name="email" defaultValue={state.values?.email} type="email" className="input" required dir="ltr" style={{ textAlign: 'left' }} autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="password">كلمة المرور</label>
        <input id="password" name="password" type="password" className="input" required minLength={8} autoComplete="new-password" />
      </div>
      {state.error && <div className="alert err" role="alert">{state.error}</div>}
      <button className="btn block" disabled={pending}>{pending ? 'لحظة…' : 'سجلي وجربي مجاناً'}</button>
    </form>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: '' });
  return (
    <form action={action} className="stack" style={{ gap: 14 }}>
      <div className="field">
        <label htmlFor="email">البريد الإلكتروني</label>
        <input id="email" name="email" defaultValue={state.values?.email} type="email" className="input" required dir="ltr" style={{ textAlign: 'left' }} autoComplete="email" />
      </div>
      <div className="field">
        <div className="row between">
          <label htmlFor="password">كلمة المرور</label>
          <Link href="/forgot" className="small">نسيتي كلمة المرور؟</Link>
        </div>
        <input id="password" name="password" type="password" className="input" required autoComplete="current-password" />
      </div>
      {state.error && <div className="alert err" role="alert">{state.error}</div>}
      <button className="btn block" disabled={pending}>{pending ? 'لحظة…' : 'دخول'}</button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, { error: '' });
  if (state.sent) {
    return (
      <div className="alert ok" role="status">
        إذا البريد هذا مسجّل عندنا، بيوصلك عليه رابط لتغيير كلمة المرور خلال دقايق. شيكي على مجلد الرسائل غير المرغوبة (Spam) لو ما لقيتيه.
      </div>
    );
  }
  return (
    <form action={action} className="stack" style={{ gap: 14 }}>
      <div className="field">
        <label htmlFor="email">البريد الإلكتروني</label>
        <input id="email" name="email" defaultValue={state.values?.email} type="email" className="input" required dir="ltr" style={{ textAlign: 'left' }} autoComplete="email" />
      </div>
      {state.error && <div className="alert err" role="alert">{state.error}</div>}
      <button className="btn block" disabled={pending}>{pending ? 'لحظة…' : 'أرسلي لي الرابط'}</button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, { error: '' });
  return (
    <form action={action} className="stack" style={{ gap: 14 }}>
      <input type="hidden" name="token" value={token} />
      <div className="field">
        <label htmlFor="password">كلمة المرور الجديدة</label>
        <input id="password" name="password" type="password" className="input" required minLength={8} autoComplete="new-password" />
      </div>
      <div className="field">
        <label htmlFor="confirm">أعيدي كتابتها</label>
        <input id="confirm" name="confirm" type="password" className="input" required minLength={8} autoComplete="new-password" />
      </div>
      {state.error && <div className="alert err" role="alert">{state.error}</div>}
      <button className="btn block" disabled={pending}>{pending ? 'لحظة…' : 'احفظي كلمة المرور'}</button>
    </form>
  );
}
