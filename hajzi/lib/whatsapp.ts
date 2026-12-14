/**
 * WhatsApp Business Cloud API. One platform number sends reminders for every salon;
 * the message names the salon. Messages a customer did not start must use a template
 * approved in Meta (see README).
 */
type Config = { token: string; phoneId: string; template: string; lang: string; base: string };

export function whatsappConfig(): Config | null {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return null;
  const version = process.env.WHATSAPP_API_VERSION || 'v26.0';
  const base = (process.env.WHATSAPP_API_BASE || 'https://graph.facebook.com').replace(/\/+$/, '');
  return {
    token,
    phoneId,
    template: process.env.WHATSAPP_TEMPLATE || 'hajzi_booking_reminder',
    lang: process.env.WHATSAPP_TEMPLATE_LANG || 'ar',
    base: `${base}/${version}`,
  };
}

/** Template values may not hold newlines, tabs or more than four spaces in a row. */
function clean(v: string): string {
  return v.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, 200) || '-';
}

export type SendResult = { ok: true; id: string } | { ok: false; error: string };

/** Sends the reminder template to an international number (9665XXXXXXXX) with positional body values. */
export async function sendTemplate(cfg: Config, to: string, values: string[]): Promise<SendResult> {
  try {
    const res = await fetch(`${cfg.base}/${cfg.phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'template',
        template: {
          name: cfg.template,
          language: { code: cfg.lang },
          components: [{ type: 'body', parameters: values.map((v) => ({ type: 'text', text: clean(v) })) }],
        },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const data = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string; code?: number } };
    if (res.ok && data.messages?.[0]?.id) return { ok: true, id: data.messages[0].id };
    return { ok: false, error: `${res.status} ${data.error?.code ?? ''} ${data.error?.message ?? ''}`.trim() };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
