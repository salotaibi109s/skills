/**
 * Background jobs, every 15 minutes inside the server, so a single-server (SQLite) deploy
 * needs no cron:
 *  - WhatsApp reminders (when WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set)
 *  - re-checking unpaid Moyasar invoices and emailing "renew soon" notices (when MOYASAR_SECRET_KEY is set)
 * Set REMINDERS_SCHEDULER=off when an external cron calls /api/cron/reminders instead (e.g. on serverless hosting).
 */
import { runJobs } from './lib/jobs';

const reminders = !!(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
const billing = !!process.env.MOYASAR_SECRET_KEY;

if ((reminders || billing) && process.env.REMINDERS_SCHEDULER !== 'off') {
  const tick = () => runJobs().catch((e) => console.error('[jobs]', e));
  setTimeout(tick, 30_000).unref();
  setInterval(tick, 15 * 60_000).unref();
  console.log(`[jobs] every 15 minutes:${reminders ? ' WhatsApp reminders' : ''}${billing ? ' billing checks' : ''}`);
}
