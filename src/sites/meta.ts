/**
 * The list of sample websites. The gallery reads only this file; each site's own code and
 * fonts load when someone opens it (see ./index.ts).
 */
export type SiteTheme = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  display: string;
  body: string;
  mono?: string;
};

export type SiteMeta = {
  slug: string;
  /** Placeholder business name. */
  name: string;
  /** Who the sample is for, singular: "Fabric wholesaler". */
  trade: string;
  city: string;
  group: "Textiles & apparel" | "Manufacturing" | "Exporters" | "Trade & distribution" | "Services";
  /** One line for the gallery card. */
  summary: string;
  /** What the sample shows off, 3 to 4 short points. */
  features: string[];
  /** The design idea in one line, shown on the card. */
  design: string;
  theme: SiteTheme;
};

/** Shared shape for the catalogue data of a sample, also used by the AI assistant demo. */
export type CatalogItem = {
  id: string;
  code: string;
  name: string;
  category: string;
  summary: string;
  specs: [string, string][];
  moq?: string;
  price?: string;
  tags?: string[];
};
export type Catalog = {
  slug: string;
  itemLabel: { one: string; many: string };
  categories: { id: string; name: string; blurb?: string }[];
  items: CatalogItem[];
  faq: { q: string; a: string }[];
  address: string;
  hours: string;
  terms: string[];
};

export const SITE_META: SiteMeta[] = [
  {
    slug: "textile",
    name: "Kesar Fabrics",
    trade: "Fabric wholesaler",
    city: "Ring Road, Surat",
    group: "Textiles & apparel",
    summary: "Running fabrics and dress materials sold by the metre to retailers, boutiques and garment units.",
    features: ["Design-code catalogue with rates per metre", "Fabric and colour filters", "Sample and bulk enquiry", "Runs on the Admin Panel demo"],
    design: "Trade swatch book: design codes, cut lengths and rate cards.",
    theme: {
      bg: "#F7F6F2",
      surface: "#ECEAE3",
      ink: "#1B1B1F",
      muted: "#5A5A63",
      line: "rgba(27,27,31,0.14)",
      primary: "#1B1B1F",
      onPrimary: "#F7F6F2",
      accent: "#9E2A2B",
      onAccent: "#FFFFFF",
      display: '"Newsreader Variable", Georgia, serif',
      body: '"Public Sans Variable", system-ui, sans-serif',
    },
  },
  {
    slug: "garments",
    name: "Northline Knitwear",
    trade: "Garment manufacturer",
    city: "Tiruppur",
    group: "Textiles & apparel",
    summary: "Private-label knit manufacturer for D2C brands: t-shirts, polos, joggers and loungewear.",
    features: ["Style library with fabric, GSM and MOQ", "Tech-pack to dispatch timeline", "Costing request with size split", "Compliance and capacity in tables"],
    design: "Swiss grid: black, white and one cobalt line.",
    theme: {
      bg: "#FFFFFF",
      surface: "#F2F2F0",
      ink: "#0D0D0D",
      muted: "#5C5C5C",
      line: "rgba(13,13,13,0.14)",
      primary: "#0D0D0D",
      onPrimary: "#FFFFFF",
      accent: "#2638C4",
      onAccent: "#FFFFFF",
      display: '"Archivo Variable", "Helvetica Neue", Arial, sans-serif',
      body: '"Archivo Variable", "Helvetica Neue", Arial, sans-serif',
      mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
    },
  },
  {
    slug: "export-house",
    name: "Aravali Home & Craft",
    trade: "Home décor exporter",
    city: "Sitapura, Jaipur",
    group: "Exporters",
    summary: "Hand block-printed home textiles and table linen made for importers and retail chains abroad.",
    features: ["Collections written for overseas buyers", "FOB terms, lead times and container fill", "Compliance and audits listed plainly", "Buyer visit and sample request"],
    design: "Editorial lookbook in indigo and brass.",
    theme: {
      bg: "#F3EEE6",
      surface: "#E7DFD2",
      ink: "#1F2633",
      muted: "#5F6470",
      line: "rgba(31,38,51,0.16)",
      primary: "#23304A",
      onPrimary: "#F3EEE6",
      accent: "#9C7A3C",
      onAccent: "#FFFFFF",
      display: '"Cormorant Garamond Variable", Georgia, serif',
      body: '"Jost Variable", system-ui, sans-serif',
    },
  },
  {
    slug: "industrial",
    name: "Vardhan Precision Components",
    trade: "Precision engineering unit",
    city: "Aji GIDC, Rajkot",
    group: "Manufacturing",
    summary: "CNC turned and VMC machined parts made to drawing for pump, valve and auto OEMs.",
    features: ["Capability matrix with tolerances", "Machine list and inspection room", "RFQ with drawing details", "Part families drawn as technical line art"],
    design: "Engineering drawing sheet: title blocks, dimensions, safety orange.",
    theme: {
      bg: "#F1F2F3",
      surface: "#E3E6E9",
      ink: "#111418",
      muted: "#56606B",
      line: "rgba(17,20,24,0.16)",
      primary: "#111418",
      onPrimary: "#F1F2F3",
      accent: "#D9480F",
      onAccent: "#FFFFFF",
      display: '"IBM Plex Sans Variable", system-ui, sans-serif',
      body: '"IBM Plex Sans Variable", system-ui, sans-serif',
      mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
    },
  },
  {
    slug: "distribution",
    name: "Metro Electricals",
    trade: "Electrical distributor",
    city: "Bhagirath Palace, Delhi",
    group: "Trade & distribution",
    summary: "Authorised stockist of switchgear, cables, lighting and fans supplying retailers and contractors.",
    features: ["Search-first product finder", "Stock status and pack sizes", "Dealer price list request", "Credit terms and delivery zones"],
    design: "Counter catalogue: dense, searchable, built for repeat buyers.",
    theme: {
      bg: "#FFFFFF",
      surface: "#F3F5F4",
      ink: "#121815",
      muted: "#56605B",
      line: "rgba(18,24,21,0.13)",
      primary: "#0F5132",
      onPrimary: "#FFFFFF",
      accent: "#F2B705",
      onAccent: "#121815",
      display: '"Outfit Variable", system-ui, sans-serif',
      body: '"Outfit Variable", system-ui, sans-serif',
      mono: '"JetBrains Mono Variable", ui-monospace, Menlo, monospace',
    },
  },
  {
    slug: "tiles",
    name: "Stonecraft Ceramics",
    trade: "Tile manufacturer",
    city: "Morbi",
    group: "Manufacturing",
    summary: "Glazed vitrified and porcelain slabs sold through dealers, architects and project buyers.",
    features: ["Surface library by size and finish", "Room-wise filters", "Coverage calculator in boxes", "Dealer and project enquiry"],
    design: "Architect's material board in stone and clay.",
    theme: {
      bg: "#EDEAE4",
      surface: "#E0DBD2",
      ink: "#22201D",
      muted: "#6A645C",
      line: "rgba(34,32,29,0.15)",
      primary: "#22201D",
      onPrimary: "#EDEAE4",
      accent: "#A65A33",
      onAccent: "#FFFFFF",
      display: '"Bricolage Grotesque Variable", system-ui, sans-serif',
      body: '"Manrope Variable", system-ui, sans-serif',
    },
  },
  {
    slug: "packaging",
    name: "Boxwell Packaging",
    trade: "Corrugated box maker",
    city: "Phase II, Noida",
    group: "Manufacturing",
    summary: "3, 5 and 7 ply corrugated boxes and die-cut cartons for e-commerce, FMCG and industrial shippers.",
    features: ["Box styles drawn as dielines", "Ply, GSM and bursting strength table", "Box size and board calculator", "Quote with print and quantity"],
    design: "Kraft board, dieline drawings and a stamp red.",
    theme: {
      bg: "#F3EDE3",
      surface: "#E6DAC6",
      ink: "#1E1912",
      muted: "#64594A",
      line: "rgba(30,25,18,0.16)",
      primary: "#1E1912",
      onPrimary: "#F3EDE3",
      accent: "#B3261E",
      onAccent: "#FFFFFF",
      display: '"Barlow Condensed", "Arial Narrow", sans-serif',
      body: '"Barlow", system-ui, sans-serif',
    },
  },
  {
    slug: "chemicals",
    name: "Coastal Specialty Chemicals",
    trade: "Chemical manufacturer",
    city: "GIDC, Vapi",
    group: "Manufacturing",
    summary: "Pigment intermediates, textile auxiliaries and water treatment chemicals in drums and IBCs.",
    features: ["Product index with CAS numbers and grades", "TDS, SDS and COA requests", "Packing and storage in plain tables", "Enquiry by grade and quantity"],
    design: "Technical data sheet: white, teal and monospaced codes.",
    theme: {
      bg: "#FBFCFC",
      surface: "#EEF3F3",
      ink: "#0B1F2A",
      muted: "#526570",
      line: "rgba(11,31,42,0.13)",
      primary: "#0B1F2A",
      onPrimary: "#FBFCFC",
      accent: "#0E7C7B",
      onAccent: "#FFFFFF",
      display: '"Source Sans 3 Variable", system-ui, sans-serif',
      body: '"Source Sans 3 Variable", system-ui, sans-serif',
      mono: '"JetBrains Mono Variable", ui-monospace, Menlo, monospace',
    },
  },
  {
    slug: "agro",
    name: "Saffronfield Agro Exports",
    trade: "Spice and seed exporter",
    city: "Unjha, Gujarat",
    group: "Exporters",
    summary: "Cumin, fennel, coriander and turmeric cleaned and sorted for importers and food processors.",
    features: ["Spec sheets: moisture, purity, oil content", "Crop calendar by month", "Packing and container options", "Sample request for buyers"],
    design: "Mandi ledger meets export spec sheet, in turmeric and chilli.",
    theme: {
      bg: "#FBF7EF",
      surface: "#F1E8D6",
      ink: "#2A1D12",
      muted: "#6B5B49",
      line: "rgba(42,29,18,0.15)",
      primary: "#2A1D12",
      onPrimary: "#FBF7EF",
      accent: "#B7791F",
      onAccent: "#FFFFFF",
      display: '"DM Serif Display", Georgia, serif',
      body: '"DM Sans Variable", system-ui, sans-serif',
    },
  },
  {
    slug: "logistics",
    name: "Highway Cargo Movers",
    trade: "Transport company",
    city: "Sanjay Gandhi Transport Nagar, Delhi",
    group: "Services",
    summary: "Full and part truckload road freight from Delhi NCR to 140+ towns, with a consignment tracker.",
    features: ["Track by LR number", "Lane table with transit days", "Fleet by vehicle type", "Rate request in two steps"],
    design: "Night highway: dark asphalt, road-sign yellow, condensed type.",
    theme: {
      bg: "#101317",
      surface: "#1A1F25",
      ink: "#ECEDEE",
      muted: "#9BA3AC",
      line: "rgba(236,237,238,0.12)",
      primary: "#F2C200",
      onPrimary: "#101317",
      accent: "#F2C200",
      onAccent: "#101317",
      display: '"Big Shoulders Display Variable", "Arial Narrow", sans-serif',
      body: '"Archivo Narrow Variable", "Arial Narrow", sans-serif',
    },
  },
  {
    slug: "fitness",
    name: "Ironwood Studio",
    trade: "Fitness studio",
    city: "Sector 43, Gurugram",
    group: "Services",
    summary: "Small-group strength and conditioning studio with coached classes, PT and a free first session.",
    features: ["Weekly class timetable", "Plans with real prices and what's included", "Coach profiles", "Free trial booking"],
    design: "Calm boutique studio: chalk, charcoal and one ember accent.",
    theme: {
      bg: "#F4F1EA",
      surface: "#E9E4D9",
      ink: "#1A1A18",
      muted: "#63615A",
      line: "rgba(26,26,24,0.14)",
      primary: "#1A1A18",
      onPrimary: "#F4F1EA",
      accent: "#C2410C",
      onAccent: "#FFFFFF",
      display: '"Instrument Serif", Georgia, serif',
      body: '"Instrument Sans Variable", system-ui, sans-serif',
    },
  },
];

export const findMeta = (slug: string) => SITE_META.find((s) => s.slug === slug);
