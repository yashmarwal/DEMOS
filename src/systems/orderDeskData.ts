/**
 * Sample data for the Order Desk demo. Everything here is placeholder content:
 * the business, customers, GSTINs and phone numbers are made up.
 * Change SELLER to show the system with a client's own name (or open the page with ?name=Client Name).
 */

export const SELLER = {
  name: "Sample Textiles Co.",
  address: "Sample Textile Market, Ring Road, Surat 395002",
  state: "Gujarat",
  stateCode: "24",
  gstin: "24ABCDE1234F1Z5",
  phone: "+91 98XXX XXX01",
  email: "sales@sample-textiles.example",
  bank: "Sample Bank · A/c 0000 0000 0000 · IFSC SMPL0000001",
};

export const STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan",
  "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export type Stage = "New" | "Quoted" | "Negotiation" | "Won" | "Lost";
export const STAGES: Stage[] = ["New", "Quoted", "Negotiation", "Won", "Lost"];
export type Source = "WhatsApp" | "Website" | "Call" | "Trade fair" | "Referral";
export const SOURCES: Source[] = ["WhatsApp", "Website", "Call", "Trade fair", "Referral"];

export type Customer = { id: string; name: string; contact: string; city: string; state: string; gstin: string; phone: string };
export type Item = { id: string; name: string; sku: string; hsn: string; unit: string; rate: number; gst: number; stock: number; reorder: number };
export type Enquiry = {
  id: string;
  date: string; // yyyy-mm-dd
  customerId: string;
  source: Source;
  itemId: string;
  qty: number;
  value: number;
  stage: Stage;
  followUp: string; // yyyy-mm-dd
  note: string;
};
export type Line = { itemId: string; qty: number; rate: number };
export type DocKind = "Quotation" | "Tax invoice";
export type Doc = { id: string; number: string; kind: DocKind; date: string; customerId: string; lines: Line[]; status: "Draft" | "Sent" | "Paid"; enquiryId?: string };

export type DeskState = { customers: Customer[]; items: Item[]; enquiries: Enquiry[]; docs: Doc[]; seq: number };

/** Date helper relative to today, so the sample data always looks current. */
export function daysFromToday(d: number) {
  const t = new Date();
  t.setDate(t.getDate() + d);
  return t.toISOString().slice(0, 10);
}

export function seed(): DeskState {
  const customers: Customer[] = [
    { id: "c1", name: "Sample Fashions Pvt. Ltd.", contact: "Rohit (purchase)", city: "Surat", state: "Gujarat", gstin: "24AAACS1111A1Z1", phone: "+91 90000 00001" },
    { id: "c2", name: "Sample Garments", contact: "Neha", city: "Ludhiana", state: "Punjab", gstin: "03AAACS2222B1Z2", phone: "+91 90000 00002" },
    { id: "c3", name: "Sample Retail LLP", contact: "Amit", city: "Mumbai", state: "Maharashtra", gstin: "27AAACS3333C1Z3", phone: "+91 90000 00003" },
    { id: "c4", name: "Sample Uniforms", contact: "Priya", city: "Bengaluru", state: "Karnataka", gstin: "29AAACS4444D1Z4", phone: "+91 90000 00004" },
    { id: "c5", name: "Sample Boutique", contact: "Kavita", city: "Ahmedabad", state: "Gujarat", gstin: "24AAACS5555E1Z5", phone: "+91 90000 00005" },
    { id: "c6", name: "Sample Exports", contact: "Imran", city: "Jaipur", state: "Rajasthan", gstin: "08AAACS6666F1Z6", phone: "+91 90000 00006" },
    { id: "c7", name: "Sample Textiles Trading", contact: "Suresh", city: "Kolkata", state: "West Bengal", gstin: "19AAACS7777G1Z7", phone: "+91 90000 00007" },
  ];
  const items: Item[] = [
    { id: "i1", name: "Cotton cambric, 58\" white", sku: "STC-CC58", hsn: "5208", unit: "m", rate: 68, gst: 5, stock: 4200, reorder: 1500 },
    { id: "i2", name: "Rayon slub print", sku: "STC-RS44", hsn: "5516", unit: "m", rate: 92, gst: 5, stock: 950, reorder: 1200 },
    { id: "i3", name: "Linen blend shirting", sku: "STC-LB58", hsn: "5309", unit: "m", rate: 245, gst: 5, stock: 1800, reorder: 600 },
    { id: "i4", name: "Georgette dyed, 44\"", sku: "STC-GD44", hsn: "5407", unit: "m", rate: 78, gst: 5, stock: 300, reorder: 1000 },
    { id: "i5", name: "Denim 10 oz indigo", sku: "STC-DN10", hsn: "5209", unit: "m", rate: 165, gst: 5, stock: 2600, reorder: 800 },
    { id: "i6", name: "Polyester satin", sku: "STC-PS58", hsn: "5407", unit: "m", rate: 58, gst: 5, stock: 5100, reorder: 2000 },
    { id: "i7", name: "Embroidered dupatta", sku: "STC-ED01", hsn: "6214", unit: "pc", rate: 210, gst: 5, stock: 140, reorder: 200 },
    { id: "i8", name: "Sample swatch book", sku: "STC-SWB", hsn: "4911", unit: "pc", rate: 350, gst: 18, stock: 60, reorder: 20 },
  ];
  const e = (id: string, d: number, customerId: string, source: Source, itemId: string, qty: number, stage: Stage, follow: number, note: string): Enquiry => {
    const it = items.find((i) => i.id === itemId)!;
    return { id, date: daysFromToday(d), customerId, source, itemId, qty, value: Math.round(qty * it.rate), stage, followUp: daysFromToday(follow), note };
  };
  const enquiries: Enquiry[] = [
    e("e1", 0, "c3", "WhatsApp", "i2", 2500, "New", 0, "Wants 4 colours, asked for swatches"),
    e("e2", -1, "c4", "Website", "i1", 6000, "New", 1, "School uniform order, needs by month end"),
    e("e3", -2, "c2", "Call", "i5", 1800, "Quoted", 0, "Comparing with a Ludhiana mill"),
    e("e4", -4, "c6", "Trade fair", "i3", 1200, "Negotiation", -1, "Asked for 3% off on 1,500 m"),
    e("e5", -6, "c1", "Referral", "i6", 4000, "Won", 3, "Advance received"),
    e("e6", -9, "c7", "WhatsApp", "i4", 1500, "Quoted", 2, "Sent price, waiting for reply"),
    e("e7", -12, "c5", "Website", "i7", 120, "Won", 5, "Repeat buyer"),
    e("e8", -15, "c3", "Call", "i1", 3000, "Lost", 0, "Went with a cheaper quality"),
  ];
  const docs: Doc[] = [
    { id: "d1", number: "STC/Q/0101", kind: "Quotation", date: daysFromToday(-2), customerId: "c2", lines: [{ itemId: "i5", qty: 1800, rate: 165 }], status: "Sent", enquiryId: "e3" },
    { id: "d2", number: "STC/INV/0214", kind: "Tax invoice", date: daysFromToday(-5), customerId: "c1", lines: [{ itemId: "i6", qty: 4000, rate: 56 }, { itemId: "i8", qty: 2, rate: 350 }], status: "Sent", enquiryId: "e5" },
    { id: "d3", number: "STC/INV/0213", kind: "Tax invoice", date: daysFromToday(-11), customerId: "c5", lines: [{ itemId: "i7", qty: 120, rate: 210 }], status: "Paid", enquiryId: "e7" },
  ];
  return { customers, items, enquiries, docs, seq: 102 };
}

/** Sales for the last six months, in rupees, for the dashboard chart (sample numbers). */
export const MONTHLY_SALES = [1840000, 2120000, 1960000, 2480000, 2710000, 3050000];

export function monthLabels(n = 6) {
  const out: string[] = [];
  const d = new Date();
  d.setDate(1);
  for (let i = n - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(m.toLocaleString("en-IN", { month: "short" }));
  }
  return out;
}

export type Totals = {
  taxable: number;
  intra: boolean;
  byRate: { rate: number; taxable: number; tax: number }[];
  tax: number;
  roundOff: number;
  total: number;
};

/** GST totals: CGST + SGST when the buyer is in the seller's state, IGST otherwise. */
export function totals(lines: Line[], items: Item[], buyerState: string): Totals {
  const intra = buyerState === SELLER.state;
  const map = new Map<number, { taxable: number; tax: number }>();
  let taxable = 0;
  for (const l of lines) {
    const it = items.find((i) => i.id === l.itemId);
    if (!it) continue;
    const amt = l.qty * l.rate;
    taxable += amt;
    const row = map.get(it.gst) ?? { taxable: 0, tax: 0 };
    row.taxable += amt;
    row.tax += (amt * it.gst) / 100;
    map.set(it.gst, row);
  }
  const byRate = [...map.entries()].sort((a, b) => a[0] - b[0]).map(([rate, v]) => ({ rate, ...v }));
  const tax = byRate.reduce((s, r) => s + r.tax, 0);
  const exact = taxable + tax;
  const total = Math.round(exact);
  return { taxable, intra, byRate, tax, roundOff: total - exact, total };
}
