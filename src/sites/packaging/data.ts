import type { Catalog } from "../meta";
import type { BoxStyle } from "./Dieline";

export type Style = { id: BoxStyle; code: string; name: string; use: string; detail: string; moq: string };

export const STYLES: Style[] = [
  { id: "rsc", code: "FEFCO 0201", name: "Regular slotted carton", use: "Shipping cartons for FMCG, pharma, auto parts", detail: "The standard box. All flaps the same length; outer flaps meet in the middle.", moq: "500 boxes" },
  { id: "mailer", code: "FEFCO 0427", name: "E-commerce mailer", use: "D2C brands, subscription boxes, apparel", detail: "Die-cut, self-locking, no tape. Prints well inside and out.", moq: "1,000 boxes" },
  { id: "hsc", code: "FEFCO 0200", name: "Half slotted carton", use: "Covers and outers used with a lid or tray", detail: "One end open, used with a separate cap or as an outer sleeve.", moq: "500 boxes" },
  { id: "tray", code: "FEFCO 0422", name: "Display tray", use: "Shelf-ready packs for retail and modern trade", detail: "Folded tray with locking corners, printed on the front lip.", moq: "1,000 trays" },
  { id: "partition", code: "Slotted", name: "Partitions and inserts", use: "Bottles, glassware, auto spares", detail: "Slotted dividers cut to your cell size, 3 ply or 5 ply.", moq: "1,000 sets" },
  { id: "fefco0427", code: "FEFCO 0426", name: "Pizza and flat box", use: "Food, documents, garments", detail: "Flat, tuck-front box with dust flaps.", moq: "2,000 boxes" },
];

export type Board = { ply: 3 | 5 | 7; flute: string; gsm: string; bf: string; bs: string; ect: string; load: string };
export const BOARDS: Board[] = [
  { ply: 3, flute: "B or E", gsm: "120 / 100 / 120", bf: "16 to 18", bs: "3.5 to 5 kg/cm²", ect: "3.0 kN/m", load: "Up to 5 kg" },
  { ply: 5, flute: "B + C", gsm: "150 / 120 / 120 / 120 / 150", bf: "18 to 22", bs: "8 to 11 kg/cm²", ect: "6.5 kN/m", load: "5 to 20 kg" },
  { ply: 7, flute: "B + C + C", gsm: "180 / 120 / 150 / 120 / 150 / 120 / 180", bf: "22 to 28", bs: "14 to 20 kg/cm²", ect: "11 kN/m", load: "20 to 60 kg, export" },
];

export const PRINT = ["Plain", "1 colour flexo", "2 colour flexo", "4 colour offset laminated"];

export const FAQ = [
  { q: "What do you need for a quote?", a: "Inner size in mm (length × width × height), ply, quantity, print colours and delivery pin code. A sample of your current box helps." },
  { q: "How long does an order take?", a: "Plain boxes in 5 to 7 working days. Printed boxes 10 to 12 days after artwork approval, including the printing plate." },
  { q: "Is there a cost for plates and dies?", a: "Flexo plates and cutting dies are charged once and kept for your repeat orders." },
  { q: "Do you test boxes?", a: "Yes. Bursting strength, edge crush and GSM are tested on every lot and printed on the delivery challan." },
  { q: "Do you deliver outside Noida?", a: "Free delivery in Delhi NCR above ₹40,000. Elsewhere by transport, freight extra." },
];

export function toCatalog(): Catalog {
  return {
    slug: "packaging",
    itemLabel: { one: "box style", many: "box styles" },
    categories: [{ id: "boxes", name: "Corrugated boxes" }],
    items: STYLES.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      category: "boxes",
      summary: `${s.name} (${s.code}). ${s.detail} Used for ${s.use.toLowerCase()}.`,
      specs: [
        ["Style", s.code],
        ["Minimum order", s.moq],
        ["Board", "3, 5 or 7 ply"],
      ],
      moq: s.moq,
    })),
    faq: FAQ,
    address: "C-63, Phase II, Noida 201305",
    hours: "Mon to Sat, 9 AM to 6 PM",
    terms: ["Plain boxes in 5 to 7 days", "Printed in 10 to 12 days", "Free NCR delivery above ₹40,000"],
  };
}
