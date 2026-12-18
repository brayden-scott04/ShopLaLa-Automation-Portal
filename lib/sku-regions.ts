import { MARKETPLACES, type MarketplaceCode } from "@/lib/amazon/marketplaces";

/**
 * Master List regions (`sku_master_list.regions`). A SKU can be in both; an empty array is
 * "Uncategorised". Keys must match the CHECK in sql/sku_regions_migration.sql.
 * Plain module (not "use server") so client components can import the constants.
 */
export const SKU_REGIONS = [
  { key: "na", label: "US/CA/MX" },
  { key: "apac_eu", label: "AU/EU/UK" },
] as const;

export type SkuRegion = (typeof SKU_REGIONS)[number]["key"];

export const SKU_REGION_LABELS: Record<SkuRegion, string> = Object.fromEntries(
  SKU_REGIONS.map((r) => [r.key, r.label])
) as Record<SkuRegion, string>;

/** The NA SP-API region is US/CA/MX; EU (incl. UK and the Middle East) and FE (AU) are AU/EU/UK. */
export function regionForMarketplace(code: MarketplaceCode): SkuRegion {
  return MARKETPLACES[code].region === "NA" ? "na" : "apac_eu";
}

/** Known keys only, deduped, in SKU_REGIONS order — anything else would fail the DB CHECK. */
export function cleanRegions(input: readonly string[] | null | undefined): SkuRegion[] {
  const set = new Set(input ?? []);
  return SKU_REGIONS.map((r) => r.key).filter((k) => set.has(k));
}

/** Region cell values in the Master List export (also its dropdown). Blank = Uncategorised. */
export const REGION_CELL_BOTH = "Both";
export const REGION_CELL_OPTIONS = [...SKU_REGIONS.map((r) => r.label), REGION_CELL_BOTH];

/** How the Master List export writes a SKU's regions: "US/CA/MX", "AU/EU/UK", "Both" or blank. */
export function regionsCell(regions: readonly string[] | null | undefined): string {
  const clean = cleanRegions(regions);
  if (clean.length === SKU_REGIONS.length) return REGION_CELL_BOTH;
  return clean.map((k) => SKU_REGION_LABELS[k]).join(", ");
}

const REGION_WORDS: Record<string, SkuRegion[]> = {
  "us/ca/mx": ["na"],
  na: ["na"],
  us: ["na"],
  "north america": ["na"],
  "au/eu/uk": ["apac_eu"],
  "apac/eu": ["apac_eu"],
  apac_eu: ["apac_eu"],
  apac: ["apac_eu"],
  eu: ["apac_eu"],
  both: ["na", "apac_eu"],
  all: ["na", "apac_eu"],
  uncategorised: [],
  uncategorized: [],
  none: [],
};

/** Reads a Regions cell back. Null when part of it isn't a region we know. */
export function parseRegionsCell(raw: unknown): SkuRegion[] | null {
  const text = String(raw ?? "").trim().toLowerCase();
  if (!text) return [];
  const out: string[] = [];
  for (const part of text.split(/[,;+&\n]+|\s+and\s+/)) {
    const word = part.trim().replace(/\s+/g, " ");
    if (!word) continue;
    const regions = REGION_WORDS[word];
    if (!regions) return null;
    out.push(...regions);
  }
  return cleanRegions(out);
}
