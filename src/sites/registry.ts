import type { SiteConfig } from "./types";
import textile from "./configs/textile-wholesaler";
import apparel from "./configs/apparel-wholesale";
import exportHouse from "./configs/export-house";
import industrial from "./configs/industrial-manufacturer";
import trading from "./configs/trading-distribution";
import buildingMaterials from "./configs/building-materials";
import packaging from "./configs/packaging";
import chemicals from "./configs/chemicals";
import agroFoods from "./configs/agro-foods";
import logistics from "./configs/logistics";
import fitness from "./configs/fitness-studio";

/**
 * Every sample website, in the order they appear on the gallery.
 * To add one: copy a file in ./configs, change it, import it here and add it to the list.
 */
export const SITES: SiteConfig[] = [
  textile,
  apparel,
  exportHouse,
  industrial,
  trading,
  buildingMaterials,
  packaging,
  chemicals,
  agroFoods,
  logistics,
  fitness,
];

export function findSite(slug: string) {
  return SITES.find((s) => s.slug === slug);
}
