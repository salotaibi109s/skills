import crypto from 'node:crypto';
import { db, lockSalon, tx } from './db';

const TTL_MS = 60 * 60 * 1000; // a link works for one hour
const MAX_PER_HOUR = 3;

const hash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

/** New reset token for a salon, or null when it already asked too often in the last hour. */
export async function createResetToken(salonId: number): Promise<string | null> {
  const now = new Date();
  await db.run('DELETE FROM password_resets WHERE expires_at < ?', [new Date(now.getTime() - 24 * 3600 * 1000).toISOString()]);
  // Count and insert under the salon's lock, so parallel requests can't get past the limit.
  return tx(async (t) => {
    await lockSalon(t, salonId);
    const recent = await t.one<{ n: number }>('SELECT COUNT(*) AS n FROM password_resets WHERE salon_id = ? AND created_at > ?', [
      salonId,
      new Date(now.getTime() - 3600 * 1000).toISOString(),
    ]);
    if (recent!.n >= MAX_PER_HOUR) return null;
    const token = crypto.randomBytes(32).toString('base64url');
    await t.run('INSERT INTO password_resets (token_hash, salon_id, expires_at, created_at) VALUES (?, ?, ?, ?)', [
      hash(token),
      salonId,
      new Date(now.getTime() + TTL_MS).toISOString(),
      now.toISOString(),
    ]);
    return token;
  });
}

/** The salon a token belongs to, if it is unused and not expired. */
export async function checkResetToken(token: string): Promise<number | null> {
  if (!token) return null;
  const row = await db.one<{ salon_id: number }>(
    'SELECT salon_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > now()',
    [hash(token)]
  );
  return row?.salon_id ?? null;
}

/**
 * Sets the new password if the token is still good. Uses up every open link for the salon
 * and signs out all its sessions, so whoever had the old password is logged out.
 */
export function consumeResetToken(token: string, passwordHash: string): Promise<number | null> {
  if (!token) return Promise.resolve(null);
  return tx(async (t) => {
    // Marking the token used is the check: only one request can flip it.
    const row = await t.one<{ salon_id: number }>(
      'UPDATE password_resets SET used_at = now() WHERE token_hash = ? AND used_at IS NULL AND expires_at > now() RETURNING salon_id',
      [hash(token)]
    );
    if (!row) return null;
    await t.run('UPDATE salons SET password_hash = ? WHERE id = ?', [passwordHash, row.salon_id]);
    await t.run('UPDATE password_resets SET used_at = now() WHERE salon_id = ? AND used_at IS NULL', [row.salon_id]);
    await t.run('DELETE FROM sessions WHERE salon_id = ?', [row.salon_id]);
    return row.salon_id;
  });
}
