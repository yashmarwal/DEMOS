import type { Catalog } from "../meta";
import type { FlatKind } from "./Flats";

export type Style = {
  code: string;
  name: string;
  kind: FlatKind;
  category: "tops" | "fleece" | "bottoms" | "women";
  fabric: string;
  gsm: string;
  moq: number;
  price: [number, number]; // ₹ per piece ex-factory, plain, for MOQ
  sampling: string;
  notes: string;
  fits: string[];
};

export const STYLE_CATS = [
  { id: "tops", name: "Tees & polos" },
  { id: "fleece", name: "Fleece & sweats" },
  { id: "bottoms", name: "Joggers & shorts" },
  { id: "women", name: "Women's knits" },
] as const;

export const STYLES: Style[] = [
  { code: "NK-T01", name: "Crew neck tee", kind: "tee", category: "tops", fabric: "100% combed cotton single jersey", gsm: "160 to 220", moq: 300, price: [165, 240], sampling: "7 days", notes: "Our highest-volume style. Side-seamed, taped neck, twin-needle hems.", fits: ["Regular", "Oversized", "Boxy"] },
  { code: "NK-T04", name: "Henley tee", kind: "henley", category: "tops", fabric: "Cotton slub jersey", gsm: "180", moq: 300, price: [210, 280], sampling: "8 days", notes: "Three-button placket, self fabric or rib collar.", fits: ["Regular", "Slim"] },
  { code: "NK-P02", name: "Piqué polo", kind: "polo", category: "tops", fabric: "Cotton or poly-cotton piqué", gsm: "200 to 240", moq: 300, price: [285, 380], sampling: "9 days", notes: "Flat-knit collar and cuffs knitted to your colour, two or three buttons.", fits: ["Regular", "Slim"] },
  { code: "NK-T09", name: "Tank top", kind: "tank", category: "tops", fabric: "Cotton or modal jersey", gsm: "150 to 180", moq: 300, price: [135, 190], sampling: "6 days", notes: "Bound armholes and neck, gym and loungewear ranges.", fits: ["Regular", "Racer back"] },
  { code: "NK-F01", name: "Crew sweatshirt", kind: "sweat", category: "fleece", fabric: "Cotton or CVC 3-thread fleece", gsm: "280 to 340", moq: 300, price: [395, 520], sampling: "10 days", notes: "Brushed inside, ribbed cuffs and hem, optional side panels.", fits: ["Regular", "Oversized"] },
  { code: "NK-F03", name: "Pullover hoodie", kind: "hoodie", category: "fleece", fabric: "Cotton 3-thread fleece or French terry", gsm: "300 to 360", moq: 300, price: [520, 690], sampling: "10 days", notes: "Double-layer hood, kangaroo pocket, flat or round drawcord.", fits: ["Regular", "Oversized", "Drop shoulder"] },
  { code: "NK-F06", name: "Track jacket", kind: "trackjacket", category: "fleece", fabric: "Poly interlock or cotton terry", gsm: "260 to 300", moq: 500, price: [560, 740], sampling: "12 days", notes: "Full zip with stand collar, side pockets with zips.", fits: ["Regular"] },
  { code: "NK-B01", name: "Jogger", kind: "jogger", category: "bottoms", fabric: "French terry or fleece", gsm: "260 to 320", moq: 300, price: [380, 510], sampling: "9 days", notes: "Elastic waist with drawcord, cuffed hem, side and back pockets.", fits: ["Regular", "Tapered", "Relaxed"] },
  { code: "NK-B04", name: "Lounge shorts", kind: "shorts", category: "bottoms", fabric: "Cotton terry or jersey", gsm: "220 to 280", moq: 300, price: [210, 290], sampling: "7 days", notes: "7 inch inseam standard, any length to spec.", fits: ["Regular", "Relaxed"] },
  { code: "NK-W02", name: "T-shirt dress", kind: "dress", category: "women", fabric: "Cotton modal jersey", gsm: "180 to 200", moq: 300, price: [290, 380], sampling: "9 days", notes: "Midi or mini length, side slits optional.", fits: ["Relaxed", "Bodycon"] },
];

export function toCatalog(): Catalog {
  return {
    slug: "garments",
    itemLabel: { one: "style", many: "styles" },
    categories: STYLE_CATS.map((c) => ({ id: c.id, name: c.name })),
    items: STYLES.map((s) => ({
      id: s.code.toLowerCase(),
      code: s.code,
      name: s.name,
      category: s.category,
      summary: `${s.fabric}, ${s.gsm} GSM. ${s.notes}`,
      specs: [
        ["Fabric", s.fabric],
        ["GSM", s.gsm],
        ["Sampling", s.sampling],
        ["Fits", s.fits.join(", ")],
      ],
      moq: `${s.moq} pieces per style, sizes can be split`,
      price: `₹${s.price[0]} to ₹${s.price[1]} per piece ex-factory, plain`,
      tags: [s.kind, ...s.fabric.toLowerCase().split(/[\s,]+/)],
    })),
    faq: FAQ,
    address: "SF 112, Kangeyam Road, Tiruppur 641604",
    hours: "Mon to Sat, 9 AM to 6:30 PM",
    terms: ["300 pieces per style per colour", "Sampling 7 to 12 days", "Bulk 30 to 45 days after PP approval", "50% advance, balance before dispatch"],
  };
}

export const FAQ = [
  { q: "What is your minimum order?", a: "300 pieces per style per colour. You can split those across sizes. For a first order we can do 200 pieces at a small surcharge." },
  { q: "Do you make samples before bulk?", a: "Yes. A proto sample in 7 to 12 days, then a pre-production sample in your fabric and trims. Sampling is charged and adjusted against the bulk order." },
  { q: "Can you source fabric and trims?", a: "Yes. We knit, dye and compact fabric inside the Tiruppur cluster, and source labels, tags and packaging to your artwork." },
  { q: "Do you print and embroider?", a: "Screen print, puff, DTF and embroidery are done in-house or with two partner units next door. Placement and technique go on the tech pack." },
  { q: "How long does bulk take?", a: "30 to 45 days after pre-production sample approval, depending on fabric, print and quantity." },
  { q: "What are the payment terms?", a: "50% advance with the purchase order, balance before dispatch. GST invoice with every shipment." },
];
