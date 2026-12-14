import type { Catalog } from "../meta";
import type { Look } from "./Surface";

export type TileSize = "600x600" | "600x1200" | "800x1600" | "200x1200" | "300x600";
export type Finish = "Glossy" | "Satin matt" | "Rustic" | "Carving" | "Anti-skid";
export type Room = "Living" | "Bathroom" | "Kitchen" | "Outdoor" | "Commercial";

export type Tile = {
  code: string;
  name: string;
  look: Look;
  base: string;
  vein: string;
  seed: number;
  size: TileSize;
  finish: Finish;
  body: string;
  rooms: Room[];
  perBox: number;
  sqmPerBox: number;
  kgPerBox: number;
  faces: number;
  thickness: string;
};

const SIZE_DIM: Record<TileSize, [number, number]> = {
  "600x600": [600, 600],
  "600x1200": [600, 1200],
  "800x1600": [800, 1600],
  "200x1200": [200, 1200],
  "300x600": [300, 600],
};
export const sizeAspect = (s: TileSize): [number, number] => {
  const [w, h] = SIZE_DIM[s];
  return [h, w];
};
export const SIZES = Object.keys(SIZE_DIM) as TileSize[];
export const FINISHES: Finish[] = ["Glossy", "Satin matt", "Rustic", "Carving", "Anti-skid"];
export const ROOMS: Room[] = ["Living", "Bathroom", "Kitchen", "Outdoor", "Commercial"];

const t = (
  code: string,
  name: string,
  look: Look,
  base: string,
  vein: string,
  seed: number,
  size: TileSize,
  finish: Finish,
  rooms: Room[],
  faces = 4,
): Tile => {
  const [w, h] = SIZE_DIM[size];
  const area = (w * h) / 1e6;
  const perBox = size === "600x600" ? 4 : size === "300x600" ? 8 : size === "200x1200" ? 6 : size === "800x1600" ? 2 : 2;
  return {
    code,
    name,
    look,
    base,
    vein,
    seed,
    size,
    finish,
    rooms,
    faces,
    body: size === "300x600" ? "Ceramic wall" : look === "wood" ? "Full body vitrified" : "Glazed vitrified (GVT)",
    perBox,
    sqmPerBox: +(area * perBox).toFixed(2),
    kgPerBox: Math.round(area * perBox * (size === "800x1600" ? 22 : size === "300x600" ? 14 : 19.5)),
    thickness: size === "800x1600" ? "9 mm" : size === "300x600" ? "8 mm" : "9 mm",
  };
};

export const TILES: Tile[] = [
  t("SC-1201", "Statuario Bianco", "marble", "#F4F2EE", "#8E8A86", 11, "800x1600", "Glossy", ["Living", "Commercial"], 6),
  t("SC-1204", "Calacatta Oro", "marble", "#F5F1E8", "#B08C5A", 7, "800x1600", "Glossy", ["Living", "Bathroom"], 6),
  t("SC-1210", "Nero Marquina", "marble", "#1E1E20", "#D9D6D0", 4, "600x1200", "Glossy", ["Living", "Bathroom", "Commercial"], 4),
  t("SC-1215", "Armani Grey", "marble", "#8C877F", "#4A4641", 19, "600x1200", "Satin matt", ["Living", "Commercial"]),
  t("SC-2102", "Teak Strip", "wood", "#A4734A", "#5B3A22", 3, "200x1200", "Rustic", ["Living", "Outdoor"], 8),
  t("SC-2105", "Ash Oak", "wood", "#C9B394", "#7C6447", 9, "200x1200", "Satin matt", ["Living", "Commercial"], 8),
  t("SC-3301", "Terrazzo Sand", "terrazzo", "#E8E1D5", "#B3643A", 22, "600x600", "Satin matt", ["Living", "Kitchen", "Commercial"]),
  t("SC-3305", "Terrazzo Slate", "terrazzo", "#6E7276", "#D8D3CA", 13, "600x600", "Satin matt", ["Commercial", "Kitchen"]),
  t("SC-4401", "Concrete Fog", "cement", "#BAB6AF", "#6E6A64", 5, "600x1200", "Satin matt", ["Living", "Kitchen", "Commercial"]),
  t("SC-4404", "Concrete Graphite", "cement", "#55585B", "#202224", 8, "600x600", "Rustic", ["Commercial", "Outdoor"]),
  t("SC-5501", "Jaisalmer Stone", "stone", "#D8B98A", "#8A6A3E", 17, "600x600", "Anti-skid", ["Outdoor", "Commercial"]),
  t("SC-5503", "Kota Blue", "stone", "#6F7C7E", "#2E3A3C", 21, "600x600", "Anti-skid", ["Outdoor", "Bathroom"]),
  t("SC-6602", "Mosaic Indigo", "encaustic", "#EFE9DD", "#26406B", 2, "600x600", "Carving", ["Kitchen", "Bathroom"], 1),
  t("SC-6605", "Mosaic Terracotta", "encaustic", "#F0E6D6", "#A65A33", 6, "600x600", "Carving", ["Kitchen", "Outdoor"], 1),
  t("SC-7701", "Linen White wall", "cement", "#F1EEE8", "#BDB6AA", 31, "300x600", "Satin matt", ["Bathroom", "Kitchen"]),
  t("SC-7708", "Sage Wall", "cement", "#A8B39C", "#6D7A61", 33, "300x600", "Glossy", ["Bathroom", "Kitchen"]),
];

export const FAQ = [
  { q: "How much extra should I order?", a: "Add 5% for straight laying and 10% for diagonal or herringbone, for cuts and breakage." },
  { q: "Will two orders match in shade?", a: "Each batch has a shade and calibre code on the box. Order the full quantity in one go, or tell us the batch to match." },
  { q: "Do you sell to individual home owners?", a: "We sell through dealers. Send your city and we will connect you to the nearest one with stock." },
  { q: "Do you take project and export orders?", a: "Yes, from 2 containers or 5,000 sq m. Private label and custom packing on request." },
];

export function toCatalog(): Catalog {
  return {
    slug: "tiles",
    itemLabel: { one: "tile", many: "tiles" },
    categories: ROOMS.map((r) => ({ id: r.toLowerCase(), name: r })),
    items: TILES.map((x) => ({
      id: x.code.toLowerCase(),
      code: x.code,
      name: x.name,
      category: x.rooms[0].toLowerCase(),
      summary: `${x.name}, ${x.size} mm ${x.finish.toLowerCase()} ${x.body.toLowerCase()}, ${x.sqmPerBox} sq m per box.`,
      specs: [
        ["Size", `${x.size} mm`],
        ["Finish", x.finish],
        ["Body", x.body],
        ["Per box", `${x.perBox} pcs, ${x.sqmPerBox} sq m`],
      ],
      tags: x.rooms.map((r) => r.toLowerCase()),
    })),
    faq: FAQ,
    address: "Survey 118, 8-A National Highway, Lakhdhirpur Road, Morbi 363642",
    hours: "Mon to Sat, 9 AM to 7 PM",
    terms: ["Dealer and project sales", "Container loads for export", "Batch and shade code on every box"],
  };
}
