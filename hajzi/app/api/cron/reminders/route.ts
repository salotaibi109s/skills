import { NextResponse } from 'next/server';
import { runJobs } from '@/lib/jobs';

export const dynamic = 'force-dynamic';

/**
 * Runs the background jobs (WhatsApp reminders, billing checks).
 * For an external cron (Vercel Cron, cron-job.org, crontab + curl):
 *   Authorization: Bearer <CRON_SECRET>
 * Disabled while CRON_SECRET is unset.
 */
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.json(await runJobs());
}

export const GET = handle;
export const POST = handle;
