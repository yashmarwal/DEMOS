/**
 * The shape of one sample site. Every sample in src/sites/configs/ is one object of this type,
 * and the shared template in src/sites/template/ draws the whole site from it.
 * To make a new sample: copy a config file, change the content, and add it to src/sites/registry.ts.
 */
import type { IconName } from "@/components/Icon";

/* ---------- Pictures ---------- */

/** Built-in illustration styles (see src/components/Art.tsx). No photo files needed. */
export type ArtKind =
  | "weave"
  | "stripes"
  | "checks"
  | "drape"
  | "block"
  | "garment"
  | "blueprint"
  | "gear"
  | "tiles"
  | "terrazzo"
  | "boxes"
  | "molecule"
  | "drum"
  | "contours"
  | "routes"
  | "grains"
  | "dots"
  | "pulse"
  | "grid";

export type Art = {
  kind: ArtKind;
  /** base colour */
  a: string;
  /** pattern colour */
  b: string;
  /** highlight colour (optional) */
  c?: string;
  /** garment only: which silhouette */
  shape?: "shirt" | "kurta" | "tee" | "dress" | "trouser";
};

/**
 * A picture slot. Shows `src` when you add a real photo (put it in /public/demos/<slug>/ and
 * write "/demos/<slug>/photo.jpg"), otherwise draws the `art` illustration.
 */
export type Picture = { art: Art; src?: string; alt?: string };

/* ---------- Theme ---------- */

export type FontKey =
  | "newsreader"
  | "inter"
  | "fraunces"
  | "playfair"
  | "manrope"
  | "space"
  | "dmsans"
  | "dmserif"
  | "archivo"
  | "outfit";

export type SiteTheme = {
  mode: "light" | "dark";
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  display: FontKey;
  body: FontKey;
  /** weight of big headings, e.g. 300 for elegant serif, 700 for bold sans */
  displayWeight: number;
  /** "none" = sharp corners, "soft" = 10px, "round" = 22px cards and pill buttons */
  radius: "none" | "soft" | "round";
  /** split = text left / picture right, full = full-bleed picture with text over it, centered = big centered type */
  hero: "split" | "full" | "centered";
  /** uppercase letter-spaced buttons (editorial look) */
  capsButtons: boolean;
};

/* ---------- Content ---------- */

/** products, about, contact = go to that page. whatsapp, catalogue = open WhatsApp. track, calculator, plans = scroll to that section of the home page. */
export type CtaAction = "products" | "whatsapp" | "contact" | "about" | "catalogue" | "track" | "calculator" | "plans";
export type Cta = { label: string; action: CtaAction; message?: string };

export type Product = {
  id: string;
  name: string;
  category: string; // must match a Category id
  sku: string;
  picture: Picture;
  short: string;
  description: string;
  specs: [string, string][];
  moq: string;
  /** e.g. "₹145 to ₹180 per metre". Leave empty to show "Ask for best price". */
  price?: string;
  leadTime: string;
  tags?: string[];
  featured?: boolean;
};

export type Category = { id: string; name: string; blurb: string; picture: Picture };

export type Stat = { value: number; label: string; prefix?: string; suffix?: string; decimals?: number };

export type CalcField = {
  key: string;
  label: string;
  unit?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: number }[];
};

export type Calculator = {
  title: string;
  intro: string;
  fields: CalcField[];
  compute: (v: Record<string, number>) => { label: string; value: string; strong?: boolean }[];
  note: string;
  cta: string;
};

export type Plan = { name: string; price: string; period: string; features: string[]; featured?: boolean };

export type Tracker = {
  title: string;
  intro: string;
  placeholder: string;
  samples: { id: string; route: string; status: string; eta: string; step: number }[];
  steps: string[];
};

/** Optional wording for the shared sections. Anything left out uses the defaults in src/sites/template/copy.ts. */
export type SiteCopy = {
  categoriesTitle: string;
  categoriesText: string;
  featuredEyebrow: string;
  featuredTitle: string;
  featuredText: string;
  highlightsEyebrow: string;
  highlightsTitle: string;
  processEyebrow: string;
  processLines: string[];
  processEmphasis: string;
  testimonialsTitle: string;
  ctaLines: string[];
  ctaEmphasis: string;
  moqLabel: string;
  priceLabel: string;
  priceFallback: string;
  priceNote: string;
  leadLabel: string;
  /** small cards on every product page, e.g. payment and dispatch terms */
  terms: [string, string][];
};

export type SiteConfig = {
  slug: string;
  /** shown on the gallery card */
  gallery: { label: string; summary: string; features: string[]; /** filter group on the gallery, e.g. "Manufacturing" */ group?: string };
  name: string;
  shortName: string;
  monogram: string;
  tagline: string;
  city: string;
  state: string;
  founded: number;
  nature: string[];
  theme: SiteTheme;
  labels: {
    products: string;
    product: string;
    addToList: string;
    listName: string;
    primaryCta: string;
  };
  announcement: string[];
  hero: {
    eyebrow: string;
    lines: string[];
    emphasis: string;
    lead: string;
    primary: Cta;
    secondary: Cta;
    picture: Picture;
    chips: string[];
  };
  stats: Stat[];
  trust: { icon: IconName; label: string }[];
  categories: Category[];
  products: Product[];
  highlights: { icon: IconName; title: string; text: string }[];
  process: { title: string; text: string }[];
  infrastructure?: {
    eyebrow: string;
    title: string;
    text: string;
    points: string[];
    picture: Picture;
    table?: { columns: string[]; rows: string[][] };
  };
  certifications: { name: string; note: string }[];
  clients?: { title: string; names: string[] };
  markets?: { title: string; text: string; items: { name: string; flag: string }[] };
  calculator?: Calculator;
  plans?: { title: string; intro: string; items: Plan[] };
  tracker?: Tracker;
  testimonials: { quote: string; name: string; role: string; city: string }[];
  faq: { q: string; a: string }[];
  about: {
    title: string;
    intro: string;
    story: string[];
    milestones: { year: string; text: string }[];
    values: { title: string; text: string }[];
    team: { name: string; role: string }[];
    picture: Picture;
  };
  factsheet: [string, string][];
  contact: {
    address: string;
    mapQuery: string;
    /** leave out to use Phaseline's number, so demo enquiries reach Phaseline */
    whatsapp?: string;
    phoneDisplay?: string;
    email?: string;
    hours: string;
    departments: { name: string; detail: string }[];
  };
  catalogue: { title: string; text: string };
  seo: { title: string; description: string };
  copy?: Partial<SiteCopy>;
};
