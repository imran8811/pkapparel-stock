/** Helpers shared by server and client components (no secrets here). */

export function whatsappUrl(number: string, message?: string): string {
  const url = `https://wa.me/${number.replace(/\D/g, "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}

export function telUrl(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** The WhatsApp number as people read it: the phone number when it is the same line, otherwise "+923001234567". */
export function whatsappText(contact: { phone: string; whatsapp: string }): string {
  const phoneDigits = contact.phone.replace(/\D/g, "").replace(/^0/, "92");
  return phoneDigits === contact.whatsapp ? contact.phone : `+${contact.whatsapp}`;
}

/** A Pakistani phone number for WhatsApp links: "0300 1234567" → "923001234567"; other numbers keep their digits. */
export function pakistanWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") && !digits.startsWith("00") ? `92${digits.slice(1)}` : digits.replace(/^00/, "");
}
