/**
 * Phaseline's own details. Every WhatsApp button, call button and email link inside the sample
 * sites goes here, so when a prospect taps "Enquire" in a demo, the message reaches Phaseline.
 * To point one sample at a client's real number instead, set `contact` in that sample's config.
 */
export const PHASELINE = {
  name: "Phaseline",
  legalName: "Phaseline Technologies",
  website: "https://www.phaseline.in",
  whatsapp: "918595475007", // country code + number, digits only
  phoneDisplay: "+91 85954 75007",
  email: "connect@phaseline.in",
  hours: "Mon to Sat, 9 AM to 8 PM",
} as const;

export function waLink(text: string, number: string = PHASELINE.whatsapp) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
