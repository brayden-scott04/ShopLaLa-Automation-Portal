"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import {
  DEFAULT_RMB_PER_USD,
  FLEXIBILITY_OPTIONS,
  type ActivePlanRef,
  type ExchangeRate,
  type PriceListData,
  type PriceListRow,
} from "@/lib/price-list";
import type { PricePlan } from "@/lib/actions/price-change-plans";

type Result<T> = { data: T | null; error: string | null };

const COUNTRY = "US";
const PAGE_SIZE = 1000;

/** Same item check the page's layout.tsx guard enforces on navigation. */
async function requirePageAccess() {
  const session = await getSession();
  if (!session) return { session: null, error: "Unauthorized" as const };
  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, "marketOps", "price-list")) {
    return { session: null, error: "Forbidden" as const };
  }
  return { session, error: null };
}

/** PostgREST caps a response at 1000 rows; fba_fee_snapshots alone has ~1900 per day. */
async function selectAll<T>(
  build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<{ data: T[]; error: string | null }> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await build(from, from + PAGE_SIZE - 1);
    if (error) return { data: [], error: error.message };
    out.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return { data: out, error: null };
  }
}

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

interface RangeRow {
  sku: string;
  ideal_price: number | null;
  low_price: number | null;
  high_price: number | null;
  flexibility: string | null;
  pcs_per_set: number | null;
  storage_usd: number | null;
  sheet_fixed_cost_usd: number | null;
  range_updated_at: string | null;
  range_updated_by: string | null;
}

interface CostRow {
  sku: string;
  partner_id: string | null;
  price_rmb: number | null;
  local_delivery_rmb: number | null;
  shipping_fee_rmb: number | null;
  commission_rate: number | null;
}

interface SnapshotRow {
  sku: string;
  asin: string | null;
  product_name: string | null;
  fee_per_unit: number | null;
  your_price: number | null;
  sales_price: number | null;
}

/**
 * One row per NA Master List SKU (in Master List order), plus any SKU that only has a price
 * range. Joins the range, the Products landing cost + factory, the latest US FBA fee snapshot
 * (current price + FBA fee) and the SKU's active US price plan.
 */
export async function getPriceList(): Promise<Result<PriceListData>> {
  const { error } = await requirePageAccess();
  if (error) return { data: null, error };

  const client = await createClient();

  const latestRes = await client
    .from("fba_fee_snapshots")
    .select("snapshot_date")
    .eq("country_code", COUNTRY)
    .order("snapshot_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latestRes.error) return { data: null, error: latestRes.error.message };
  const snapshotDate: string | null = latestRes.data?.snapshot_date ?? null;

  const [skusRes, rangesRes, costsRes, factoriesRes, snapsRes, plansRes, fxRes] = await Promise.all([
    selectAll<{ sku: string }>((from, to) =>
      client.from("sku_master_list").select("sku").contains("regions", ["na"]).order("position").range(from, to)
    ),
    selectAll<RangeRow>((from, to) =>
      client
        .from("sku_price_ranges")
        .select(
          "sku, ideal_price, low_price, high_price, flexibility, pcs_per_set, storage_usd, sheet_fixed_cost_usd, range_updated_at, range_updated_by"
        )
        .order("sku")
        .range(from, to)
    ),
    selectAll<CostRow>((from, to) =>
      client
        .from("product_prices")
        .select("sku, partner_id, price_rmb, local_delivery_rmb, shipping_fee_rmb, commission_rate")
        .order("sku")
        .range(from, to)
    ),
    client.from("supply_partners").select("id, short_name, sort_order").eq("kind", "factory").order("sort_order"),
    snapshotDate
      ? selectAll<SnapshotRow>((from, to) =>
          client
            .from("fba_fee_snapshots")
            .select("sku, asin, product_name, fee_per_unit, your_price, sales_price")
            .eq("country_code", COUNTRY)
            .eq("snapshot_date", snapshotDate)
            .order("sku")
            .range(from, to)
        )
      : Promise.resolve({ data: [] as SnapshotRow[], error: null }),
    client
      .from("price_change_plans")
      .select("id, sku, price_type, current_price, target_price, direction")
      .eq("marketplace", COUNTRY)
      .eq("status", "active"),
    client.from("price_list_settings").select("rmb_per_usd, updated_at, updated_by").eq("id", 1).maybeSingle(),
  ]);

  for (const res of [skusRes, rangesRes, costsRes, snapsRes]) {
    if (res.error) return { data: null, error: res.error };
  }
  if (factoriesRes.error) return { data: null, error: factoriesRes.error.message };
  if (plansRes.error) return { data: null, error: plansRes.error.message };
  // PGRST205 = table not found (sql/price_list_settings_migration.sql not run yet). The rate is a
  // setting with a sensible default, so that shouldn't take the whole page down; saving a new
  // rate still fails loudly until the table exists.
  if (fxRes.error && fxRes.error.code !== "PGRST205") return { data: null, error: fxRes.error.message };

  const exchangeRate: ExchangeRate = {
    rmbPerUsd: num(fxRes.data?.rmb_per_usd) ?? DEFAULT_RMB_PER_USD,
    updatedAt: fxRes.data?.updated_at ?? null,
    updatedBy: fxRes.data?.updated_by ?? null,
  };

  const factories = (factoriesRes.data ?? []).map((f) => ({ id: f.id as string, short_name: f.short_name as string }));
  const factoryName = new Map(factories.map((f) => [f.id, f.short_name]));
  const ranges = new Map(rangesRes.data.map((r) => [r.sku, r]));
  const costs = new Map(costsRes.data.map((c) => [c.sku, c]));
  const snaps = new Map(snapsRes.data.map((s) => [s.sku, s]));
  const plans = new Map<string, ActivePlanRef>();
  for (const p of plansRes.data ?? []) {
    // A SKU can have one Your Price and one Sale Price plan; show the Sale Price one, it's what buyers pay.
    if (plans.has(p.sku) && p.price_type !== "sale_price") continue;
    plans.set(p.sku, {
      id: p.id,
      price_type: p.price_type,
      current_price: Number(p.current_price),
      target_price: Number(p.target_price),
      direction: p.direction,
    });
  }

  const order = skusRes.data.map((s) => s.sku);
  const listed = new Set(order);
  for (const r of rangesRes.data) if (!listed.has(r.sku)) order.push(r.sku);

  const rows: PriceListRow[] = order.map((sku) => {
    const range = ranges.get(sku);
    const cost = costs.get(sku);
    const snap = snaps.get(sku);

    let landingRmb: number | null = null;
    const priceRmb = num(cost?.price_rmb);
    const shippingRmb = num(cost?.shipping_fee_rmb);
    if (cost && priceRmb !== null && shippingRmb !== null) {
      // Same as landedCostRmb() in lib/product-prices.ts: price + delivery + shipping + commission.
      landingRmb =
        priceRmb + (num(cost.local_delivery_rmb) ?? 0) + shippingRmb + priceRmb * (num(cost.commission_rate) ?? 0);
    }

    return {
      sku,
      asin: snap?.asin ?? null,
      productName: snap?.product_name ?? null,
      factoryId: cost?.partner_id ?? null,
      factoryName: cost?.partner_id ? factoryName.get(cost.partner_id) ?? null : null,
      currentPrice: num(snap?.sales_price) ?? num(snap?.your_price),
      fbaFee: num(snap?.fee_per_unit),
      landingRmb,
      landingUsd: landingRmb === null ? null : landingRmb / exchangeRate.rmbPerUsd,
      storageUsd: num(range?.storage_usd),
      sheetFixedCost: num(range?.sheet_fixed_cost_usd),
      ideal: num(range?.ideal_price),
      low: num(range?.low_price),
      high: num(range?.high_price),
      flexibility: range?.flexibility ?? null,
      pcsPerSet: range?.pcs_per_set ?? null,
      rangeUpdatedAt: range?.range_updated_at ?? null,
      rangeUpdatedBy: range?.range_updated_by ?? null,
      activePlan: plans.get(sku) ?? null,
    };
  });

  return { data: { rows, factories, snapshotDate, exchangeRate }, error: null };
}

/** Sets the RMB → USD rate used for every SKU's landing cost. */
export async function saveExchangeRate(rmbPerUsd: number): Promise<Result<ExchangeRate>> {
  const { session, error } = await requirePageAccess();
  if (error) return { data: null, error };
  const denied = await requireItemEdit("marketOps", "price-list");
  if (denied) return { data: null, error: denied };

  // A sanity window, not a forecast: catches a typo like 69 or 0.69 before it rewrites every profit.
  if (!Number.isFinite(rmbPerUsd) || rmbPerUsd < 3 || rmbPerUsd > 15) {
    return { data: null, error: "Enter a rate between 3 and 15 RMB per USD" };
  }
  const rate: ExchangeRate = {
    rmbPerUsd: Math.round(rmbPerUsd * 10000) / 10000,
    updatedAt: new Date().toISOString(),
    updatedBy: session!.username,
  };
  const { error: writeError } = await createServiceClient()
    .from("price_list_settings")
    .upsert(
      { id: 1, rmb_per_usd: rate.rmbPerUsd, updated_at: rate.updatedAt, updated_by: rate.updatedBy },
      { onConflict: "id" }
    );
  if (writeError) {
    if (writeError.code === "PGRST205") {
      return { data: null, error: "Run sql/price_list_settings_migration.sql in Supabase first" };
    }
    return { data: null, error: writeError.message };
  }
  return { data: rate, error: null };
}

export interface PriceRangeInput {
  ideal: number | null;
  low: number | null;
  high: number | null;
  flexibility: string | null;
}

/** Saves a SKU's ideal / low / high and stamps who changed it. */
export async function savePriceRange(
  sku: string,
  input: PriceRangeInput
): Promise<Result<{ rangeUpdatedAt: string; rangeUpdatedBy: string }>> {
  const { session, error } = await requirePageAccess();
  if (error) return { data: null, error };
  const denied = await requireItemEdit("marketOps", "price-list");
  if (denied) return { data: null, error: denied };

  const cleanSku = sku.trim();
  if (!cleanSku) return { data: null, error: "SKU is required" };

  const prices: Record<"ideal" | "low" | "high", number | null> = { ideal: null, low: null, high: null };
  for (const key of ["ideal", "low", "high"] as const) {
    const v = input[key];
    if (v === null) continue;
    if (!Number.isFinite(v) || v <= 0 || v > 100000) return { data: null, error: "Enter a valid price" };
    prices[key] = Math.round(v * 100) / 100;
  }
  const { ideal, low, high } = prices;
  if ((low !== null && ideal !== null && low > ideal) || (ideal !== null && high !== null && ideal > high) || (low !== null && high !== null && low > high)) {
    return { data: null, error: "Prices must go Low ≤ Ideal ≤ High" };
  }
  const flexibility = input.flexibility?.trim() || null;
  if (flexibility && !(FLEXIBILITY_OPTIONS as readonly string[]).includes(flexibility)) {
    return { data: null, error: "Invalid pricing flexibility" };
  }

  const service = createServiceClient();
  const { data: existing, error: readError } = await service
    .from("sku_price_ranges")
    .select("ideal_price, low_price, high_price, range_updated_at, range_updated_by")
    .eq("sku", cleanSku)
    .maybeSingle();
  if (readError) return { data: null, error: readError.message };

  const now = new Date().toISOString();
  const rangeChanged =
    !existing ||
    num(existing.ideal_price) !== ideal ||
    num(existing.low_price) !== low ||
    num(existing.high_price) !== high;
  // Changing only the flexibility tag doesn't count as a new price range.
  const stamp = rangeChanged
    ? { range_updated_at: now, range_updated_by: session!.username }
    : { range_updated_at: existing!.range_updated_at, range_updated_by: existing!.range_updated_by };

  const { error: writeError } = await service.from("sku_price_ranges").upsert(
    {
      sku: cleanSku,
      ideal_price: ideal,
      low_price: low,
      high_price: high,
      flexibility,
      ...stamp,
      updated_at: now,
    },
    { onConflict: "sku" }
  );
  if (writeError) return { data: null, error: writeError.message };

  return { data: { rangeUpdatedAt: stamp.range_updated_at ?? now, rangeUpdatedBy: stamp.range_updated_by ?? "" }, error: null };
}

/** The SKU's US price change plans, newest first, for the expanded row. */
export async function listSkuPricePlans(sku: string): Promise<Result<PricePlan[]>> {
  const { error } = await requirePageAccess();
  if (error) return { data: null, error };

  const client = await createClient();
  const { data, error: dbError } = await client
    .from("price_change_plans")
    .select(
      "id, sku, marketplace, price_type, start_price, current_price, target_price, increment, direction, status, created_by, created_at, updated_at, cancelled_at"
    )
    .eq("sku", sku)
    .eq("marketplace", COUNTRY)
    .order("created_at", { ascending: false })
    .limit(10);
  if (dbError) return { data: null, error: dbError.message };

  const plans = (data ?? []).map((p) => ({
    ...p,
    start_price: Number(p.start_price),
    current_price: Number(p.current_price),
    target_price: Number(p.target_price),
    increment: Number(p.increment),
    manual_steps_today: 0,
  })) as PricePlan[];
  return { data: plans, error: null };
}
