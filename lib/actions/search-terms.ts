"use server";

import { getSession } from "@/lib/session";
import { getItemAccess } from "@/lib/permissions";
import { createServiceClient } from "@/lib/supabase/service";
import type { AdProduct, TargetedEntry } from "@/lib/search-terms-constants";

/**
 * Search Terms (Market Ops → Automations & Tools → Search Terms). Everything is written by
 * LaLaGreen-PPC-Task's search_terms_sync.py; this page only reads. The tables have RLS on with
 * no policies, so reads use the service client after the page-access check.
 */

const PAGE_SIZE = 1000;
const MAX_RANGE_DAYS = 400;

export interface SearchTermCountry {
  code: string;
  currency: string | null;
  /** Window the latest run pulled, in the marketplace's own dates. */
  window: [string, string] | null;
}

export interface SearchTermSyncRun {
  status: "ok" | "partial" | "error";
  days: number | null;
  rows_upserted: number;
  errors: string[] | null;
  duration_seconds: number | null;
  created_at: string;
}

export interface SearchTermsMeta {
  countries: SearchTermCountry[];
  lastRun: SearchTermSyncRun | null;
  lastGoodRun: SearchTermSyncRun | null;
}

export interface ConvertedSearchTerm {
  ad_product: AdProduct;
  search_term: string;
  impressions: number;
  clicks: number;
  cost: number;
  purchases: number;
  sales: number;
  units: number;
  campaigns: number;
  ad_groups: number;
  days_converted: number;
  last_converted: string | null;
  targeted: TargetedEntry[];
}

export interface SearchTermSource {
  campaign_id: string;
  campaign_name: string | null;
  ad_group_id: string;
  ad_group_name: string | null;
  targeting: string;
  match_type: string | null;
  impressions: number;
  clicks: number;
  cost: number;
  purchases: number;
  sales: number;
}

async function requireView(): Promise<string | null> {
  const session = await getSession();
  if (!session) return "Unauthorized";
  if ((await getItemAccess("marketOps", "search-terms")) === "none") return "Forbidden";
  return null;
}

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

function checkRange(country: string, from: string, to: string): string | null {
  if (!/^[A-Z]{2}$/.test(country)) return "Invalid marketplace";
  if (!isDate(from) || !isDate(to) || from > to) return "Invalid date range";
  const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;
  if (days > MAX_RANGE_DAYS) return `Pick ${MAX_RANGE_DAYS} days or fewer`;
  return null;
}

const RUN_COLUMNS = "status, days, rows_upserted, errors, duration_seconds, created_at, countries";

export async function getSearchTermsMeta(): Promise<{ data: SearchTermsMeta | null; error: string | null }> {
  const denied = await requireView();
  if (denied) return { data: null, error: denied };

  const service = createServiceClient();
  const [lastRes, goodRes] = await Promise.all([
    service.from("ads_search_term_sync_runs").select(RUN_COLUMNS).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    service
      .from("ads_search_term_sync_runs")
      .select(RUN_COLUMNS)
      .in("status", ["ok", "partial"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (lastRes.error) return { data: null, error: lastRes.error.message };
  if (goodRes.error) return { data: null, error: goodRes.error.message };

  const good = goodRes.data as (SearchTermSyncRun & { countries: Record<string, { currency?: string; window?: [string, string] }> | null }) | null;
  const countries: SearchTermCountry[] = Object.entries(good?.countries ?? {})
    .map(([code, c]) => ({ code, currency: c.currency ?? null, window: c.window ?? null }))
    .sort((a, b) => (a.code === "US" ? -1 : b.code === "US" ? 1 : a.code.localeCompare(b.code)));

  const strip = (r: unknown): SearchTermSyncRun | null => {
    if (!r) return null;
    const { countries: _c, ...rest } = r as SearchTermSyncRun & { countries?: unknown };
    void _c;
    return rest;
  };

  return {
    data: { countries, lastRun: strip(lastRes.data), lastGoodRun: strip(good) },
    error: null,
  };
}

export async function getConvertedSearchTerms(
  country: string,
  from: string,
  to: string
): Promise<{ data: ConvertedSearchTerm[] | null; error: string | null }> {
  const denied = await requireView();
  if (denied) return { data: null, error: denied };
  const bad = checkRange(country, from, to);
  if (bad) return { data: null, error: bad };

  const service = createServiceClient();
  const { data, error } = await service.rpc("ads_converted_search_terms", {
    p_country: country,
    p_from: from,
    p_to: to,
  });
  if (error) return { data: null, error: error.message };

  const rows = ((data as ConvertedSearchTerm[] | null) ?? []).map((r) => ({
    ...r,
    cost: Number(r.cost),
    sales: Number(r.sales),
    impressions: Number(r.impressions),
    clicks: Number(r.clicks),
    purchases: Number(r.purchases),
    units: Number(r.units),
  }));
  return { data: rows, error: null };
}

/** Where one search term came from: totals per campaign / ad group / keyword-or-target. */
export async function getSearchTermSources(
  country: string,
  adProduct: AdProduct,
  term: string,
  from: string,
  to: string
): Promise<{ data: SearchTermSource[] | null; error: string | null }> {
  const denied = await requireView();
  if (denied) return { data: null, error: denied };
  const bad = checkRange(country, from, to);
  if (bad) return { data: null, error: bad };
  if (adProduct !== "SP" && adProduct !== "SB") return { data: null, error: "Invalid ad type" };

  const service = createServiceClient();
  type Raw = Omit<SearchTermSource, "cost" | "sales"> & { cost: number | string; sales: number | string };
  const rows: Raw[] = [];
  for (let start = 0; ; start += PAGE_SIZE) {
    const { data, error } = await service
      .from("ads_search_terms")
      .select("campaign_id, campaign_name, ad_group_id, ad_group_name, targeting, match_type, impressions, clicks, cost, purchases, sales")
      .eq("country_code", country)
      .eq("ad_product", adProduct)
      .eq("search_term", term)
      .gte("report_date", from)
      .lte("report_date", to)
      .order("report_date")
      .order("campaign_id")
      .order("ad_group_id")
      .order("keyword_id")
      .range(start, start + PAGE_SIZE - 1);
    if (error) return { data: null, error: error.message };
    rows.push(...((data as Raw[]) ?? []));
    if (!data || data.length < PAGE_SIZE) break;
  }

  const byKey = new Map<string, SearchTermSource>();
  for (const r of rows) {
    const key = `${r.campaign_id}|${r.ad_group_id}|${r.targeting}|${r.match_type ?? ""}`;
    const cur = byKey.get(key);
    if (cur) {
      cur.impressions += r.impressions;
      cur.clicks += r.clicks;
      cur.cost += Number(r.cost);
      cur.purchases += r.purchases;
      cur.sales += Number(r.sales);
      // Names can change; the latest row wins.
      cur.campaign_name = r.campaign_name ?? cur.campaign_name;
      cur.ad_group_name = r.ad_group_name ?? cur.ad_group_name;
    } else {
      byKey.set(key, { ...r, cost: Number(r.cost), sales: Number(r.sales) });
    }
  }
  return {
    data: [...byKey.values()].sort((a, b) => b.purchases - a.purchases || b.sales - a.sales),
    error: null,
  };
}
