import type { Catalog } from "../meta";
import type { Motif } from "./Block";

export type Collection = { id: string; name: string; season: string; story: string; palette: string[] };
export type Product = {
  code: string;
  name: string;
  collection: string;
  type: string;
  size: string;
  fabric: string;
  fob: number; // USD
  moq: number;
  motif: Motif;
  ground: string;
  ink: string;
  ink2?: string;
  seed: number;
};

export const COLLECTIONS: Collection[] = [
  {
    id: "neel",
    name: "Neel",
    season: "Spring Summer 2027",
    story: "Indigo dabu: mud resist pressed by hand, dipped in indigo vats three times, washed in the river-fed tanks behind the print shed.",
    palette: ["#23304A", "#3F5A86", "#E9E3D6"],
  },
  {
    id: "gulmohar",
    name: "Gulmohar",
    season: "Spring Summer 2027",
    story: "Sanganeri florals in madder red and leaf green on soft white cotton, printed with three blocks per motif.",
    palette: ["#B23A2E", "#5E7B4A", "#F4EFE6"],
  },
  {
    id: "mitti",
    name: "Mitti",
    season: "Autumn Winter 2026",
    story: "Bagru earth tones: harda yellow, iron black and alizarin, natural dyes on handloom cotton.",
    palette: ["#8A5A2B", "#2B2622", "#D9C7A3"],
  },
];

export const PRODUCTS: Product[] = [
  { code: "AHC-N101", name: "Dabu dot cushion cover", collection: "neel", type: "Cushion covers", size: "45 x 45 cm", fabric: "Cotton cambric 60s", fob: 3.4, moq: 300, motif: "dabu", ground: "#23304A", ink: "#E9E3D6", seed: 3 },
  { code: "AHC-N104", name: "Indigo trellis table runner", collection: "neel", type: "Table linen", size: "40 x 180 cm", fabric: "Handloom cotton", fob: 6.8, moq: 200, motif: "trellis", ground: "#2D3F63", ink: "#E9E3D6", seed: 8 },
  { code: "AHC-N108", name: "Indigo stripe napkin, set of 4", collection: "neel", type: "Table linen", size: "45 x 45 cm", fabric: "Cotton slub", fob: 5.2, moq: 300, motif: "stripe", ground: "#E9E3D6", ink: "#23304A", seed: 4 },
  { code: "AHC-N112", name: "Dabu leaf quilt", collection: "neel", type: "Quilts & throws", size: "230 x 260 cm", fabric: "Cotton voile, cotton fill", fob: 38, moq: 100, motif: "leaf", ground: "#1F2B45", ink: "#9FB3D6", ink2: "#E9E3D6", seed: 12 },
  { code: "AHC-G201", name: "Gulmohar phool tablecloth", collection: "gulmohar", type: "Table linen", size: "150 x 250 cm", fabric: "Cotton cambric 60s", fob: 14.5, moq: 150, motif: "phool", ground: "#F4EFE6", ink: "#B23A2E", ink2: "#5E7B4A", seed: 5 },
  { code: "AHC-G204", name: "Buti cushion cover", collection: "gulmohar", type: "Cushion covers", size: "50 x 50 cm", fabric: "Cotton duck", fob: 3.9, moq: 300, motif: "buti", ground: "#F4EFE6", ink: "#B23A2E", ink2: "#5E7B4A", seed: 9 },
  { code: "AHC-G209", name: "Floral apron", collection: "gulmohar", type: "Kitchen", size: "70 x 85 cm", fabric: "Cotton canvas", fob: 4.6, moq: 300, motif: "phool", ground: "#FBF7F0", ink: "#C2553F", ink2: "#5E7B4A", seed: 14 },
  { code: "AHC-G213", name: "Leaf bedspread", collection: "gulmohar", type: "Quilts & throws", size: "225 x 270 cm", fabric: "Cotton cambric", fob: 17.8, moq: 150, motif: "leaf", ground: "#F4EFE6", ink: "#5E7B4A", ink2: "#B23A2E", seed: 21 },
  { code: "AHC-M301", name: "Harda buti throw", collection: "mitti", type: "Quilts & throws", size: "130 x 170 cm", fabric: "Handloom cotton", fob: 11.2, moq: 150, motif: "buti", ground: "#D9C7A3", ink: "#2B2622", ink2: "#8A5A2B", seed: 6 },
  { code: "AHC-M305", name: "Earth stripe table runner", collection: "mitti", type: "Table linen", size: "40 x 200 cm", fabric: "Handloom cotton", fob: 6.2, moq: 200, motif: "stripe", ground: "#D9C7A3", ink: "#8A5A2B", ink2: "#2B2622", seed: 2 },
  { code: "AHC-M308", name: "Trellis cushion cover", collection: "mitti", type: "Cushion covers", size: "45 x 45 cm", fabric: "Cotton duck", fob: 3.6, moq: 300, motif: "trellis", ground: "#E6D9BE", ink: "#2B2622", ink2: "#8A5A2B", seed: 17 },
  { code: "AHC-M312", name: "Natural dye tote", collection: "mitti", type: "Bags", size: "38 x 42 cm", fabric: "Cotton canvas 10 oz", fob: 3.1, moq: 500, motif: "dabu", ground: "#8A5A2B", ink: "#E6D9BE", seed: 11 },
];

export const FAQ = [
  { q: "What are your payment terms?", a: "30% advance by T/T with the order, 70% against copy of the bill of lading. Letters of credit at sight for repeat buyers." },
  { q: "What is the minimum per design?", a: "Usually 300 pieces per design per colourway, 100 to 200 for quilts and tablecloths. Mixed containers are welcome." },
  { q: "How long does production take?", a: "75 to 90 days after sample approval for natural dyes and indigo, 60 days for pigment prints." },
  { q: "Can we develop our own designs?", a: "Yes. Send artwork or a mood board. We carve new blocks in 10 to 15 days and send strike-offs on your base fabric." },
  { q: "Which port do you ship from?", a: "FOB ICD Jaipur (Kanakpura) or FOB Mundra. CIF quotes on request." },
  { q: "Do you send samples?", a: "Yes, by courier. Development samples are charged at cost and refunded against the first order." },
];

export function toCatalog(): Catalog {
  return {
    slug: "export-house",
    itemLabel: { one: "product", many: "products" },
    categories: COLLECTIONS.map((c) => ({ id: c.id, name: c.name, blurb: c.story })),
    items: PRODUCTS.map((p) => ({
      id: p.code.toLowerCase(),
      code: p.code,
      name: p.name,
      category: p.collection,
      summary: `${p.type}, ${p.size}, ${p.fabric}. Hand block printed in Jaipur.`,
      specs: [
        ["Size", p.size],
        ["Fabric", p.fabric],
        ["Collection", COLLECTIONS.find((c) => c.id === p.collection)?.name ?? ""],
      ],
      moq: `${p.moq} pieces per colourway`,
      price: `US$ ${p.fob.toFixed(2)} FOB ICD Jaipur`,
      tags: [p.type.toLowerCase(), p.motif],
    })),
    faq: FAQ,
    address: "G-118, RIICO Industrial Area, Sitapura, Jaipur 302022",
    hours: "Mon to Sat, 9:30 AM to 6:30 PM IST",
    terms: ["30% advance, 70% against B/L copy", "FOB ICD Jaipur or Mundra", "75 to 90 days production", "300 pcs per design per colourway"],
  };
}
