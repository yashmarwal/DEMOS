/**
 * The demo "server": enquiries sent from any sample website are kept in this browser's
 * localStorage, so the Admin Panel demo can show them arriving. In a real build this is an
 * API call that saves to the database and pings the owner on WhatsApp.
 */
export type InboxStatus = "new" | "replied" | "quoted" | "won" | "lost";

export type InboxEntry = {
  id: string;
  site: string; // sample slug
  siteName: string;
  kind: string; // "Bulk enquiry", "Sample request" ...
  name: string;
  phone: string;
  company?: string;
  city?: string;
  email?: string;
  message?: string;
  items?: string[];
  at: string; // ISO
  status: InboxStatus;
  notes?: { at: string; text: string }[];
  owner?: string;
};

const KEY = "phaseline-demo-inbox-v2";
const EVT = "phaseline-inbox";

export function readInbox(): InboxEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function writeInbox(list: InboxEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
    window.dispatchEvent(new Event(EVT));
  } catch {
    /* storage full or blocked */
  }
}

export function addToInbox(e: Omit<InboxEntry, "id" | "at" | "status">) {
  const entry: InboxEntry = { ...e, id: `w${Date.now().toString(36)}`, at: new Date().toISOString(), status: "new" };
  writeInbox([entry, ...readInbox()]);
  return entry;
}

export function onInboxChange(fn: () => void) {
  const h = (ev: Event) => {
    if (ev instanceof StorageEvent && ev.key !== KEY) return;
    fn();
  };
  window.addEventListener(EVT, h);
  window.addEventListener("storage", h);
  return () => {
    window.removeEventListener(EVT, h);
    window.removeEventListener("storage", h);
  };
}

/** Indian mobile: 10 digits starting 6 to 9, with or without +91 / 0. Returns the 10 digits or null. */
export function cleanMobile(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export function validEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s.trim());
}

/** GSTIN: 2-digit state code, PAN, entity number, Z, checksum char. Format check only. */
export function validGstin(s: string) {
  return /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s.trim().toUpperCase());
}
