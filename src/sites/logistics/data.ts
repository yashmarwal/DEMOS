import type { Catalog } from "../meta";

export type Lane = { to: string; state: string; km: number; days: string; ftl: boolean; ptl: boolean; via: string };

export const LANES: Lane[] = [
  { to: "Jaipur", state: "Rajasthan", km: 280, days: "1", ftl: true, ptl: true, via: "NH 48" },
  { to: "Ludhiana", state: "Punjab", km: 310, days: "1", ftl: true, ptl: true, via: "NH 44" },
  { to: "Lucknow", state: "Uttar Pradesh", km: 555, days: "1 to 2", ftl: true, ptl: true, via: "Agra–Lucknow Expressway" },
  { to: "Ahmedabad", state: "Gujarat", km: 940, days: "2 to 3", ftl: true, ptl: true, via: "NH 48" },
  { to: "Indore", state: "Madhya Pradesh", km: 810, days: "2", ftl: true, ptl: true, via: "NH 52" },
  { to: "Mumbai (Bhiwandi)", state: "Maharashtra", km: 1420, days: "3 to 4", ftl: true, ptl: true, via: "Delhi–Mumbai Expressway" },
  { to: "Pune", state: "Maharashtra", km: 1450, days: "3 to 4", ftl: true, ptl: false, via: "NH 48" },
  { to: "Kolkata", state: "West Bengal", km: 1530, days: "4 to 5", ftl: true, ptl: true, via: "NH 19" },
  { to: "Guwahati", state: "Assam", km: 1950, days: "6 to 7", ftl: true, ptl: false, via: "NH 27" },
  { to: "Hyderabad", state: "Telangana", km: 1560, days: "4", ftl: true, ptl: true, via: "NH 44" },
  { to: "Bengaluru", state: "Karnataka", km: 2150, days: "5 to 6", ftl: true, ptl: true, via: "NH 44" },
  { to: "Chennai", state: "Tamil Nadu", km: 2180, days: "5 to 6", ftl: true, ptl: true, via: "NH 44" },
  { to: "Jammu", state: "J&K", km: 590, days: "2", ftl: true, ptl: false, via: "NH 44" },
  { to: "Dehradun", state: "Uttarakhand", km: 250, days: "1", ftl: true, ptl: true, via: "NH 334" },
];

export const FLEET: [string, string, string, string][] = [
  ["Tata Ace / pickup", "0.75 to 1.5 t", "8 ft", "City deliveries in NCR"],
  ["14 ft LCV", "4 t", "14 × 6 × 6 ft", "Part loads, retail stock"],
  ["19 ft container", "7 t", "19 × 7.5 × 7 ft", "Electronics, FMCG, closed body"],
  ["22 ft open", "10 t", "22 × 7.5 ft", "Machinery, steel, building material"],
  ["32 ft single axle", "7 t", "32 × 8 × 8 ft", "Light, bulky cargo"],
  ["32 ft multi-axle", "15 to 18 t", "32 × 8 × 8 ft", "Full truckloads, long haul"],
  ["40 ft trailer", "25 t", "40 ft flatbed", "Heavy machinery, ODC on permit"],
];

export type Shipment = {
  lr: string;
  from: string;
  to: string;
  pkgs: string;
  vehicle: string;
  eta: string;
  events: { at: string; place: string; note: string; done: boolean }[];
};

export const SHIPMENTS: Shipment[] = [
  {
    lr: "HCM2611482",
    from: "Delhi (Transport Nagar)",
    to: "Ahmedabad (Aslali)",
    pkgs: "64 cartons, 1,820 kg",
    vehicle: "19 ft container · HR 55 AX ••42",
    eta: "Tue 15 Dec, by 6 PM",
    events: [
      { at: "Sat 12 Dec, 4:10 PM", place: "Delhi, SGTN hub", note: "Picked up from consignor, Okhla Phase II", done: true },
      { at: "Sat 12 Dec, 9:40 PM", place: "Delhi, SGTN hub", note: "Loaded and dispatched", done: true },
      { at: "Sun 13 Dec, 11:15 AM", place: "Jaipur bypass", note: "In transit", done: true },
      { at: "Mon 14 Dec, 7:30 AM", place: "Udaipur", note: "In transit", done: true },
      { at: "Tue 15 Dec", place: "Ahmedabad, Aslali hub", note: "Arrival and door delivery", done: false },
    ],
  },
  {
    lr: "HCM2611455",
    from: "Delhi (Mundka)",
    to: "Lucknow (Transport Nagar)",
    pkgs: "18 bundles, 2,400 kg",
    vehicle: "22 ft open · UP 32 KT ••18",
    eta: "Delivered",
    events: [
      { at: "Thu 10 Dec, 6:00 PM", place: "Delhi, Mundka", note: "Picked up", done: true },
      { at: "Fri 11 Dec, 8:30 AM", place: "Agra–Lucknow Expressway", note: "In transit", done: true },
      { at: "Fri 11 Dec, 3:45 PM", place: "Lucknow", note: "Delivered. POD signed by R. Verma", done: true },
    ],
  },
];

export const FAQ = [
  { q: "What is the difference between FTL and PTL?", a: "Full truckload: the whole vehicle is yours, door to door. Part truckload: your cargo shares a truck and moves through our hubs; cheaper for loads under about 3 tonnes." },
  { q: "How is freight charged?", a: "FTL by vehicle per trip. PTL by weight, with a minimum of 100 kg per LR. Loading, unloading and door collection are quoted separately." },
  { q: "Is my cargo insured?", a: "Transit insurance can be arranged at 0.1 to 0.2% of invoice value. Send a copy of your marine or transit policy if you already have one." },
  { q: "What documents do I need?", a: "Tax invoice and e-way bill for every consignment above ₹50,000. We generate the LR (consignment note) at pickup." },
];

export function toCatalog(): Catalog {
  return {
    slug: "logistics",
    itemLabel: { one: "route", many: "routes" },
    categories: [{ id: "lanes", name: "Lanes from Delhi" }],
    items: LANES.map((l) => ({
      id: l.to.toLowerCase().replace(/[^a-z]+/g, "-"),
      code: l.to,
      name: `Delhi to ${l.to}`,
      category: "lanes",
      summary: `Delhi NCR to ${l.to}, ${l.state}: about ${l.km} km via ${l.via}, ${l.days} days. ${l.ftl ? "FTL" : ""}${l.ptl ? " and PTL" : ""} available.`,
      specs: [
        ["Distance", `${l.km} km`],
        ["Transit", `${l.days} days`],
        ["Service", [l.ftl && "FTL", l.ptl && "PTL"].filter(Boolean).join(", ")],
      ],
    })),
    faq: FAQ,
    address: "Block D, Plot 118, Sanjay Gandhi Transport Nagar, Delhi 110042",
    hours: "Booking desk 8 AM to 10 PM, all days. Hub runs 24 hours",
    terms: ["FTL and PTL", "E-way bill required above ₹50,000", "Transit insurance on request"],
  };
}
