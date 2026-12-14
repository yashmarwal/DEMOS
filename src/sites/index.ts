import type { ComponentType } from "react";

type SiteModule = { default: ComponentType<{ path: string[] }> };

/** Each sample website is its own chunk with its own fonts. Nothing here loads until opened. */
export const SITE_LOADERS: Record<string, () => Promise<SiteModule>> = {
  textile: () => import("./textile/Site"),
  garments: () => import("./garments/Site"),
  "export-house": () => import("./export-house/Site"),
  industrial: () => import("./industrial/Site"),
  distribution: () => import("./distribution/Site"),
  tiles: () => import("./tiles/Site"),
  packaging: () => import("./packaging/Site"),
  chemicals: () => import("./chemicals/Site"),
  agro: () => import("./agro/Site"),
  logistics: () => import("./logistics/Site"),
  fitness: () => import("./fitness/Site"),
};
