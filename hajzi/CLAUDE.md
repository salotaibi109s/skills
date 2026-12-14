# Kohla (كُحلة): salon booking SaaS (context for Claude Code)

Multi-tenant white-label booking platform for salons in Saudi Arabia. One codebase; each salon is a tenant at `<slug>.ROOT_DOMAIN` (rewritten to `/s/<slug>` by `middleware.ts`).

## Business rules (decided by the owner, do not change without asking)
- Revenue = monthly subscription per salon only. No commission, no per-booking fee.
- No deposits. Customers pay at the salon. Do not add online payment for customers unless asked.
- Subscriptions: salons pay one month at a time through a Moyasar invoice (`/dashboard/billing`); admin can still mark bank transfers paid in `/admin`. Automatic card charging is not built yet.
- Each salon's booking page shows only the salon's own name/color/logo (white-label).

## Stack
- Next.js 15 App Router, React 19, TypeScript, server actions.
- Postgres via node-postgres (`lib/db.ts`). `DATABASE_URL` is required. The schema is created on first query, under an advisory lock, so several servers can start at once.
- No CSS framework: `app/globals.css` utility classes, RTL Arabic UI, IBM Plex Sans Arabic.
- Dates/times are Riyadh local (`lib/time.ts`); bookings store `date` (YYYY-MM-DD) and minutes since midnight.

## Conventions
- All UI copy is Saudi/Gulf Arabic, addressing the salon owner and customers in the feminine.
- Phone numbers are stored as international digits (`9665XXXXXXXX`) via `waNumber()`.
- Slot booking re-checks availability inside `tx` + `lockSalon` to prevent double booking.
- Uploaded logos live in the `salon_logos` table (PNG/JPEG only, checked by magic bytes, max 1 MB) and are served from `/s/<slug>/logo?v=<version>`; `salons.logo_url` points there. `isUploadedLogo()` tells uploaded from external URLs.
- Service photos and the salon cover live in the `media` table (key `kind` + `owner_id`: 'service' + service id, or 'cover' + salon id), each with a full image and a thumbnail. The browser resizes before upload (`app/dashboard/settings/PhotoUploader.tsx`); the server re-checks type by magic bytes and size (`lib/media.ts`). Served from `/s/<slug>/media/svc-<id>` or `/media/cover`, `?size=thumb` for the small one. `services.photo_url` / `salons.cover_url` hold the versioned path; `thumbOf()` gives the thumbnail path. Services without an uploaded photo get a library photo from `public/images/services/` (512px copies in `thumb/`), chosen by `stockPhoto()` in `lib/stock.ts` from words in the service name (first matching rule wins; if that file is missing, no photo). Otherwise they show `app/ServiceArt.tsx`, a drawing chosen the same way.
- Booking page accepts `?service=<id>` to preselect a service.
- Salon links come from `lib/urls.ts` (`salonUrl`, `bookingLink`): `<slug>.ROOT_DOMAIN` on our own domain, or `ROOT_DOMAIN/s/<slug>` on a free host address (`*.up.railway.app` etc.) that can't have a wildcard record. `SALON_LINKS=path|subdomain` overrides.
- With no `PLAN_PRICE` the landing page shows no price ("try free, then we agree on the subscription").
- Password reset: `lib/reset.ts` stores only a SHA-256 of the token; links last 1 hour, single use, max 3 per salon per hour. Email links are built from `appUrl()` (never the request Host header).
- WhatsApp reminders: one platform number, approved template `kohla_booking_reminder` with 6 positional body values (name, salon, date, time, service, booking link). `runReminders()` in `lib/reminders.ts` claims each booking (`reminder_status` NULL → 'sending') before sending, so it is safe to run from both the scheduler and the cron route. Window: start within 24h, more than 1h away, booked at least 6h ahead; skipped for opted-out bookings, salons with `wa_reminders = 0`, and salons that are not paying (`salonIsPaid()`: trial salons never get reminders; the booking page and settings say so). `WHATSAPP_API_BASE` points it at a fake API for tests.
- Moyasar billing (`lib/billing.ts`): never trust the callback body. `syncPayment()` fetches the invoice with the secret key, checks status `paid`, amount and currency, and adds the month inside `tx` + `lockSalon`, guarded by `subscription_payments.applied_at`. A new month starts after the later of today, `paid_until`, or the trial end. `MOYASAR_API_BASE` points it at a fake API for tests.
- Background jobs live in `lib/jobs.ts` (reminders, invoice re-checks, renewal emails), run by `instrumentation-node.ts` or `/api/cron/reminders`.
- Demo salon: `salons.demo = 1` marks the public demo (`lamsa`, made by `seed()`). It is read-only: every dashboard action goes through `requireEditableSalon()` (`lib/demo.ts`), its booking page shows a note and refuses bookings, it has no billing, no reset emails and no reminders, and it never expires (`salonIsOpenForBooking`). `fillDemoDay()` gives each day near today sample bookings the first time the dashboard opens it. New dashboard actions that change data must use `requireEditableSalon()`.
- Queries: `db.all / db.one / db.run` with `?` placeholders (turned into $1, $2 ...; never put a literal `?` in SQL). Everything is async. `tx(async (t) => ...)` runs a transaction on one connection; anything that checks and then writes (free slot, unpaid invoice, reset limit, demo day) first calls `lockSalon(t, id)` (`SELECT ... FOR UPDATE`) so requests for one salon run one after another.
- Types: `date` columns come back as 'YYYY-MM-DD' strings, `timestamptz` as ISO strings, COUNT/SUM as numbers (type parsers in `lib/db.ts`). Booleans stay INTEGER 0/1. Sessions run in UTC.
- New columns: add them to `SCHEMA` for new databases and as `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` after it for existing ones.
- Email goes through `lib/mail.ts` (Resend). With no `RESEND_API_KEY` it logs the email instead of sending.

## Commands
- `npm run dev`, `npm run build`, `npm start`
- Demo login: demo@kohla.app / demo1234 ; admin password from `ADMIN_PASSWORD`.
