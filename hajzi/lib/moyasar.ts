/**
 * Moyasar invoices API (https://api.moyasar.com/v1). An invoice is a hosted payment page
 * (mada, Visa/Mastercard, Apple Pay, STC Pay) that Moyasar keeps for us; we only create
 * it and later read its status. Requests use HTTP Basic auth with the secret key.
 */
export type MoyasarInvoice = {
  id: string;
  status: string; // 'initiated' until paid, then 'paid'
  amount: number; // halalas
  currency: string;
  url: string;
  paid_at?: string | null;
};

function config() {
  const key = process.env.MOYASAR_SECRET_KEY;
  if (!key) return null;
  const base = (process.env.MOYASAR_API_BASE || 'https://api.moyasar.com').replace(/\/+$/, '');
  return { auth: 'Basic ' + Buffer.from(key + ':').toString('base64'), base: `${base}/v1` };
}

export const moyasarEnabled = () => !!process.env.MOYASAR_SECRET_KEY;

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const cfg = config();
  if (!cfg) throw new Error('MOYASAR_SECRET_KEY is not set');
  const res = await fetch(`${cfg.base}${path}`, {
    ...init,
    headers: { Authorization: cfg.auth, 'Content-Type': 'application/json', Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Moyasar ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
  return data as T;
}

export function createInvoice(p: { amount: number; description: string; callbackUrl: string; expiresAt: string }) {
  return call<MoyasarInvoice>('/invoices', {
    method: 'POST',
    body: JSON.stringify({
      amount: p.amount,
      currency: 'SAR',
      description: p.description,
      callback_url: p.callbackUrl,
      expired_at: p.expiresAt,
    }),
  });
}

export function fetchInvoice(id: string) {
  return call<MoyasarInvoice>(`/invoices/${encodeURIComponent(id)}`);
}
