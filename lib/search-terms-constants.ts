/**
 * Search Terms page (Market Ops → Automations & Tools → Search Terms). Plain module, not
 * "use server", so client components can import these constants (see CLAUDE.md).
 */

export type AdProduct = "SP" | "SB";

export const AD_PRODUCT_LABELS: Record<AdProduct, string> = {
  SP: "Sponsored Products",
  SB: "Sponsored Brands",
};

/** Orders/sales attribution window the sync stores per ad product. */
export const ATTRIBUTION_DAYS: Record<AdProduct, number> = { SP: 7, SB: 14 };

export const DATE_PRESETS = [7, 14, 30, 60, 90] as const;
export const DEFAULT_PRESET = 30;

/** Rows with no orders are pruned after this many days, so spend/ACOS is only complete inside it. */
export const FULL_RETENTION_DAYS = 95;

export const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  MX: "Mexico",
  UK: "United Kingdom",
  DE: "Germany",
  FR: "France",
  IT: "Italy",
  ES: "Spain",
  NL: "Netherlands",
  BE: "Belgium",
  IE: "Ireland",
  SE: "Sweden",
  PL: "Poland",
  SA: "Saudi Arabia",
  AE: "United Arab Emirates",
  AU: "Australia",
};

/** Customer "search terms" that are really an ASIN clicked from a product-targeting placement. */
export function isAsinTerm(term: string): boolean {
  return /^b0[a-z0-9]{8}$/.test(term);
}

export interface TargetedEntry {
  ad_product: AdProduct;
  /** EXACT / PHRASE / BROAD, ASIN for an SP product target, NEG_EXACT / NEG_PHRASE for a negative keyword. */
  match_type: string;
  ad_groups: number;
}

/**
 * new     = not targeted anywhere in this marketplace: a harvesting candidate.
 * partial = targeted, but not as an exact keyword (or ASIN target) in this ad type.
 * exact   = already an exact keyword / ASIN target in this ad type: nothing to do.
 */
export type TermStatus = "new" | "partial" | "exact";

const isNegative = (t: TargetedEntry) => t.match_type.startsWith("NEG_");

/** Negatives never count as targeted; they only show up in describeTargeted(). */
export function termStatus(term: string, adProduct: AdProduct, targeted: TargetedEntry[]): TermStatus {
  if (isAsinTerm(term)) {
    return targeted.some((t) => t.match_type === "ASIN") ? "exact" : "new";
  }
  const keywords = targeted.filter((t) => t.match_type !== "ASIN" && !isNegative(t));
  if (keywords.some((t) => t.ad_product === adProduct && t.match_type === "EXACT")) return "exact";
  return keywords.length > 0 ? "partial" : "new";
}

export const TERM_STATUS_LABELS: Record<TermStatus, string> = {
  new: "New keyword candidate",
  partial: "Not exact yet",
  exact: "Already exact",
};

/** Short description of where a term is already targeted, e.g. "SP exact (2), SB phrase". */
export function describeTargeted(targeted: TargetedEntry[]): string {
  if (!targeted.length) return "Not targeted";
  return [...targeted]
    .sort((a, b) => a.ad_product.localeCompare(b.ad_product) || a.match_type.localeCompare(b.match_type))
    .map((t) => {
      const kind =
        t.match_type === "ASIN"
          ? "ASIN target"
          : isNegative(t)
            ? `negative ${t.match_type.slice(4).toLowerCase()}`
            : t.match_type.toLowerCase();
      return `${t.ad_product} ${kind}${t.ad_groups > 1 ? ` (${t.ad_groups})` : ""}`;
    })
    .join(", ");
}
