import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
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

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'hajzi.db');

declare global {
  // eslint-disable-next-line no-var
  var __hajziDb: Database.Database | undefined;
}

function open(): Database.Database {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  migrate(db);
  seed(db);
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
  CREATE TABLE IF NOT EXISTS salons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#8E3B6B',
    logo_url TEXT,
    phone TEXT,
    address TEXT,
    open_min INTEGER NOT NULL DEFAULT 600,
    close_min INTEGER NOT NULL DEFAULT 1320,
    days_open TEXT NOT NULL DEFAULT '0,1,2,3,4,6',
    slot_step INTEGER NOT NULL DEFAULT 30,
    status TEXT NOT NULL DEFAULT 'trial',
    trial_ends_at TEXT,
    paid_until TEXT,
    owner_email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    duration_min INTEGER NOT NULL,
    price INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES services(id),
    staff_id INTEGER REFERENCES staff(id),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    date TEXT NOT NULL,
    start_min INTEGER NOT NULL,
    end_min INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    code TEXT NOT NULL UNIQUE,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_salon_date ON bookings(salon_id, date);
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );
  -- Uploaded logo bytes, kept out of the salons table so SELECT * stays light.
  CREATE TABLE IF NOT EXISTS salon_logos (
    salon_id INTEGER PRIMARY KEY REFERENCES salons(id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BLOB NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  -- Password reset links. Only a SHA-256 of the token is stored.
  CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_password_resets_salon ON password_resets(salon_id);
  -- Subscription payments through Moyasar invoices. applied_at is set once the month has been
  -- added, so a payment can never extend a subscription twice.
  CREATE TABLE IF NOT EXISTS subscription_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    moyasar_id TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL, -- halalas
    url TEXT NOT NULL,
    status TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    paid_at TEXT,
    applied_at TEXT,
    paid_until_after TEXT
  );
  -- Photos uploaded by salons: a service's photo ('service', service id) or the salon's
  -- cover ('cover', salon id). The browser resizes them before upload and sends a thumbnail too.
  CREATE TABLE IF NOT EXISTS media (
    kind TEXT NOT NULL,
    owner_id INTEGER NOT NULL,
    salon_id INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BLOB NOT NULL,
    thumb BLOB NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (kind, owner_id)
  );
  CREATE INDEX IF NOT EXISTS idx_subscription_payments_salon ON subscription_payments(salon_id);
  `);

  // Columns added after the first release. SQLite has no ADD COLUMN IF NOT EXISTS.
  addColumn(db, 'salons', 'wa_reminders', 'INTEGER NOT NULL DEFAULT 1');
  addColumn(db, 'bookings', 'reminder_optin', 'INTEGER NOT NULL DEFAULT 1');
  addColumn(db, 'bookings', 'reminder_status', 'TEXT');
  addColumn(db, 'bookings', 'reminder_at', 'TEXT');
  addColumn(db, 'bookings', 'reminder_error', 'TEXT');
  addColumn(db, 'salons', 'billing_notice_for', 'TEXT');
  addColumn(db, 'salons', 'cover_url', 'TEXT');
  addColumn(db, 'services', 'description', 'TEXT');
  addColumn(db, 'services', 'photo_url', 'TEXT');
  addColumn(db, 'salons', 'demo', 'INTEGER NOT NULL DEFAULT 0');
  // The salon made by seed() is the public demo. Older databases made it before this column existed.
  db.prepare("UPDATE salons SET demo = 1 WHERE slug = 'lamsa' AND owner_email = 'demo@hajzi.app' AND demo = 0").run();
}

function addColumn(db: Database.Database, table: string, column: string, def: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
}

function seed(db: Database.Database) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM salons').get() as { n: number };
  if (count.n > 0 || process.env.NO_DEMO === '1') return;
  const hash = bcrypt.hashSync('demo1234', 10);
  const info = db
    .prepare(
      `INSERT INTO salons (slug, name, color, phone, address, status, trial_ends_at, owner_email, password_hash, demo)
       VALUES ('lamsa', 'صالون لمسة', '#8E3B6B', '0500000000', 'الرياض · حي النرجس', 'trial', date('now', '+14 day'), 'demo@hajzi.app', ?, 1)`
    )
    .run(hash);
  const sid = info.lastInsertRowid as number;
  const svc = db.prepare('INSERT INTO services (salon_id, name, duration_min, price) VALUES (?, ?, ?, ?)');
  svc.run(sid, 'قص وتصفيف', 45, 120);
  svc.run(sid, 'صبغة كاملة', 120, 350);
  svc.run(sid, 'مناكير وبديكير', 60, 150);
  svc.run(sid, 'تنظيف بشرة', 75, 220);
  const st = db.prepare('INSERT INTO staff (salon_id, name) VALUES (?, ?)');
  st.run(sid, 'نورة');
  st.run(sid, 'ريم');
}

export function db(): Database.Database {
  if (!global.__hajziDb) global.__hajziDb = open();
  return global.__hajziDb;
}

export function getSalonBySlug(slug: string): Salon | undefined {
  return db().prepare('SELECT * FROM salons WHERE slug = ?').get(slug) as Salon | undefined;
}

export function getSalon(id: number): Salon | undefined {
  return db().prepare('SELECT * FROM salons WHERE id = ?').get(id) as Salon | undefined;
}

export function listServices(salonId: number, onlyActive = true): Service[] {
  return db()
    .prepare(`SELECT * FROM services WHERE salon_id = ? ${onlyActive ? 'AND active = 1' : ''} ORDER BY id`)
    .all(salonId) as Service[];
}

export function listStaff(salonId: number, onlyActive = true): Staff[] {
  return db()
    .prepare(`SELECT * FROM staff WHERE salon_id = ? ${onlyActive ? 'AND active = 1' : ''} ORDER BY id`)
    .all(salonId) as Staff[];
}

/** A salon can take bookings while on trial (not expired) or with an active subscription. */
export function salonIsOpenForBooking(s: Salon): boolean {
  if (s.demo) return true;
  const today = todayRiyadh();
  if (s.status === 'active') return !s.paid_until || s.paid_until >= today;
  if (s.status === 'trial') return !s.trial_ends_at || s.trial_ends_at >= today;
  return false;
}

/** Uploaded logos are served from the salon's own path; external logos are plain https URLs. */
export function isUploadedLogo(url: string | null): boolean {
  return !!url && url.startsWith('/s/');
}

export const RESERVED_SLUGS = new Set(['www', 'admin', 'app', 'api', 'dashboard', 'login', 'signup', 'forgot', 'reset', 's', 'mail', 'help', 'support']);
