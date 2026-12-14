import type { Catalog } from "../meta";

export type Chem = {
  code: string;
  name: string;
  cas: string;
  cat: "intermediates" | "auxiliaries" | "water";
  form: string;
  assay: string;
  props: [string, string][];
  packing: string[];
  uses: string;
  ghs: ("corrosive" | "irritant" | "environment" | "oxidiser" | "none")[];
  hs: string;
};

export const CATS = [
  { id: "intermediates", name: "Dye and pigment intermediates", blurb: "Naphthalene and vinyl sulphone based intermediates for reactive dye makers." },
  { id: "auxiliaries", name: "Textile auxiliaries", blurb: "Wetting, levelling and fixing agents for dye houses and process houses." },
  { id: "water", name: "Water treatment", blurb: "Coagulants, antiscalants and disinfectants for ETPs, boilers and cooling towers." },
] as const;

export const CHEMS: Chem[] = [
  {
    code: "CSC-I-101",
    name: "2-Naphthol",
    cas: "135-19-3",
    cat: "intermediates",
    form: "Off-white flakes",
    assay: "≥ 99.0%",
    props: [["Melting point", "121 to 123 °C"], ["Moisture", "≤ 0.3%"], ["Naphthalene", "≤ 0.1%"], ["Iron", "≤ 20 ppm"]],
    packing: ["25 kg HDPE bag with liner", "500 kg jumbo bag"],
    uses: "Azo dyes and pigments, antioxidants for rubber.",
    ghs: ["irritant", "environment"],
    hs: "2907 15 10",
  },
  {
    code: "CSC-I-104",
    name: "H-Acid (monosodium salt)",
    cas: "5460-09-3",
    cat: "intermediates",
    form: "Grey to off-white powder",
    assay: "≥ 80% (by nitrite)",
    props: [["Moisture", "≤ 8%"], ["Insolubles", "≤ 0.5%"], ["pH (1%)", "2.0 to 3.5"]],
    packing: ["25 kg bag", "50 kg fibre drum"],
    uses: "Reactive and direct dyes, black and navy shades.",
    ghs: ["irritant"],
    hs: "2922 21 90",
  },
  {
    code: "CSC-I-108",
    name: "Vinyl sulphone ester (para base ester)",
    cas: "2494-89-5",
    cat: "intermediates",
    form: "Off-white powder",
    assay: "≥ 96%",
    props: [["Moisture", "≤ 1.0%"], ["Free amine", "≤ 0.5%"], ["Iron", "≤ 30 ppm"]],
    packing: ["25 kg bag", "50 kg fibre drum"],
    uses: "Reactive dyes of the vinyl sulphone class.",
    ghs: ["irritant"],
    hs: "2930 90 99",
  },
  {
    code: "CSC-A-201",
    name: "Non-ionic wetting agent CW-60",
    cas: "Mixture",
    cat: "auxiliaries",
    form: "Clear, pale yellow liquid",
    assay: "60% active",
    props: [["pH (1%)", "6.0 to 7.5"], ["Ionic nature", "Non-ionic"], ["Wetting time (1 g/L)", "< 5 s"], ["Cloud point", "55 to 60 °C"]],
    packing: ["50 kg HDPE carboy", "200 kg drum", "1,000 kg IBC"],
    uses: "Scouring, bleaching and dyeing of cotton and blends.",
    ghs: ["irritant"],
    hs: "3402 42 00",
  },
  {
    code: "CSC-A-205",
    name: "Levelling agent LV-30 for reactive dyes",
    cas: "Mixture",
    cat: "auxiliaries",
    form: "Amber liquid",
    assay: "30% solids",
    props: [["pH (1%)", "6.5 to 8.0"], ["Ionic nature", "Anionic"], ["Foam", "Low"]],
    packing: ["50 kg carboy", "200 kg drum"],
    uses: "Even shades in exhaust dyeing of cotton yarn and knits.",
    ghs: ["none"],
    hs: "3809 91 90",
  },
  {
    code: "CSC-A-209",
    name: "Cationic dye fixer FX-50",
    cas: "Mixture",
    cat: "auxiliaries",
    form: "Viscous, colourless liquid",
    assay: "50% solids",
    props: [["pH (1%)", "4.5 to 6.0"], ["Ionic nature", "Cationic"], ["Formaldehyde", "Free"]],
    packing: ["50 kg carboy", "200 kg drum", "1,000 kg IBC"],
    uses: "Improves wet fastness of reactive and direct dyeings.",
    ghs: ["irritant", "environment"],
    hs: "3809 91 90",
  },
  {
    code: "CSC-W-301",
    name: "Poly aluminium chloride (PAC) 30%",
    cas: "1327-41-9",
    cat: "water",
    form: "Pale yellow powder",
    assay: "Al₂O₃ 30% ± 1",
    props: [["Basicity", "40 to 60%"], ["Insolubles", "≤ 0.5%"], ["pH (1%)", "3.5 to 5.0"]],
    packing: ["25 kg bag", "1,000 kg jumbo bag"],
    uses: "Coagulant for raw water, ETPs and paper mills.",
    ghs: ["corrosive"],
    hs: "2827 32 00",
  },
  {
    code: "CSC-W-304",
    name: "Ferric chloride solution 40%",
    cas: "7705-08-0",
    cat: "water",
    form: "Dark brown liquid",
    assay: "FeCl₃ ≥ 40%",
    props: [["Specific gravity", "1.40 to 1.45"], ["Free acid", "≤ 0.5%"], ["Ferrous", "≤ 0.3%"]],
    packing: ["35 kg carboy", "1,200 kg IBC", "Tanker"],
    uses: "Coagulation and phosphate removal in effluent treatment.",
    ghs: ["corrosive"],
    hs: "2827 39 90",
  },
  {
    code: "CSC-W-307",
    name: "HEDP 60% (antiscalant)",
    cas: "2809-21-4",
    cat: "water",
    form: "Clear, colourless liquid",
    assay: "≥ 60%",
    props: [["Phosphorous acid", "≤ 2%"], ["Chloride", "≤ 0.1%"], ["Iron", "≤ 20 ppm"]],
    packing: ["30 kg carboy", "250 kg drum", "1,250 kg IBC"],
    uses: "Scale and corrosion control in cooling towers and boilers.",
    ghs: ["corrosive"],
    hs: "2931 49 90",
  },
  {
    code: "CSC-W-310",
    name: "Sodium hypochlorite 12%",
    cas: "7681-52-9",
    cat: "water",
    form: "Greenish yellow liquid",
    assay: "Available chlorine ≥ 12%",
    props: [["Free alkali", "0.5 to 1.0%"], ["Specific gravity", "1.20"]],
    packing: ["30 kg carboy", "Tanker within 200 km"],
    uses: "Disinfection of drinking water, swimming pools and ETP outlets.",
    ghs: ["corrosive", "environment", "oxidiser"],
    hs: "2828 90 11",
  },
];

export const FAQ = [
  { q: "Can I get a sample before ordering?", a: "Yes. 250 g or 500 ml samples are sent with a COA. Courier is charged at cost for overseas addresses." },
  { q: "Which documents come with each lot?", a: "Certificate of analysis for the batch, tax invoice, e-way bill and the safety data sheet with the first supply." },
  { q: "What is the minimum order?", a: "One pallet for intermediates (500 kg to 1 tonne). For auxiliaries and water chemicals, one carboy for trials, then 1 tonne." },
  { q: "Do you export?", a: "Yes, to Bangladesh, Turkey, Vietnam and Egypt. FOB Nhava Sheva or Mundra, DG packing per IMDG where needed." },
];

export function toCatalog(): Catalog {
  return {
    slug: "chemicals",
    itemLabel: { one: "product", many: "products" },
    categories: CATS.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb })),
    items: CHEMS.map((c) => ({
      id: c.code.toLowerCase(),
      code: c.code,
      name: c.name,
      category: c.cat,
      summary: `${c.name} (CAS ${c.cas}), ${c.form.toLowerCase()}, assay ${c.assay}. Used for ${c.uses.toLowerCase()}`,
      specs: [["CAS", c.cas], ["Assay", c.assay], ["Form", c.form], ...c.props.slice(0, 2), ["Packing", c.packing.join(", ")]],
      tags: [c.cat],
    })),
    faq: FAQ,
    address: "Plot 702/3, Phase II, GIDC, Vapi 396195",
    hours: "Office Mon to Sat, 9:30 AM to 6 PM. Plant runs 24 × 7",
    terms: ["COA with every batch", "SDS with first supply", "Samples with COA", "FOB Nhava Sheva or Mundra"],
  };
}
