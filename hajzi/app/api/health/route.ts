import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Used by Railway to check a new deploy before switching traffic to it. */
export async function GET() {
  try {
    await db.one('SELECT 1 AS ok');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
