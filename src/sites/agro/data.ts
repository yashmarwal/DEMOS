import type { Catalog } from "../meta";
import type { SeedKind } from "./Seeds";

export type Grade = { name: string; purity: string; note: string };
export type Product = {
  id: SeedKind;
  name: string;
  botanical: string;
  hs: string;
  grades: Grade[];
  spec: [string, string][];
  harvest: number[]; // months 1..12 of arrival in mandi
  packing: string[];
  fcl: string;
  origin: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "cumin",
    name: "Cumin seed",
    botanical: "Cuminum cyminum",
    hs: "0909 31 29",
    grades: [
      { name: "Europe quality", purity: "99.5%", note: "Machine cleaned, sortexed, ETO free" },
      { name: "Singapore quality", purity: "99%", note: "Machine cleaned" },
      { name: "Gulf quality", purity: "98%", note: "Machine cleaned" },
    ],
    spec: [["Moisture", "≤ 8%"], ["Admixture", "≤ 1%"], ["Volatile oil", "≥ 2.5 ml/100 g"], ["Total ash", "≤ 9%"], ["Salmonella", "Absent in 25 g"]],
    harvest: [2, 3, 4],
    packing: ["25 kg PP bag", "25 kg paper bag with liner", "50 kg jute bag"],
    fcl: "18 to 19 tonnes in a 20 ft",
    origin: "North Gujarat and Rajasthan",
  },
  {
    id: "fennel",
    name: "Fennel seed",
    botanical: "Foeniculum vulgare",
    hs: "0909 61 29",
    grades: [
      { name: "Lucknowi, sortex", purity: "99.5%", note: "Thin, bright green, for mukhwas" },
      { name: "Europe quality", purity: "99%", note: "Sortexed, low pesticide" },
      { name: "Machine clean", purity: "98%", note: "Bold, for spice grinders" },
    ],
    spec: [["Moisture", "≤ 9%"], ["Admixture", "≤ 1%"], ["Volatile oil", "≥ 1.5 ml/100 g"], ["Colour", "Green to greenish yellow"]],
    harvest: [2, 3],
    packing: ["25 kg PP bag", "25 kg paper bag"],
    fcl: "14 to 15 tonnes in a 20 ft",
    origin: "Unjha, Mehsana, Banaskantha",
  },
  {
    id: "coriander",
    name: "Coriander seed",
    botanical: "Coriandrum sativum",
    hs: "0909 21 00",
    grades: [
      { name: "Eagle, sortex", purity: "99%", note: "Bold, bright, for retail packs" },
      { name: "Badami", purity: "98%", note: "Brownish, for grinding" },
      { name: "Split", purity: "98%", note: "For dal and blends" },
    ],
    spec: [["Moisture", "≤ 9%"], ["Admixture", "≤ 1%"], ["Split seeds", "≤ 5%"], ["Volatile oil", "≥ 0.3 ml/100 g"]],
    harvest: [3, 4],
    packing: ["25 kg PP bag", "40 kg jute bag"],
    fcl: "12 tonnes in a 20 ft",
    origin: "Rajasthan, Madhya Pradesh, Gujarat",
  },
  {
    id: "fenugreek",
    name: "Fenugreek seed",
    botanical: "Trigonella foenum-graecum",
    hs: "0910 99 13",
    grades: [
      { name: "Sortex", purity: "99%", note: "Bright yellow, uniform" },
      { name: "Machine clean", purity: "98.5%", note: "For grinding and extraction" },
    ],
    spec: [["Moisture", "≤ 10%"], ["Admixture", "≤ 1%"], ["Total ash", "≤ 7%"]],
    harvest: [3, 4],
    packing: ["25 kg PP bag", "50 kg PP bag"],
    fcl: "19 to 20 tonnes in a 20 ft",
    origin: "Rajasthan, Gujarat",
  },
  {
    id: "psyllium",
    name: "Psyllium seed and husk",
    botanical: "Plantago ovata",
    hs: "1211 90 32",
    grades: [
      { name: "Husk 99% purity", purity: "99%", note: "For pharma and supplements" },
      { name: "Husk 85% purity", purity: "85%", note: "For animal feed" },
      { name: "Seed", purity: "99%", note: "Cleaned, for processors" },
    ],
    spec: [["Moisture", "≤ 12%"], ["Swell volume (husk)", "≥ 40 ml/g"], ["Light extraneous matter", "≤ 1%"], ["TPC", "< 10⁵ cfu/g on request"]],
    harvest: [3, 4],
    packing: ["25 kg paper bag with liner", "Pharma packing on request"],
    fcl: "11 tonnes husk in a 20 ft",
    origin: "Unjha and north Gujarat",
  },
  {
    id: "turmeric",
    name: "Turmeric fingers",
    botanical: "Curcuma longa",
    hs: "0910 30 20",
    grades: [
      { name: "Salem, double polished", purity: "Curcumin 3 to 4%", note: "Bright, for retail" },
      { name: "Rajapuri", purity: "Curcumin 5 to 6%", note: "For grinding" },
      { name: "Lakadong", purity: "Curcumin 7%+", note: "For extraction and premium" },
    ],
    spec: [["Moisture", "≤ 10%"], ["Bulbs and pieces", "≤ 5%"], ["Lead chromate", "Absent"], ["Aflatoxin", "On request"]],
    harvest: [1, 2, 3, 4],
    packing: ["25 kg PP bag", "50 kg jute bag"],
    fcl: "18 tonnes in a 20 ft",
    origin: "Tamil Nadu, Maharashtra, Meghalaya",
  },
];

export const FAQ = [
  { q: "Do you offer ETO-free and steam sterilised material?", a: "Yes. Steam sterilisation is done at a partner plant in Unjha; the certificate travels with the documents." },
  { q: "What tests come with a shipment?", a: "Our own lab report for physical parameters, plus a third-party report from an NABL lab for pesticide residue and micro on request." },
  { q: "What are your payment terms?", a: "CAD (cash against documents) through bank, or 30% advance and balance against B/L. LC at sight for new buyers." },
  { q: "Can we buy less than a container?", a: "LCL from 2 tonnes for first trials. Prices are best on FCL." },
];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function toCatalog(): Catalog {
  return {
    slug: "agro",
    itemLabel: { one: "product", many: "products" },
    categories: [{ id: "spices", name: "Seed spices" }],
    items: PRODUCTS.map((p) => ({
      id: p.id,
      code: p.hs,
      name: p.name,
      category: "spices",
      summary: `${p.name} (${p.botanical}) from ${p.origin}. Grades: ${p.grades.map((g) => g.name).join(", ")}.`,
      specs: [...p.spec.slice(0, 3), ["Container", p.fcl]],
      tags: p.grades.map((g) => g.name),
    })),
    faq: FAQ,
    address: "Plot 31, APMC Market Yard area, Unjha 384170, Gujarat",
    hours: "Mon to Sat, 9 AM to 7 PM IST",
    terms: ["CAD through bank or 30/70", "FOB Mundra or Pipavav", "LCL from 2 tonnes"],
  };
}
