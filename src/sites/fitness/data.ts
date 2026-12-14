import type { Catalog } from "../meta";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

export type ClassType = { id: string; name: string; mins: number; level: string; about: string };
export const CLASSES: ClassType[] = [
  { id: "strength", name: "Strength Foundations", mins: 60, level: "All levels", about: "Squat, hinge, press and pull with barbells and kettlebells. Coached technique, progressive loads written on your card." },
  { id: "conditioning", name: "Conditioning", mins: 45, level: "Intermediate", about: "Intervals on rowers, bikes and sleds. Hard work, short rests, scaled to your heart rate zone." },
  { id: "mobility", name: "Mobility & Core", mins: 45, level: "All levels", about: "Joint prep, end-range strength and trunk work. Good on rest days and for desk backs." },
  { id: "hyrox", name: "Hyrox Prep", mins: 60, level: "Intermediate", about: "Race-specific runs, sled push, wall balls and lunges, timed in stations." },
  { id: "over50", name: "Strong at 50+", mins: 45, level: "Beginner", about: "Strength and balance for members over fifty. Small group of six, slower tempo." },
];

export type Slot = { day: Day; time: string; cls: string; coach: string; spots: number };
const S = (day: Day, time: string, cls: string, coach: string, spots = 12): Slot => ({ day, time, cls, coach, spots });

export const SLOTS: Slot[] = [
  ...(["Mon", "Wed", "Fri"] as Day[]).flatMap((d) => [S(d, "06:30", "strength", "Kabir", 3), S(d, "07:45", "conditioning", "Ritika", 7), S(d, "18:30", "strength", "Arjun", 1), S(d, "19:45", "mobility", "Ritika", 9)]),
  ...(["Tue", "Thu"] as Day[]).flatMap((d) => [S(d, "06:30", "conditioning", "Kabir", 5), S(d, "08:00", "over50", "Meera", 2), S(d, "18:30", "hyrox", "Arjun", 4), S(d, "19:45", "strength", "Kabir", 6)]),
  S("Sat", "07:30", "hyrox", "Arjun", 8),
  S("Sat", "09:00", "strength", "Kabir", 5),
  S("Sat", "10:30", "mobility", "Meera", 10),
  S("Sun", "08:30", "conditioning", "Ritika", 9),
];

export type Plan = { id: string; name: string; price: number; per: string; includes: string[]; note?: string };
export const PLANS: Plan[] = [
  { id: "8", name: "8 classes a month", price: 6500, per: "month", includes: ["Any 8 group classes", "Assessment every 8 weeks", "App booking"] },
  { id: "unl", name: "Unlimited", price: 9500, per: "month", includes: ["All group classes", "Open gym 11 AM to 5 PM", "Assessment every 8 weeks", "Freeze up to 15 days"], note: "Most members choose this" },
  { id: "q", name: "Unlimited, 3 months", price: 25500, per: "3 months", includes: ["Everything in Unlimited", "Works out to ₹8,500 a month", "Freeze up to 30 days"] },
  { id: "pt", name: "Personal training", price: 18000, per: "12 sessions", includes: ["One coach, one programme", "Sessions of 60 minutes", "Use within 8 weeks"] },
];

export type Coach = { id: string; name: string; role: string; certs: string; since: string; about: string };
export const COACHES: Coach[] = [
  { id: "kabir", name: "Kabir", role: "Head coach, strength", certs: "NSCA-CSCS, Level 2 weightlifting", since: "Coaching since 2014", about: "Former state-level thrower. Builds slow, sensible strength programmes and keeps meticulous logs." },
  { id: "ritika", name: "Ritika", role: "Conditioning and mobility", certs: "ACE-CPT, FRC mobility specialist", since: "Coaching since 2017", about: "Runs the early conditioning block and the evening mobility class. Ran her first marathon at 38." },
  { id: "arjun", name: "Arjun", role: "Hyrox and endurance", certs: "Hyrox certified coach, ISSA", since: "Coaching since 2019", about: "Races Hyrox in the Pro division and writes the race-prep blocks before each event." },
  { id: "meera", name: "Meera", role: "Over-50 and rehab-friendly", certs: "Physiotherapist (BPT), ACSM-EP", since: "Coaching since 2012", about: "Works with members coming back from injury and runs the Strong at 50+ group." },
];

export const FAQ = [
  { q: "I've never lifted. Is that a problem?", a: "No. Every new member does a 45-minute assessment and two coached intro sessions before joining a group class." },
  { q: "How big are the classes?", a: "Twelve at most, six for Strong at 50+. One coach for every class, two for Hyrox Prep." },
  { q: "Is there parking?", a: "Yes, in the building basement. Two hours free with your member card." },
  { q: "Can I pause my membership?", a: "Unlimited plans can be frozen once per term for travel or illness. Tell the front desk before the freeze starts." },
];

export const classById = (id: string) => CLASSES.find((c) => c.id === id)!;

export function toCatalog(): Catalog {
  return {
    slug: "fitness",
    itemLabel: { one: "class or plan", many: "classes and plans" },
    categories: [
      { id: "classes", name: "Classes" },
      { id: "plans", name: "Plans" },
    ],
    items: [
      ...CLASSES.map((c) => ({ id: c.id, code: c.id.toUpperCase(), name: c.name, category: "classes", summary: `${c.name}, ${c.mins} minutes, ${c.level.toLowerCase()}. ${c.about}`, specs: [["Duration", `${c.mins} min`], ["Level", c.level]] as [string, string][] })),
      ...PLANS.map((p) => ({ id: `plan-${p.id}`, code: p.id.toUpperCase(), name: p.name, category: "plans", summary: `${p.name}: ₹${p.price.toLocaleString("en-IN")} per ${p.per}. ${p.includes.join(", ")}.`, specs: [["Price", `₹${p.price.toLocaleString("en-IN")} / ${p.per}`]] as [string, string][], price: `₹${p.price.toLocaleString("en-IN")}` })),
    ],
    faq: FAQ,
    address: "2nd floor, Galleria-style arcade (sample), Sector 43, Gurugram 122009",
    hours: "Mon to Fri 6 AM to 9 PM, Sat 7 AM to 1 PM, Sun 8 to 10 AM",
    terms: ["First session free", "Assessment before joining", "Max 12 per class"],
  };
}
