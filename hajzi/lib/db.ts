import pg from 'pg';
import bcrypt from 'bcryptjs';
import { todayRiyadh } from './time';

export type Salon = {
  id: number;
  slug: string;
  name: string;
  color: string;
  logo_url: string | null;
  cover_url: string | null;
  demo: number; // 1 = the public demo salon: shown read-only, never expires
  phone: string | null;
  address: string | null;
  open_min: number;
  close_min: number;
  days_open: string; // e.g. "0,1,2,3,4,6" (0 = Sunday)
  slot_step: number;
  status: 'trial' | 'active' | 'past_due' | 'cancelled';
  trial_ends_at: string | null;
  paid_until: string | null;
  owner_email: string;
  password_hash: string;
  wa_reminders: number; // 1 = send automatic WhatsApp reminders to customers
  billing_notice_for: string | null; // the end date we last emailed a "renew soon" notice about
  created_at: string;
};

export type Service = {
  id: number; salon_id: number; name: string; duration_min: number; price: number; active: number;
  description: string | null; photo_url: string | null;
};
export type Staff = { id: number; salon_id: number; name: string; active: number };
export type Booking = {
  id: number;
  salon_id: number;
  service_id: number;
  staff_id: number | null;
  customer_name: string;
  customer_phone: string;
  date: string;
  start_min: number;
  end_min: number;
  status: 'confirmed' | 'done' | 'no_show' | 'cancelled';
  code: string;
  note: string | null;
  reminder_optin: number;
  reminder_status: 'sending' | 'sent' | 'failed' | null;
  reminder_at: string | null;
  reminder_error: string | null;
  created_at: string;
};

/**
 * Postgres through node-postgres. DATABASE_URL points at the database (Neon, Supabase,
 * Railway or a local server). Queries are written with `?` placeholders; they are turned
 * into $1, $2, ... before they are sent, so never put a literal question mark in SQL.
 *
 * Column types map back to what the app has always used: `date` columns come back as
 * 'YYYY-MM-DD' strings, `timestamptz` columns as ISO strings, and COUNT/SUM as numbers.
 */
pg.types.setTypeParser(pg.types.builtins.DATE, (v) => v);
pg.types.setTypeParser(pg.types.builtins.TIMESTAMPTZ, (v) => isoString(v));
pg.types.setTypeParser(pg.types.builtins.TIMESTAMP, (v) => isoString(v + '+00'));
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number(v));
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (v) => Number(v));

function isoString(v: string): string {
  // Postgres sends "2026-12-14 16:10:43.123+00" (or +03:30); make it something Date can read.
  return new Date(v.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')).toISOString();
}

type Param = string | number | boolean | null | Buffer | undefined;

export interface Queryable {
  /** Every row. */
  all<T>(sql: string, params?: Param[]): Promise<T[]>;
  /** The first row, if any. */
  one<T>(sql: string, params?: Param[]): Promise<T | undefined>;
  /** Runs a statement and returns how many rows it changed. */
  run(sql: string, params?: Param[]): Promise<number>;
}

function numbered(sql: string): string {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

function runner(exec: (sql: string, params: Param[]) => Promise<pg.QueryResult>): Queryable {
  return {
    all: async <T,>(sql: string, params: Param[] = []) => (await exec(numbered(sql), params)).rows as T[],
    one: async <T,>(sql: string, params: Param[] = []) => (await exec(numbered(sql), params)).rows[0] as T | undefined,
    run: async (sql: string, params: Param[] = []) => (await exec(numbered(sql), params)).rowCount ?? 0,
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __hajziPool: { pool: pg.Pool; ready: Promise<void> } | undefined;
}

function pool(): { pool: pg.Pool; ready: Promise<void> } {
  if (!global.__hajziPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set. See README: قاعدة البيانات.');
    const p = new pg.Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_MAX || 5),
      idleTimeoutMillis: 10_000,
      // CURRENT_DATE and the month boundaries in /admin are in UTC.
      options: '-c TimeZone=UTC',
    });
    p.on('error', (e) => console.error('[db] idle client error:', e.message));
    global.__hajziPool = { pool: p, ready: Promise.resolve() };
    global.__hajziPool.ready = setup(p).catch((e) => {
      global.__hajziPool = undefined; // try again on the next request
      throw e;
    });
  }
  return global.__hajziPool;
}

/** Queries outside a transaction. */
export const db: Queryable = runner(async (sql, params) => {
  const { pool: p, ready } = pool();
  await ready;
  return p.query(sql, params);
});

/**
 * Runs fn inside one transaction on one connection. Anything that checks and then writes
 * (a free slot, an unpaid invoice) should lock the salon's row first with lockSalon(), so two
 * requests for the same salon run one after the other.
 */
export async function tx<T>(fn: (t: Queryable) => Promise<T>): Promise<T> {
  const { pool: p, ready } = pool();
  await ready;
  const client = await p.connect();
  try {
    await client.query('BEGIN');
    const out = await fn(runner((sql, params) => client.query(sql, params)));
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

export function lockSalon(t: Queryable, salonId: number) {
  return t.one('SELECT id FROM salons WHERE id = ? FOR UPDATE', [salonId]);
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS salons (
    id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#8E3B6B',
    logo_url TEXT,
    cover_url TEXT,
    phone TEXT,
    address TEXT,
    open_min INTEGER NOT NULL DEFAULT 600,
    close_min INTEGER NOT NULL DEFAULT 1320,
    days_open TEXT NOT NULL DEFAULT '0,1,2,3,4,6',
    slot_step INTEGER NOT NULL DEFAULT 30,
    status TEXT NOT NULL DEFAULT 'trial',
    trial_ends_at DATE,
    paid_until DATE,
    owner_email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    wa_reminders INTEGER NOT NULL DEFAULT 1,
    billing_notice_for DATE,
    demo INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    duration_min INTEGER NOT NULL,
    price INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    description TEXT,
    photo_url TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_services_salon ON services(salon_id);
  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE INDEX IF NOT EXISTS idx_staff_salon ON staff(salon_id);
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    date DATE NOT NULL,
    start_min INTEGER NOT NULL,
    end_min INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    code TEXT NOT NULL UNIQUE,
    note TEXT,
    reminder_optin INTEGER NOT NULL DEFAULT 1,
    reminder_status TEXT,
    reminder_at TIMESTAMPTZ,
    reminder_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_salon_date ON bookings(salon_id, date);
  CREATE INDEX IF NOT EXISTS idx_bookings_reminders ON bookings(date) WHERE reminder_status IS NULL;
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_salon ON sessions(salon_id);
  -- Uploaded logo bytes, kept out of the salons table so SELECT * stays light.
  CREATE TABLE IF NOT EXISTS salon_logos (
    salon_id INTEGER PRIMARY KEY REFERENCES salons(id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BYTEA NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  -- Password reset links. Only a SHA-256 of the token is stored.
  CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS idx_password_resets_salon ON password_resets(salon_id);
  -- Subscription payments through Moyasar invoices. applied_at is set once the month has been
  -- added, so a payment can never extend a subscription twice.
  CREATE TABLE IF NOT EXISTS subscription_payments (
    id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    moyasar_id TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL, -- halalas
    url TEXT NOT NULL,
    status TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    paid_at TIMESTAMPTZ,
    applied_at TIMESTAMPTZ,
    paid_until_after DATE
  );
  CREATE INDEX IF NOT EXISTS idx_subscription_payments_salon ON subscription_payments(salon_id);
  -- Photos uploaded by salons: a service's photo ('service', service id) or the salon's
  -- cover ('cover', salon id). The browser resizes them before upload and sends a thumbnail too.
  CREATE TABLE IF NOT EXISTS media (
    kind TEXT NOT NULL,
    owner_id INTEGER NOT NULL,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BYTEA NOT NULL,
    thumb BYTEA NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (kind, owner_id)
  );
`;
// Columns added later go here as ALTER TABLE ... ADD COLUMN IF NOT EXISTS, after SCHEMA.

/**
 * Creates the tables and the demo salon once per process. An advisory lock keeps two
 * servers starting at the same time from doing it together.
 */
async function setup(p: pg.Pool) {
  const c = await p.connect();
  try {
    await c.query('SELECT pg_advisory_lock(727274)');
    await c.query(SCHEMA);
    // The platform was renamed from Hajzi to Kohla: move the demo login to the new address.
    await c.query("UPDATE salons SET owner_email = 'demo@kohla.app' WHERE demo = 1 AND owner_email = 'demo@hajzi.app'");
    await seed(runner((sql, params) => c.query(sql, params)));
  } finally {
    await c.query('SELECT pg_advisory_unlock(727274)').catch(() => {});
    c.release();
  }
}

async function seed(d: Queryable) {
  const count = await d.one<{ n: number }>('SELECT COUNT(*) AS n FROM salons');
  if (count!.n > 0 || process.env.NO_DEMO === '1') return;
  const hash = bcrypt.hashSync('demo1234', 10);
  const row = await d.one<{ id: number }>(
    `INSERT INTO salons (slug, name, color, phone, address, status, trial_ends_at, owner_email, password_hash, demo)
     VALUES ('lamsa', 'صالون لمسة', '#8E3B6B', '0500000000', 'الرياض · حي النرجس', 'trial', CURRENT_DATE + 14, 'demo@kohla.app', ?, 1)
     RETURNING id`,
    [hash]
  );
  const sid = row!.id;
  for (const [name, dur, price] of [['قص وتصفيف', 45, 120], ['صبغة كاملة', 120, 350], ['مناكير وبديكير', 60, 150], ['تنظيف بشرة', 75, 220]] as const) {
    await d.run('INSERT INTO services (salon_id, name, duration_min, price) VALUES (?, ?, ?, ?)', [sid, name, dur, price]);
  }
  for (const name of ['نورة', 'ريم']) await d.run('INSERT INTO staff (salon_id, name) VALUES (?, ?)', [sid, name]);
}

export function getSalonBySlug(slug: string): Promise<Salon | undefined> {
  return db.one<Salon>('SELECT * FROM salons WHERE slug = ?', [slug]);
}

export function getSalon(id: number): Promise<Salon | undefined> {
  return db.one<Salon>('SELECT * FROM salons WHERE id = ?', [id]);
}

export function listServices(salonId: number, onlyActive = true, q: Queryable = db): Promise<Service[]> {
  return q.all<Service>(`SELECT * FROM services WHERE salon_id = ? ${onlyActive ? 'AND active = 1' : ''} ORDER BY id`, [salonId]);
}

export function listStaff(salonId: number, onlyActive = true, q: Queryable = db): Promise<Staff[]> {
  return q.all<Staff>(`SELECT * FROM staff WHERE salon_id = ? ${onlyActive ? 'AND active = 1' : ''} ORDER BY id`, [salonId]);
}

/** A salon can take bookings while on trial (not expired) or with an active subscription. */
export function salonIsOpenForBooking(s: Salon): boolean {
  if (s.demo) return true;
  const today = todayRiyadh();
  if (s.status === 'active') return !s.paid_until || s.paid_until >= today;
  if (s.status === 'trial') return !s.trial_ends_at || s.trial_ends_at >= today;
  return false;
}

/**
 * A salon that has paid (not on trial). WhatsApp reminders cost the platform per message,
 * so only paying salons get them.
 */
export function salonIsPaid(s: Salon): boolean {
  if (s.demo || s.status !== 'active') return false;
  return !s.paid_until || s.paid_until >= todayRiyadh();
}

/** Uploaded logos are served from the salon's own path; external logos are plain https URLs. */
export function isUploadedLogo(url: string | null): boolean {
  return !!url && url.startsWith('/s/');
}

export const RESERVED_SLUGS = new Set(['www', 'admin', 'app', 'api', 'dashboard', 'login', 'signup', 'forgot', 'reset', 's', 'mail', 'help', 'support']);
