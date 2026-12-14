import type { Catalog } from "../meta";

/** A printed or woven repeat, drawn as SVG so every design has a swatch even without photos. */
export type Pattern =
  | { kind: "solid"; c: [string] }
  | { kind: "stripe"; c: [string, string, string?]; w?: number }
  | { kind: "check"; c: [string, string, string?] }
  | { kind: "dot"; c: [string, string] }
  | { kind: "buta"; c: [string, string, string?] }
  | { kind: "chevron"; c: [string, string] }
  | { kind: "ikat"; c: [string, string, string?] }
  | { kind: "leaf"; c: [string, string, string?] }
  | { kind: "jaal"; c: [string, string] };

export type StockState = "In stock" | "Low stock" | "On order";

export type Design = {
  id: string;
  code: string;
  name: string;
  category: string;
  fabric: string;
  width: string;
  gsm: number;
  rate: number; // ₹ per metre, before GST
  colours: string[];
  pattern: Pattern;
  stock: StockState;
  live: boolean;
  isNew?: boolean;
  updated: string; // ISO date
};

export const CATEGORIES = [
  { id: "prints", name: "Digital & screen prints", blurb: "Georgette, rayon and crepe bases printed in Surat. New designs every week." },
  { id: "solids", name: "Solids & dyeables", blurb: "Plain bases in stock colours, or RFD for your own dyeing and printing." },
  { id: "embroidered", name: "Embroidered", blurb: "Thread, sequin and schiffli work on georgette, net and chanderi." },
  { id: "weaves", name: "Jacquards & weaves", blurb: "Woven buta, dobby and jacquard for kurtas, lehengas and blouses." },
] as const;

export const FABRICS = ["Georgette", "Rayon", "Crepe", "Cotton cambric", "Chanderi", "Organza", "Satin", "Muslin", "Net"] as const;

export const COLOURS: { name: string; hex: string }[] = [
  { name: "Red", hex: "#B3261E" },
  { name: "Maroon", hex: "#6E1E2A" },
  { name: "Pink", hex: "#D9768F" },
  { name: "Mustard", hex: "#C99A2E" },
  { name: "Green", hex: "#3E6B48" },
  { name: "Teal", hex: "#1F6E70" },
  { name: "Blue", hex: "#2D4E8A" },
  { name: "Navy", hex: "#1D2A44" },
  { name: "Ivory", hex: "#EDE6D6" },
  { name: "Black", hex: "#1B1B1F" },
  { name: "Multicolour", hex: "conic-gradient(#B3261E,#C99A2E,#3E6B48,#2D4E8A,#B3261E)" },
];

const d = (
  n: number,
  name: string,
  category: string,
  fabric: string,
  width: string,
  gsm: number,
  rate: number,
  colours: string[],
  pattern: Pattern,
  stock: StockState = "In stock",
  isNew = false,
  daysAgo = 20,
): Design => ({
  id: `kf-${n}`,
  code: `KF-${n}`,
  name,
  category,
  fabric,
  width,
  gsm,
  rate,
  colours,
  pattern,
  stock,
  live: true,
  isNew,
  updated: new Date(Date.UTC(2026, 11, 14) - daysAgo * 864e5).toISOString().slice(0, 10),
});

export const SEED_DESIGNS: Design[] = [
  d(2141, "Kairi buta print", "prints", "Georgette", '44"', 62, 118, ["Maroon", "Mustard"], { kind: "buta", c: ["#6E1E2A", "#E2B85C", "#EDE6D6"] }, "In stock", true, 2),
  d(2138, "Bandhej dot", "prints", "Crepe", '44"', 78, 132, ["Red", "Ivory"], { kind: "dot", c: ["#B3261E", "#F3E9D6"] }, "In stock", true, 3),
  d(2136, "Leheriya chevron", "prints", "Rayon", '58"', 105, 96, ["Teal", "Mustard"], { kind: "chevron", c: ["#1F6E70", "#E2B85C"] }, "In stock", true, 4),
  d(2133, "Ikat diamond", "prints", "Cotton cambric", '58"', 98, 84, ["Navy", "Ivory"], { kind: "ikat", c: ["#1D2A44", "#EDE6D6", "#B3261E"] }, "Low stock", true, 5),
  d(2129, "Neem leaf trail", "prints", "Muslin", '44"', 70, 109, ["Green", "Ivory"], { kind: "leaf", c: ["#F1EAD8", "#3E6B48", "#A8B98A"] }, "In stock", true, 6),
  d(2124, "Pin stripe", "prints", "Rayon", '58"', 110, 79, ["Blue", "Ivory"], { kind: "stripe", c: ["#F1EAD8", "#2D4E8A"], w: 2 }, "In stock", false, 9),
  d(2117, "Madras check", "prints", "Cotton cambric", '58"', 102, 88, ["Red", "Navy", "Mustard"], { kind: "check", c: ["#B3261E", "#1D2A44", "#E2B85C"] }, "In stock", false, 12),
  d(2112, "Phulkari jaal", "prints", "Georgette", '44"', 62, 124, ["Pink", "Mustard"], { kind: "jaal", c: ["#D9768F", "#F3D9A6"] }, "In stock", false, 14),
  d(2108, "Small buta, two colour", "prints", "Crepe", '44"', 78, 128, ["Navy", "Pink"], { kind: "buta", c: ["#1D2A44", "#D9768F", "#E2B85C"] }, "Low stock", false, 18),
  d(2101, "Broad stripe", "prints", "Rayon", '58"', 110, 82, ["Mustard", "Maroon"], { kind: "stripe", c: ["#E2B85C", "#6E1E2A", "#F1EAD8"], w: 8 }, "On order", false, 24),
  d(1180, "Georgette 60 gram, RFD", "solids", "Georgette", '44"', 60, 54, ["Ivory"], { kind: "solid", c: ["#F3EEE2"] }, "In stock", false, 30),
  d(1176, "Rayon 14 kg, dyed", "solids", "Rayon", '58"', 120, 72, ["Black", "Navy", "Maroon", "Green"], { kind: "solid", c: ["#1D2A44"] }, "In stock", false, 32),
  d(1171, "Satin, 120 shades", "solids", "Satin", '44"', 88, 68, ["Red", "Pink", "Teal", "Black"], { kind: "solid", c: ["#8C1F2E"] }, "In stock", false, 35),
  d(1166, "Cotton cambric, PFD", "solids", "Cotton cambric", '58"', 100, 62, ["Ivory"], { kind: "solid", c: ["#EEE8DA"] }, "In stock", false, 38),
  d(1162, "Organza, dyed", "solids", "Organza", '44"', 34, 92, ["Pink", "Mustard", "Teal"], { kind: "solid", c: ["#E9B7A8"] }, "Low stock", false, 40),
  d(3054, "Sequin jaal on georgette", "embroidered", "Georgette", '44"', 92, 315, ["Black", "Maroon"], { kind: "jaal", c: ["#1B1B1F", "#C9A55C"] }, "In stock", true, 4),
  d(3049, "Thread buti on chanderi", "embroidered", "Chanderi", '44"', 70, 268, ["Ivory", "Pink"], { kind: "buta", c: ["#EDE6D6", "#C26A7A", "#C9A55C"] }, "In stock", false, 11),
  d(3041, "Schiffli border", "embroidered", "Cotton cambric", '44"', 110, 186, ["Ivory", "Blue"], { kind: "leaf", c: ["#F4F0E6", "#9FB1CF", "#2D4E8A"] }, "In stock", false, 16),
  d(3036, "Net with cutdana", "embroidered", "Net", '44"', 48, 342, ["Pink", "Ivory"], { kind: "dot", c: ["#E7C3C7", "#B8956A"] }, "On order", false, 26),
  d(4022, "Banarasi buta jacquard", "weaves", "Satin", '44"', 140, 245, ["Maroon", "Mustard"], { kind: "buta", c: ["#5E1A24", "#D4A84A", "#D4A84A"] }, "In stock", true, 5),
  d(4017, "Dobby stripe", "weaves", "Cotton cambric", '58"', 125, 118, ["Ivory", "Navy"], { kind: "stripe", c: ["#ECE5D5", "#C9C0AC"], w: 3 }, "In stock", false, 13),
  d(4013, "Chanderi zari check", "weaves", "Chanderi", '44"', 74, 212, ["Ivory", "Mustard"], { kind: "check", c: ["#EFE7D2", "#C9A55C"] }, "Low stock", false, 19),
  d(4008, "Woven ikat", "weaves", "Cotton cambric", '44"', 118, 164, ["Maroon", "Ivory", "Navy"], { kind: "ikat", c: ["#6E1E2A", "#EDE6D6", "#1D2A44"] }, "In stock", false, 22),
  d(4003, "Jacquard jaal", "weaves", "Satin", '44"', 150, 228, ["Teal", "Mustard"], { kind: "jaal", c: ["#1F5E60", "#C9A55C"] }, "In stock", false, 28),
];

export const SEED_CONTENT = {
  announcement: "Dispatch from stock within 48 hours. New prints added every Monday.",
  heroTitle: "Running fabrics for shops and garment units, sold by the than.",
  heroText:
    "Prints, solids, embroidered and woven bases from our Ring Road warehouse. Pick designs by code, ask for stock and rates on WhatsApp, and we dispatch by your transport the same week.",
};
export type TextileContent = typeof SEED_CONTENT;

export const FAQ = [
  {
    q: "What is the minimum I can order?",
    a: "One than per design, which is 40 to 45 metres depending on the fabric. Solids and dyeables can be cut in 20 metre lots for regular buyers.",
  },
  {
    q: "Are the rates on the website final?",
    a: "They are per metre, before 5% GST, for one-than orders. Rates drop at 10 than and above. We confirm the final rate on WhatsApp before you pay.",
  },
  {
    q: "Can I see the fabric before ordering?",
    a: "Yes. We courier a swatch card of up to 10 designs. It is free for registered GST buyers; for others, ₹150 is adjusted against your first order.",
  },
  {
    q: "How do you send goods?",
    a: "By the transport you name, or ours to Delhi, Jaipur, Mumbai, Kolkata and Hyderabad. We share the LR copy on WhatsApp the day it is booked.",
  },
  {
    q: "Do you give credit?",
    a: "New buyers pay full advance for the first two orders. After that, regular shops get 30 days on agreed limits.",
  },
  {
    q: "Do you take returns?",
    a: "We replace a than with a weaving or printing fault if you tell us within 7 days of delivery, before cutting. Cut fabric cannot be returned.",
  },
];

/** Shape used by the catalogue assistant demo. */
export function toCatalog(designs: Design[]): Catalog {
  return {
    slug: "textile",
    itemLabel: { one: "design", many: "designs" },
    categories: CATEGORIES.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb })),
    items: designs
      .filter((x) => x.live)
      .map((x) => ({
        id: x.id,
        code: x.code,
        name: x.name,
        category: x.category,
        summary: `${x.fabric}, ${x.width} wide, ${x.gsm} GSM. Colours: ${x.colours.join(", ")}.`,
        specs: [
          ["Fabric", x.fabric],
          ["Width", x.width],
          ["Weight", `${x.gsm} GSM`],
          ["Stock", x.stock],
        ],
        moq: "1 than (40 to 45 m)",
        price: `₹${x.rate} per metre + 5% GST`,
        tags: [x.fabric.toLowerCase(), ...x.colours.map((c) => c.toLowerCase())],
      })),
    faq: FAQ,
    address: "Shop 214, Kesar Textile Market, Ring Road, Surat 395002",
    hours: "Mon to Sat, 10 AM to 7:30 PM. Sunday closed.",
    terms: ["Rates per metre before 5% GST", "Minimum one than per design", "Dispatch within 48 hours from stock", "Swatch cards couriered on request"],
  };
}
