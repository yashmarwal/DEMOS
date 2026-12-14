import type { Catalog } from "../meta";
import type { PartKind } from "./Drawing";

export type Family = {
  id: string;
  name: string;
  kind: PartKind;
  material: string;
  size: string;
  tolerance: string;
  batch: string;
  for: string;
  ops: string[];
};

export const FAMILIES: Family[] = [
  { id: "shafts", name: "Shafts and spindles", kind: "shaft", material: "EN8, EN19, EN24, SS 410", size: "Ø6 to Ø80, up to 450 long", tolerance: "±0.01 on bearing seats", batch: "200 to 20,000", for: "Pump and motor OEMs", ops: ["CNC turning", "Keyway milling", "Induction hardening", "Cylindrical grinding"] },
  { id: "flanges", name: "Flanges and covers", kind: "flange", material: "SG iron, MS, SS 304/316", size: "Ø40 to Ø300", tolerance: "±0.02 on spigot", batch: "100 to 5,000", for: "Valve and gearbox makers", ops: ["CNC turning", "VMC drilling", "Tapping", "Leak test on request"] },
  { id: "bushes", name: "Bushes and sleeves", kind: "bush", material: "Phosphor bronze, EN8, Delrin", size: "Ø8 to Ø120", tolerance: "H7 bores, p6 outside", batch: "500 to 50,000", for: "Agricultural and auto parts", ops: ["Bar-fed CNC turning", "Honing", "Oil grooves"] },
  { id: "valves", name: "Valve bodies", kind: "valve", material: "CF8, CF8M, WCB castings", size: '½" to 4"', tolerance: "Port alignment within 0.05", batch: "50 to 2,000", for: "Valve assemblers, Rajkot and Ahmedabad", ops: ["HMC machining", "Threading BSP/NPT", "Hydro test"] },
  { id: "manifolds", name: "Hydraulic blocks", kind: "manifold", material: "EN8, aluminium 6061", size: "Up to 300 × 200 × 150", tolerance: "±0.02 between bores", batch: "20 to 1,000", for: "Hydraulic power pack makers", ops: ["VMC 4-axis", "Deep hole drilling", "Deburring and plugging"] },
  { id: "gears", name: "Gear blanks", kind: "gear", material: "EN353, 20MnCr5", size: "Ø30 to Ø250", tolerance: "Runout within 0.02", batch: "100 to 10,000", for: "Gearbox and tractor parts makers", ops: ["CNC turning", "Broaching", "Sent out for hobbing"] },
];

export const MACHINES: [string, string, string, string][] = [
  ["CNC turning centres", "LMW Smarturn, Ace Jobber XL", "8", "Ø6 to Ø300 swing, bar-fed up to Ø52"],
  ["Vertical machining", "BFW Gaurav, Ace MCV 450", "5", "Bed 1000 × 500, 4th axis on two"],
  ["Horizontal machining", "Makino a51nx", "1", "Pallet 400 × 400, for valve bodies"],
  ["Cylindrical grinding", "HMT G13", "2", "Up to Ø120 × 500"],
  ["Induction hardening", "In-house, 30 kW", "1", "Case depth 1 to 3 mm"],
  ["Traub automats", "Bar automats", "6", "Ø4 to Ø32, high volume bushes"],
];

export const INSTRUMENTS: [string, string][] = [
  ["CMM", "Accurate Spectra 7.6.5, calibrated yearly"],
  ["Contour and roughness", "Mitutoyo SJ-210 surface tester"],
  ["Height and bore", "Digital height gauge, bore gauges 6 to 160"],
  ["Hardness", "Rockwell and Brinell testers"],
  ["Thread", "Plug and ring gauges, metric, BSP, NPT"],
  ["Profile projector", "300 mm screen"],
];

export const FAQ = [
  { q: "Do you work from our drawing?", a: "Yes, that is all we do. Send a PDF with tolerances and material, and a STEP file if you have one. We do not make our own products." },
  { q: "What do you need for a quote?", a: "Drawing, material, annual quantity, batch size and finish. If heat treatment or plating is needed, say so on the drawing." },
  { q: "How fast is a first sample?", a: "Usually 10 to 15 working days from drawing approval, including a dimensional report with the samples." },
  { q: "Which documents come with each lot?", a: "Inspection report, material test certificate from the bar or casting supplier, and PPAP level 3 for auto customers." },
  { q: "Do you hold stock for schedules?", a: "For running parts we keep one month of finished stock against an annual order and ship weekly." },
];

export function toCatalog(): Catalog {
  return {
    slug: "industrial",
    itemLabel: { one: "part family", many: "part families" },
    categories: [{ id: "parts", name: "Machined parts" }],
    items: FAMILIES.map((f) => ({
      id: f.id,
      code: f.id.toUpperCase(),
      name: f.name,
      category: "parts",
      summary: `${f.name} in ${f.material}, ${f.size}. Made to drawing for ${f.for.toLowerCase()}.`,
      specs: [
        ["Material", f.material],
        ["Size range", f.size],
        ["Tolerance", f.tolerance],
        ["Batch", f.batch],
      ],
      moq: f.batch.split(" to ")[0] + " pieces",
      tags: f.ops,
    })),
    faq: FAQ,
    address: "Plot 4412, Road M, Aji GIDC Phase IV, Rajkot 360003",
    hours: "Two shifts, Mon to Sat. Office 9 AM to 6 PM",
    terms: ["Made to drawing only", "ISO 9001:2015", "PPAP level 3 available", "Weekly schedule dispatch"],
  };
}
