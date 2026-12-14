'use client';

import { useState } from 'react';
import { removeLogo, uploadLogo } from '../actions';

const MAX = 1024 * 1024;

export default function LogoUploader({ current, fallback }: { current: string | null; fallback: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setError('');
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    if (!f) return;
    if (!['image/png', 'image/jpeg'].includes(f.type)) {
      setError('الصورة لازم تكون PNG أو JPG.');
      e.target.value = '';
      return;
    }
    if (f.size > MAX) {
      setError('حجم الصورة أكبر من ١ ميقا. صغّريها وجربي مرة ثانية.');
      e.target.value = '';
      return;
    }
    setPreview(URL.createObjectURL(f));
  }

  const shown = preview ?? current;
  return (
    <div className="row" style={{ gap: 16, alignItems: 'center' }}>
      {shown ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shown} alt="الشعار" style={{ width: 72, height: 72, borderRadius: 18, objectFit: 'cover', background: '#fff', border: '1px solid #ece6ea' }} />
      ) : (
        <div aria-hidden="true" style={{ width: 72, height: 72, borderRadius: 18, background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700 }}>
          {fallback}
        </div>
      )}
      <div className="stack" style={{ gap: 8, flex: '1 1 220px' }}>
        <div className="row" style={{ gap: 8 }}>
          <form action={uploadLogo} className="row" style={{ gap: 8 }}>
            <input id="logo" name="logo" type="file" accept="image/png,image/jpeg" onChange={onPick} required className="vh" />
            <label htmlFor="logo" className="btn ghost sm">{current || preview ? 'اختاري صورة ثانية' : 'اختاري صورة'}</label>
            {preview && <button className="btn sm">ارفعي الشعار</button>}
          </form>
          {current && !preview && (
            <form action={removeLogo}>
              <button className="btn ghost sm">شيلي الشعار</button>
            </form>
          )}
        </div>
        {error ? <div className="alert err small" role="alert">{error}</div> : <span className="small muted">صورة مربعة PNG أو JPG، أقل من ١ ميقا. تطلع في صفحة الحجز وأيقونة التطبيق.</span>}
      </div>
    </div>
  );
}
