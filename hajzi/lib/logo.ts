import { db } from './db';

export const MAX_LOGO_BYTES = 1024 * 1024; // 1 MB

/**
 * Identify an image by its first bytes, not by the browser-supplied type.
 * Only PNG and JPEG: both render in the booking page and in the app icon
 * (the icon renderer cannot read WebP), and SVG is refused because it can carry scripts.
 */
export function sniffImage(buf: Buffer): 'image/png' | 'image/jpeg' | null {
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  return null;
}

export function getLogo(salonId: number): { mime: string; data: Buffer } | undefined {
  return db().prepare('SELECT mime, data FROM salon_logos WHERE salon_id = ?').get(salonId) as { mime: string; data: Buffer } | undefined;
}
