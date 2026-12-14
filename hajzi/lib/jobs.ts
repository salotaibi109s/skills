import { sendRenewalNotices, syncOpenPayments } from './billing';
import { runReminders } from './reminders';

/** Everything the 15-minute scheduler or an external cron runs. */
export async function runJobs() {
  const reminders = await runReminders();
  const paymentsApplied = await syncOpenPayments();
  const renewalNotices = await sendRenewalNotices();
  return { reminders, billing: { paymentsApplied, renewalNotices } };
}
