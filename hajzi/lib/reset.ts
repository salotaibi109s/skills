import crypto from 'node:crypto';
import { db } from './db';

const TTL_MS = 60 * 60 * 1000; // a link works for one hour
const MAX_PER_HOUR = 3;

const hash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

/** New reset token for a salon, or null when it already asked too often in the last hour. */
export function createResetToken(salonId: number): string | null {
  const d = db();
  const now = new Date();
  d.prepare('DELETE FROM password_resets WHERE expires_at < ?').run(new Date(now.getTime() - 24 * 3600 * 1000).toISOString());
  const recent = d
    .prepare('SELECT COUNT(*) AS n FROM password_resets WHERE salon_id = ? AND created_at > ?')
    .get(salonId, new Date(now.getTime() - 3600 * 1000).toISOString()) as { n: number };
  if (recent.n >= MAX_PER_HOUR) return null;
  const token = crypto.randomBytes(32).toString('base64url');
  d.prepare('INSERT INTO password_resets (token_hash, salon_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    hash(token),
    salonId,
    new Date(now.getTime() + TTL_MS).toISOString(),
    now.toISOString()
  );
  return token;
}

/** The salon a token belongs to, if it is unused and not expired. */
export function checkResetToken(token: string): number | null {
  if (!token) return null;
  const row = db()
    .prepare('SELECT salon_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?')
    .get(hash(token), new Date().toISOString()) as { salon_id: number } | undefined;
  return row?.salon_id ?? null;
}

/**
 * Sets the new password if the token is still good. Uses up every open link for the salon
 * and signs out all its sessions, so whoever had the old password is logged out.
 */
export function consumeResetToken(token: string, passwordHash: string): number | null {
  const d = db();
  return d
    .transaction(() => {
      const salonId = checkResetToken(token);
      if (!salonId) return null;
      const now = new Date().toISOString();
      d.prepare('UPDATE salons SET password_hash = ? WHERE id = ?').run(passwordHash, salonId);
      d.prepare('UPDATE password_resets SET used_at = ? WHERE salon_id = ? AND used_at IS NULL').run(now, salonId);
      d.prepare('DELETE FROM sessions WHERE salon_id = ?').run(salonId);
      return salonId;
    })
    .immediate();
}
