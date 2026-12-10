/**
 * Shared types + profit model for /market-ops/price-list. Kept out of lib/actions/price-list.ts
 * because a "use server" file must not export plain constants or functions for client import
 * (see CLAUDE.md → Server Actions).
 *
 * The profit model is the one in "ShopLaLa Pricing (US).xlsx":
 *   profit(price) = price × (1 − variable rate) − fixed cost
 * where the variable part scales with the price (referral, PPC, returns, misc) and the fixed part
 * doesn't (landing cost, FBA fee, storage).
 */

/** Per-unit costs charged as a share of the selling price. Mirrors the sheet's AH–AK columns. */
export const VARIABLE_RATES = [
  { key: "referral", label: "Referral fee", rate: 0.15 },
  { key: "ppc", label: "PPC", rate: 0.1 },
  { key: "returns", label: "Returns", rate: 0.085 },
  { key: "misc", label: "Misc", rate: 0.06 },
] as const;

export const VARIABLE_RATE = VARIABLE_RATES.reduce((sum, r) => sum + r.rate, 0); // 0.395

/**
 * RMB → USD for the landing cost when price_list_settings has no row yet. The live rate is
 * staff-editable on the page (saveExchangeRate); 6.9 is what the pricing sheet used.
 */
export const DEFAULT_RMB_PER_USD = 6.9;

export interface ExchangeRate {
  rmbPerUsd: number;
  updatedAt: string | null;
  updatedBy: string | null;
}

export const FLEXIBILITY_OPTIONS = ["Tight", "Moderate", "Flexible", "Discontinue"] as const;
export type Flexibility = (typeof FLEXIBILITY_OPTIONS)[number];

/**
 * What each pricing-flexibility tag means. The pricing sheet only ever had the words, so these are
 * the portal's working definitions; shown in the import template's legend and the Add SKU dialog.
 */
export const FLEXIBILITY_HELP: Record<Flexibility, string> = {
  Tight: "Keep the price at or very near Ideal. Only small, short moves (a few %) inside Low to High. Use for core sellers and price-sensitive listings.",
  Moderate: "The price can move anywhere between Low and High, e.g. to answer a competitor or run a deal, then come back to Ideal.",
  Flexible: "Free to move across the whole range, including sitting at Low for long promotions or to clear extra stock.",
  Discontinue: "Being phased out and won't be restocked. Price to sell through the remaining stock, down to Low (never below break-even without approval).",
};

export interface ActivePlanRef {
  id: string;
  price_type: "your_price" | "sale_price";
  current_price: number;
  target_price: number;
  direction: "increase" | "decrease";
}

export interface PriceListRow {
  sku: string;
  asin: string | null;
  productName: string | null;
  factoryId: string | null;
  factoryName: string | null;
  /** Amazon's sales price from the latest FBA fee snapshot (falls back to Your Price). */
  currentPrice: number | null;
  fbaFee: number | null;
  /** Products page landed cost (RMB), and the same converted to USD at the page's exchange rate. */
  landingRmb: number | null;
  landingUsd: number | null;
  storageUsd: number | null;
  sheetFixedCost: number | null;
  ideal: number | null;
  low: number | null;
  high: number | null;
  flexibility: string | null;
  pcsPerSet: number | null;
  rangeUpdatedAt: string | null;
  /** Null with a date = imported from the pricing sheet. */
  rangeUpdatedBy: string | null;
  activePlan: ActivePlanRef | null;
  /** Current-price equivalent from the snapshot ~PRICE_TREND_DAYS ago (PriceListData.trendDate). */
  trendFromPrice: number | null;
}

export interface PriceListData {
  rows: PriceListRow[];
  factories: { id: string; short_name: string }[];
  /** Date of the FBA fee snapshot the current prices and fees come from. */
  snapshotDate: string | null;
  /** Date of the snapshot trendFromPrice comes from; null when there's no history that far back. */
  trendDate: string | null;
  exchangeRate: ExchangeRate;
}

/** How far back the table's "vs 30 days ago" figure looks. */
export const PRICE_TREND_DAYS = 30;
/** fba_fee_snapshots is pruned after 400 days, so this is everything we have. */
export const PRICE_HISTORY_MAX_DAYS = 400;

export interface PriceHistoryPoint {
  /** SGT snapshot date, YYYY-MM-DD. */
  date: string;
  yourPrice: number | null;
  salesPrice: number | null;
}

export interface PriceChange {
  date: string;
  /** The last snapshot before this one; there may be missing days in between. */
  fromDate: string;
  /** "both" = Your Price and Sales Price made the same move that day (the usual case, no sale running). */
  field: "yourPrice" | "salesPrice" | "both";
  from: number;
  to: number;
}

export interface PriceHistory {
  points: PriceHistoryPoint[];
  /** Newest first. */
  changes: PriceChange[];
}

/** Every day Your Price or Sales Price differs from the previous snapshot that had a value. */
export function priceChanges(points: PriceHistoryPoint[]): PriceChange[] {
  const out: PriceChange[] = [];
  for (const field of ["yourPrice", "salesPrice"] as const) {
    let prev: { date: string; value: number } | null = null;
    for (const p of points) {
      const v = p[field];
      if (v === null) continue;
      if (prev && Math.abs(v - prev.value) >= 0.005) {
        out.push({ date: p.date, fromDate: prev.date, field, from: prev.value, to: v });
      }
      prev = { date: p.date, value: v };
    }
  }
  const merged: PriceChange[] = [];
  for (const c of out) {
    if (c.field !== "salesPrice") continue;
    const twin = out.find(
      (o) => o.field === "yourPrice" && o.date === c.date && o.from === c.from && o.to === c.to && o.fromDate === c.fromDate
    );
    if (twin) {
      merged.push({ ...c, field: "both" });
      twin.field = "both"; // marks it as consumed
    } else {
      merged.push(c);
    }
  }
  for (const c of out) if (c.field === "yourPrice") merged.push(c);
  return merged.sort((a, b) => (a.date === b.date ? a.field.localeCompare(b.field) : b.date.localeCompare(a.date)));
}

export interface FixedCost {
  total: number | null;
  /** "live" = built from Products + FBA Fee Tracker; "sheet" = the pricing sheet's figure. */
  source: "live" | "sheet" | null;
}

export function fixedCost(row: PriceListRow): FixedCost {
  if (row.landingUsd !== null && row.fbaFee !== null) {
    return { total: row.landingUsd + row.fbaFee + (row.storageUsd ?? 0), source: "live" };
  }
  if (row.sheetFixedCost !== null) return { total: row.sheetFixedCost, source: "sheet" };
  return { total: null, source: null };
}

export interface ProfitAt {
  price: number;
  profit: number;
  /** Profit ÷ price. */
  margin: number;
}

export function profitAt(price: number | null, fixed: number | null): ProfitAt | null {
  if (price === null || fixed === null || price <= 0) return null;
  const profit = price * (1 - VARIABLE_RATE) - fixed;
  return { price, profit, margin: profit / price };
}

/** The price where profit is exactly $0. */
export function breakEven(fixed: number | null): number | null {
  return fixed === null ? null : fixed / (1 - VARIABLE_RATE);
}

export type PriceStatus = "loss" | "below" | "low" | "on" | "high" | "above" | "none";

/**
 * Where the current price sits. "on" = within 2% of ideal; "low"/"high" = inside the range but
 * off ideal; "below"/"above" = outside the range; "loss" = under break-even.
 */
export function priceStatus(row: PriceListRow): PriceStatus {
  const { currentPrice: p, ideal, low, high } = row;
  if (p === null || ideal === null) return "none";
  const be = breakEven(fixedCost(row).total);
  if (be !== null && p < be) return "loss";
  if (low !== null && p < low) return "below";
  if (high !== null && p > high) return "above";
  if (Math.abs(p - ideal) <= ideal * 0.02) return "on";
  return p < ideal ? "low" : "high";
}

export const STATUS_META: Record<PriceStatus, { label: string; dot: string; text: string }> = {
  loss: { label: "Losing money", dot: "bg-red-600", text: "text-red-600 dark:text-red-400" },
  below: { label: "Below range", dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  low: { label: "Under ideal", dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400" },
  on: { label: "At ideal", dot: "bg-emerald-600", text: "text-emerald-700 dark:text-emerald-400" },
  high: { label: "Over ideal", dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400" },
  above: { label: "Above range", dot: "bg-sky-500", text: "text-sky-600 dark:text-sky-400" },
  none: { label: "No range", dot: "bg-muted-foreground/40", text: "text-muted-foreground" },
};

/** True when the stored range breaks low ≤ ideal ≤ high (8 rows came in that way from the sheet). */
export function rangeOutOfOrder(row: Pick<PriceListRow, "low" | "ideal" | "high">): boolean {
  const { low, ideal, high } = row;
  return (
    (low !== null && ideal !== null && low > ideal) ||
    (ideal !== null && high !== null && ideal > high) ||
    (low !== null && high !== null && low > high)
  );
}

export function usd(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

export function pct(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${(value * 100).toFixed(digits)}%`;
}
