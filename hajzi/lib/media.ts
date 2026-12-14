import { db } from './db';
import { sniffImage } from './logo';

export type MediaKind = 'service' | 'cover';

export const MAX_PHOTO_BYTES = 1536 * 1024; // the browser sends ~200-400 KB; this is the hard cap
export const MAX_THUMB_BYTES = 256 * 1024;

export function getMedia(kind: MediaKind, ownerId: number, salonId: number, thumb: boolean) {
  return db()
    .prepare(`SELECT mime, ${thumb ? 'thumb' : 'data'} AS bytes FROM media WHERE kind = ? AND owner_id = ? AND salon_id = ?`)
    .get(kind, ownerId, salonId) as { mime: string; bytes: Buffer } | undefined;
}

/** Validates both images by their bytes. Returns an error code, or null when stored. */
export function saveMedia(kind: MediaKind, ownerId: number, salonId: number, full: Buffer, thumb: Buffer): 'big' | 'type' | null {
  if (full.length > MAX_PHOTO_BYTES || thumb.length > MAX_THUMB_BYTES) return 'big';
  const mime = sniffImage(full);
  // Both are served with one Content-Type, so they must be the same kind of image.
  if (!mime || sniffImage(thumb) !== mime) return 'type';
  db()
    .prepare(
      `INSERT INTO media (kind, owner_id, salon_id, mime, data, thumb, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(kind, owner_id) DO UPDATE SET mime = excluded.mime, data = excluded.data, thumb = excluded.thumb, updated_at = excluded.updated_at`
    )
    .run(kind, ownerId, salonId, mime, full, thumb);
  return null;
}

export function deleteMedia(kind: MediaKind, ownerId: number, salonId: number) {
  db().prepare('DELETE FROM media WHERE kind = ? AND owner_id = ? AND salon_id = ?').run(kind, ownerId, salonId);
}

/** Public path of a stored photo. The version changes on every upload, so it can be cached for good. */
export function mediaPath(slug: string, key: string): string {
  return `/s/${slug}/media/${key}?v=${Date.now().toString(36)}`;
}

/** Thumbnail variant of a stored photo path (external URLs are returned as they are). */
export function thumbOf(url: string | null): string | null {
  if (!url) return null;
  return url.startsWith('/s/') ? `${url}${url.includes('?') ? '&' : '?'}size=thumb` : url;
}
