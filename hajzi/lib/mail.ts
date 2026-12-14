/**
 * Sends email through Resend (https://resend.com) when RESEND_API_KEY is set.
 * Without a key it prints the message to the server log, so the flow works in development.
 */
export async function sendMail(msg: { to: string; subject: string; html: string; text: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail] RESEND_API_KEY not set; email not sent.\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n`);
    return true;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM || 'Hajzi <no-reply@hajzi.app>', ...msg }),
    });
    if (!res.ok) console.error('[mail] send failed', res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error('[mail] send failed', e);
    return false;
  }
}

/** Base URL for links in emails. Never taken from the request's Host header, which a sender can forge. */
export function appUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, '');
  if (process.env.NODE_ENV === 'production') return `https://${process.env.ROOT_DOMAIN || 'hajzi.app'}`;
  return `http://localhost:${process.env.PORT || 3000}`;
}
