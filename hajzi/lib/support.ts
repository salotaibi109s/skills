import { waNumber } from './time';

/** The platform's support WhatsApp (SUPPORT_WHATSAPP, any format), or null when not set. */
export function supportWhatsapp(): { digits: string; label: string; link: string } | null {
  const raw = process.env.SUPPORT_WHATSAPP;
  if (!raw) return null;
  const digits = waNumber(raw);
  const local = digits.startsWith('966') ? '0' + digits.slice(3) : digits;
  const label = local.length === 10 ? `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}` : local;
  return { digits, label, link: `https://wa.me/${digits}` };
}
