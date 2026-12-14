'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { removePhoto, uploadPhoto } from '../actions';

/** Longest side, in pixels, of the stored photo and of its thumbnail. */
const SIZES = { service: [1200, 480], cover: [1800, 720] } as const;
const MAX_PICK = 25 * 1024 * 1024; // phone photos are big; they are shrunk before upload

/** Draws the picked photo onto a canvas no bigger than `max` and returns it as a JPEG. */
async function resize(file: File, max: number, quality: number): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // transparent PNGs get a white background instead of black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('toBlob'))), 'image/jpeg', quality));
}

/**
 * Picks a photo, shrinks it in the browser (full size and thumbnail), and uploads both.
 * `kind="cover"` is the salon's cover photo; `kind="service"` needs the service id.
 */
export default function PhotoUploader({
  kind, id, current, label, hint, fallback,
}: { kind: 'service' | 'cover'; id?: number; current: string | null; label: string; hint?: string; fallback: React.ReactNode }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [resizing, setResizing] = useState(false);
  const busy = pending || resizing;
  const inputId = `photo-${kind}-${id ?? 'salon'}`;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    setError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('اختاري صورة (JPG أو PNG).');
    if (file.size > MAX_PICK) return setError('الصورة كبيرة حيل. جربي صورة ثانية.');
    const [big, small] = SIZES[kind];
    let full: Blob, thumb: Blob;
    setResizing(true);
    try {
      [full, thumb] = await Promise.all([resize(file, big, 0.84), resize(file, small, 0.8)]);
    } catch {
      return setError('ما قدرنا نقرأ الصورة. جربي صورة JPG أو PNG.');
    } finally {
      setResizing(false);
    }
    const url = URL.createObjectURL(thumb);
    setPreview(url);
    const fd = new FormData();
    fd.set('kind', kind);
    if (id) fd.set('id', String(id));
    fd.set('full', full, 'photo.jpg');
    fd.set('thumb', thumb, 'thumb.jpg');
    start(async () => {
      try {
        const res = await uploadPhoto(fd);
        if (res.error) setError(res.error);
        router.refresh();
      } catch {
        setError('ما انرفعت الصورة. تأكدي من النت وجربي مرة ثانية.');
      } finally {
        setPreview(null);
        URL.revokeObjectURL(url);
      }
    });
  }

  function onRemove() {
    const fd = new FormData();
    fd.set('kind', kind);
    if (id) fd.set('id', String(id));
    setError('');
    start(async () => {
      try {
        const res = await removePhoto(fd);
        if (res?.error) setError(res.error);
        router.refresh();
      } catch {
        setError('ما انشالت الصورة. تأكدي من النت وجربي مرة ثانية.');
      }
    });
  }

  const shown = preview ?? current;
  return (
    <div className={`uploader ${kind}`}>
      <div className="uploader-tile" aria-busy={busy}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown ? <img src={shown} alt="" /> : fallback}
      </div>
      <div className="stack" style={{ gap: 8, flex: '1 1 200px' }}>
      <div className="row" style={{ gap: 8 }}>
        <input id={inputId} type="file" accept="image/*" onChange={onPick} className="vh" disabled={busy} />
        <label htmlFor={inputId} className="btn ghost sm" aria-disabled={busy}>
          {busy ? 'لحظة…' : shown ? 'غيّري الصورة' : label}
        </label>
        {current && !busy && (
          <button type="button" className="btn ghost sm" onClick={onRemove}>شيلي الصورة</button>
        )}
      </div>
      {error ? <div className="alert err small" role="alert">{error}</div> : hint && <span className="small muted">{hint}</span>}
      </div>
    </div>
  );
}
