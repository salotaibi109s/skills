/**
 * With WhatsApp configured, sends due reminders every 15 minutes from inside the server,
 * so a single-server (SQLite) deploy needs no cron. Set REMINDERS_SCHEDULER=off when an
 * external cron calls /api/cron/reminders instead (e.g. on serverless hosting).
 */
import { runReminders } from './lib/reminders';

if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.REMINDERS_SCHEDULER !== 'off') {
  const tick = () => runReminders().catch((e) => console.error('[reminders]', e));
  setTimeout(tick, 30_000).unref();
  setInterval(tick, 15 * 60_000).unref();
  console.log('[reminders] WhatsApp reminders scheduled every 15 minutes');
}
