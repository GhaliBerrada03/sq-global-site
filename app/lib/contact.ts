import { COMPANY } from "../data/site";
import { internationalPhone } from "./format";

/** Main line used for WhatsApp and the primary "call" buttons. */
export const PRIMARY_PHONE = COMPANY.phone[0];

export function telUrl(phone: string = PRIMARY_PHONE): string {
  return `tel:+${internationalPhone(phone)}`;
}

/** wa.me link, optionally with a pre-written message the client only has to send. */
export function whatsappUrl(message?: string, phone: string = PRIMARY_PHONE): string {
  const base = `https://wa.me/${internationalPhone(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** mailto: works with whatever mail app the client uses (unlike a Gmail-web compose link). */
export function mailtoUrl(subject: string, body?: string, email: string = COMPANY.emails[0]): string {
  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${email}?${params.join("&")}`;
}

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY.address)}`;
