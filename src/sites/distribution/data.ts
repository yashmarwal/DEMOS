import type { Catalog } from "../meta";

export type Stock = "in" | "low" | "order";
export type Sku = { code: string; name: string; cat: string; spec: string; pack: string; mrp: number; stock: Stock };

export const CATS = [
  { id: "mcb", name: "MCBs & distribution boards" },
  { id: "wire", name: "Wires & cables" },
  { id: "switch", name: "Switches & sockets" },
  { id: "light", name: "LED lighting" },
  { id: "fan", name: "Fans" },
  { id: "conduit", name: "Conduits & fittings" },
];

const s = (code: string, name: string, cat: string, spec: string, pack: string, mrp: number, stock: Stock = "in"): Sku => ({ code, name, cat, spec, pack, mrp, stock });

export const SKUS: Sku[] = [
  s("MCB-SP-06C", "MCB single pole 6 A", "mcb", "C curve, 10 kA, IS/IEC 60898", "Box of 12", 245),
  s("MCB-SP-16C", "MCB single pole 16 A", "mcb", "C curve, 10 kA", "Box of 12", 245),
  s("MCB-SP-32C", "MCB single pole 32 A", "mcb", "C curve, 10 kA", "Box of 12", 265),
  s("MCB-DP-40C", "MCB double pole 40 A", "mcb", "C curve, 10 kA", "Box of 6", 890, "low"),
  s("MCB-TP-63C", "MCB triple pole 63 A", "mcb", "C curve, 10 kA", "Box of 4", 1840),
  s("RCCB-DP-40", "RCCB double pole 40 A", "mcb", "30 mA, type AC", "Single", 2450),
  s("RCCB-FP-63", "RCCB four pole 63 A", "mcb", "100 mA, type A", "Single", 5680, "order"),
  s("DB-SPN-08", "SPN distribution board, 8 way", "mcb", "Double door, IP43", "Single", 1720),
  s("DB-TPN-06", "TPN distribution board, 6 way", "mcb", "Double door, IP43", "Single", 6150, "low"),
  s("WR-FR-1.0", "FR house wire 1.0 sq mm", "wire", "Copper, PVC, 1100 V", "90 m coil", 1540),
  s("WR-FR-1.5", "FR house wire 1.5 sq mm", "wire", "Copper, PVC, 1100 V", "90 m coil", 2190),
  s("WR-FR-2.5", "FR house wire 2.5 sq mm", "wire", "Copper, PVC, 1100 V", "90 m coil", 3480),
  s("WR-FR-4.0", "FR house wire 4.0 sq mm", "wire", "Copper, PVC, 1100 V", "90 m coil", 5420, "low"),
  s("WR-HFFR-1.5", "HFFR wire 1.5 sq mm", "wire", "Low smoke, zero halogen", "90 m coil", 2890),
  s("CB-ARM-4C-16", "Armoured cable 4 core 16 sq mm", "wire", "Aluminium, XLPE", "Per metre", 298, "order"),
  s("CB-FLX-3C-1.5", "Flexible cable 3 core 1.5 sq mm", "wire", "Copper, PVC sheathed", "100 m coil", 6250),
  s("SW-1W-6A", "1-way switch 6 A", "switch", "Modular, white", "Box of 20", 62),
  s("SW-2W-6A", "2-way switch 6 A", "switch", "Modular, white", "Box of 20", 118),
  s("SW-16A", "Power switch 16 A", "switch", "Modular, with indicator", "Box of 10", 156),
  s("SK-6A-3P", "Socket 6 A, 3 pin", "switch", "Modular, shuttered", "Box of 10", 142),
  s("SK-16A-6P", "Socket 6/16 A combined", "switch", "Modular, shuttered", "Box of 10", 238),
  s("PL-8M", "Cover plate 8 module", "switch", "White, with frame", "Box of 10", 310),
  s("USB-2P", "USB charger 2 port", "switch", "2.4 A, modular", "Single", 1180, "low"),
  s("LED-BL-9", "LED bulb 9 W", "light", "Cool day light, B22", "Box of 50", 110),
  s("LED-BL-12", "LED bulb 12 W", "light", "Cool day light, B22", "Box of 50", 150),
  s("LED-PN-15R", "LED round panel 15 W", "light", "Recessed, 4000 K", "Box of 10", 780),
  s("LED-PN-22S", "LED square panel 22 W", "light", "Recessed, 6500 K", "Box of 10", 1240),
  s("LED-BTN-20", "LED batten 20 W", "light", "4 ft, 6500 K", "Box of 25", 520),
  s("LED-FL-50", "LED flood light 50 W", "light", "IP65, 6500 K", "Single", 2640, "low"),
  s("LED-SL-40", "LED street light 40 W", "light", "IP66, with surge protection", "Single", 4890, "order"),
  s("FN-CL-1200", "Ceiling fan 1200 mm", "fan", "BEE 5 star, BLDC, remote", "Single", 3950),
  s("FN-CL-1200S", "Ceiling fan 1200 mm, standard", "fan", "Induction motor, 3 colours", "Single", 2180),
  s("FN-EX-150", "Exhaust fan 150 mm", "fan", "Metal body", "Single", 1490),
  s("FN-WL-400", "Wall fan 400 mm", "fan", "3 speed, oscillating", "Single", 2760, "low"),
  s("CD-PVC-20", "PVC conduit 20 mm", "conduit", "Medium gauge, ISI", "Bundle of 10 × 3 m", 620),
  s("CD-PVC-25", "PVC conduit 25 mm", "conduit", "Medium gauge, ISI", "Bundle of 10 × 3 m", 810),
  s("CD-BND-20", "Conduit bend 20 mm", "conduit", "PVC", "Box of 50", 450),
  s("JB-3W-20", "Junction box 3 way 20 mm", "conduit", "Deep, PVC", "Box of 50", 690),
  s("MB-6M", "Metal box 6 module", "conduit", "Concealed, GI", "Box of 25", 1950),
];

export const ZONES: [string, string, string][] = [
  ["Old Delhi, Chandni Chowk, Daryaganj", "Same day", "Hand cart and e-rickshaw"],
  ["Central and North Delhi", "Next morning", "Own tempo, minimum ₹10,000"],
  ["South and West Delhi, Gurugram, Noida", "Next day", "Own tempo, minimum ₹25,000"],
  ["NCR towns and Haryana", "2 to 3 days", "Transport, freight extra"],
  ["UP, Punjab, Rajasthan", "3 to 5 days", "Transport booked to your choice"],
];

export const FAQ = [
  { q: "Do you supply to contractors and builders?", a: "Yes. Project orders get a separate rate on full BOQ. Send the BOQ and site address." },
  { q: "What credit do dealers get?", a: "New dealers start on cash or advance for three months, then 15 to 30 days credit against post-dated cheques, based on purchases." },
  { q: "Is everything genuine and with bill?", a: "Every item is billed with GST from the company's authorised channel, with full company warranty." },
  { q: "Can I pick up from the counter?", a: "Yes, Monday to Saturday 10 AM to 7:30 PM. Call ahead for large orders so we can keep them packed." },
];

export function toCatalog(): Catalog {
  return {
    slug: "distribution",
    itemLabel: { one: "item", many: "items" },
    categories: CATS,
    items: SKUS.map((k) => ({
      id: k.code.toLowerCase(),
      code: k.code,
      name: k.name,
      category: k.cat,
      summary: `${k.name}, ${k.spec}. Packed ${k.pack.toLowerCase()}. MRP ₹${k.mrp}.`,
      specs: [
        ["Specification", k.spec],
        ["Pack", k.pack],
        ["MRP", `₹${k.mrp}`],
        ["Stock", k.stock === "in" ? "In stock" : k.stock === "low" ? "Low stock" : "On order, 3 to 5 days"],
      ],
      price: `MRP ₹${k.mrp}, dealer rate on request`,
    })),
    faq: FAQ,
    address: "Shop 27, Bhagirath Palace, Chandni Chowk, Delhi 110006",
    hours: "Mon to Sat, 10 AM to 7:30 PM",
    terms: ["GST billed, company warranty", "Dealer credit 15 to 30 days after 3 months", "Same-day delivery in Old Delhi"],
  };
}
