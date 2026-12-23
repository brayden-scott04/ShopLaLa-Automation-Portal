"use server";

import { requireLibraryApply } from "@/lib/library/guard";

import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import {
  DEFAULT_RMB_PER_USD,
  FLEXIBILITY_OPTIONS,
  PRICE_HISTORY_MAX_DAYS,
  PRICE_TREND_DAYS,
  priceChanges,
  type ActivePlanRef,
  type PriceHistory,
  type PriceHistoryPoint,
  type ExchangeRate,
  type PriceListData,
  type PriceListRow,
  usd,
} from "@/lib/price-list";
import {
  parsePriceListMatrix,
  parseRowCells,
  pricesInOrder,
  TEMPLATE_SHEET,
  type ImportField,
  type PriceListImportPreview,
  type PriceSheetRow,
} from "@/lib/price-list-import";
import type { PricePlan } from "@/lib/actions/price-change-plans";
import { NOT_AN_EXPORT, planDeletes } from "@/lib/import-sync";
import { readExportMarker } from "@/lib/xlsx/export-marker";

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

  // The oldest snapshot inside the trend window, so "30d" still works if a day or two is missing.
  let trendDate: string | null = null;
  if (snapshotDate) {
    const since = new Date(`${snapshotDate}T00:00:00Z`);
    since.setUTCDate(since.getUTCDate() - PRICE_TREND_DAYS);
    const trendRes = await client
      .from("fba_fee_snapshots")
      .select("snapshot_date")
      .eq("country_code", COUNTRY)
      .gte("snapshot_date", since.toISOString().slice(0, 10))
      .lt("snapshot_date", snapshotDate)
      .order("snapshot_date", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (trendRes.error) return { data: null, error: trendRes.error.message };
    trendDate = trendRes.data?.snapshot_date ?? null;
  }

  const [skusRes, rangesRes, costsRes, factoriesRes, snapsRes, plansRes, fxRes, trendRes] = await Promise.all([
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
    trendDate
      ? selectAll<Pick<SnapshotRow, "sku" | "your_price" | "sales_price">>((from, to) =>
          client
            .from("fba_fee_snapshots")
            .select("sku, your_price, sales_price")
            .eq("country_code", COUNTRY)
            .eq("snapshot_date", trendDate)
            .order("sku")
            .range(from, to)
        )
      : Promise.resolve({ data: [] as Pick<SnapshotRow, "sku" | "your_price" | "sales_price">[], error: null }),
  ]);

  for (const res of [skusRes, rangesRes, costsRes, snapsRes, trendRes]) {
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
  const earlier = new Map(trendRes.data.map((s) => [s.sku, num(s.sales_price) ?? num(s.your_price)]));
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
      trendFromPrice: earlier.get(sku) ?? null,
    };
  });

  return { data: { rows, factories, snapshotDate, trendDate, exchangeRate }, error: null };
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

/**
 * The SKU's daily US Your Price / Sales Price from fba_fee_snapshots (kept 400 days by the
 * Daily-Report sync), oldest first, plus the days either price moved. A day the SKU is missing
 * from the report is simply absent, not a zero.
 */
export async function getSkuPriceHistory(sku: string): Promise<Result<PriceHistory>> {
  const { error } = await requirePageAccess();
  if (error) return { data: null, error };

  const client = await createClient();
  const { data, error: dbError } = await client
    .from("fba_fee_snapshots")
    .select("snapshot_date, your_price, sales_price")
    .eq("country_code", COUNTRY)
    .eq("sku", sku)
    .order("snapshot_date", { ascending: true })
    .limit(PRICE_HISTORY_MAX_DAYS);
  if (dbError) return { data: null, error: dbError.message };

  const points: PriceHistoryPoint[] = (data ?? []).map((r) => ({
    date: r.snapshot_date as string,
    yourPrice: num(r.your_price),
    salesPrice: num(r.sales_price),
  }));
  return { data: { points, changes: priceChanges(points) }, error: null };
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

// ── Adding SKUs: one at a time, or from Excel ─────────────────────────────────────────────

interface StoredRange {
  sku: string;
  ideal_price: number | null;
  low_price: number | null;
  high_price: number | null;
  flexibility: string | null;
  pcs_per_set: number | null;
  storage_usd: number | null;
  range_updated_at: string | null;
  range_updated_by: string | null;
}

const STORED_RANGE_COLUMNS =
  "sku, ideal_price, low_price, high_price, flexibility, pcs_per_set, storage_usd, range_updated_at, range_updated_by";

/** What a sheet row turns into once blanks fall back to the stored values. */
interface MergedRange {
  sku: string;
  low_price: number | null;
  ideal_price: number | null;
  high_price: number | null;
  flexibility: string | null;
  pcs_per_set: number | null;
  storage_usd: number | null;
  range_updated_at: string | null;
  range_updated_by: string | null;
}

function mergeRow(
  row: PriceSheetRow,
  existing: StoredRange | undefined,
  username: string,
  now: string
): { merged: MergedRange; changed: boolean; error: string | null } {
  const pick = <T,>(v: T | null | undefined, stored: T | null): T | null => (v === undefined ? stored : v);
  const prior = {
    low: num(existing?.low_price),
    ideal: num(existing?.ideal_price),
    high: num(existing?.high_price),
    flexibility: existing?.flexibility ?? null,
    pcs: existing?.pcs_per_set ?? null,
    storage: num(existing?.storage_usd),
  };
  const low = pick(row.low, prior.low);
  const ideal = pick(row.ideal, prior.ideal);
  const high = pick(row.high, prior.high);
  const flexibility = pick(row.flexibility, prior.flexibility);
  const pcs = pick(row.pcsPerSet, prior.pcs);
  const storage = pick(row.storageUsd, prior.storage);

  const touchesPrices = row.low !== undefined || row.ideal !== undefined || row.high !== undefined;
  const movesPrices = low !== prior.low || ideal !== prior.ideal || high !== prior.high;
  // Only refuse what this row causes: 8 sheet-imported rows are already out of order, and a file
  // that only sets their storage (or an export that leaves their prices as they are) shouldn't fail on that.
  const error =
    touchesPrices && movesPrices && !pricesInOrder({ low, ideal, high })
      ? `Prices would be out of order: Low ${usd(low)}, Ideal ${usd(ideal)}, High ${usd(high)}`
      : null;

  const rangeChanged = existing
    ? low !== prior.low || ideal !== prior.ideal || high !== prior.high
    : low !== null || ideal !== null || high !== null;
  // A new SKU with nothing set (an exported Master List SKU that still has no range) writes nothing.
  const empty = [low, ideal, high, flexibility, pcs, storage].every((v) => v === null);
  const changed =
    (!existing && !empty) ||
    rangeChanged ||
    flexibility !== prior.flexibility ||
    pcs !== prior.pcs ||
    storage !== prior.storage;

  return {
    merged: {
      sku: row.sku,
      low_price: low,
      ideal_price: ideal,
      high_price: high,
      flexibility,
      pcs_per_set: pcs,
      storage_usd: storage,
      range_updated_at: rangeChanged ? now : existing?.range_updated_at ?? null,
      range_updated_by: rangeChanged ? username : existing?.range_updated_by ?? null,
    },
    changed,
    error,
  };
}

async function loadStoredRanges(skus: string[]): Promise<{ data: Map<string, StoredRange>; error: string | null }> {
  const service = createServiceClient();
  const out = new Map<string, StoredRange>();
  // .in() goes in the URL, so keep each batch short enough for it.
  for (let i = 0; i < skus.length; i += 200) {
    const { data, error } = await service
      .from("sku_price_ranges")
      .select(STORED_RANGE_COLUMNS)
      .in("sku", skus.slice(i, i + 200));
    if (error) return { data: out, error: error.message };
    for (const r of (data ?? []) as StoredRange[]) out.set(r.sku, r);
  }
  return { data: out, error: null };
}

type ReadSheet = { matrix: unknown[][]; workbook: XLSX.WorkBook; error: null } | { matrix: null; workbook: null; error: string };

async function readSheet(formData: FormData): Promise<ReadSheet> {
  const file = formData.get("file");
  if (!(file instanceof File)) return { matrix: null, workbook: null, error: "No file provided" };
  if (file.size > 5_000_000) return { matrix: null, workbook: null, error: "File too large (max 5MB)" };
  try {
    const workbook = XLSX.read(Buffer.from(await file.arrayBuffer()), { type: "buffer" });
    // Prefer the template's own sheet, so a reordered workbook still reads the right tab.
    const name = workbook.SheetNames.find((n) => n.trim().toLowerCase() === TEMPLATE_SHEET.toLowerCase()) ?? workbook.SheetNames[0];
    const matrix = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: true, defval: null }) as unknown[][];
    return { matrix, workbook, error: null };
  } catch {
    return { matrix: null, workbook: null, error: "Couldn't read this file. Make sure it's an Excel (.xlsx) or CSV file." };
  }
}

/** Every SKU with a range row, for working out what an exported file deletes. */
async function allRangeSkus(): Promise<{ data: Set<string>; error: string | null }> {
  const service = createServiceClient();
  const res = await selectAll<{ sku: string }>((from, to) =>
    service.from("sku_price_ranges").select("sku").order("sku").range(from, to)
  );
  return { data: new Set(res.data.map((r) => r.sku)), error: res.error };
}

type PlannedImport = PriceListImportPreview & { writes: MergedRange[] };

async function planImport(formData: FormData, username: string): Promise<Result<PlannedImport>> {
  const { matrix, workbook, error: readError } = await readSheet(formData);
  if (!matrix) return { data: null, error: readError };

  // A file from the page's Export is the new truth: blank cells clear, removed SKUs are deleted.
  const exported = readExportMarker(workbook, "price-list") !== null;
  const parsed = parsePriceListMatrix(matrix, { blankClears: exported });
  if (!parsed.headerFound) {
    return { data: null, error: 'Couldn\'t find a "SKU" column header. Use the template from "Download template".' };
  }

  let sync = NOT_AN_EXPORT;
  if (exported) {
    const ranged = await allRangeSkus();
    if (ranged.error) return { data: null, error: ranged.error };
    // Rows skipped for a bad value still count as present, so they're never deleted.
    const inFile = [...parsed.rows.map((r) => r.sku), ...parsed.errors.flatMap((e) => (e.sku ? [e.sku] : []))];
    sync = planDeletes(workbook, "price-list", inFile, ranged.data);
  }
  if (parsed.rows.length === 0 && parsed.errors.length === 0 && sync.deletes.length === 0) {
    return { data: null, error: "The file has no SKU rows under the header." };
  }

  const stored = await loadStoredRanges(parsed.rows.map((r) => r.sku));
  if (stored.error) return { data: null, error: stored.error };

  const now = new Date().toISOString();
  const errors = [...parsed.errors];
  const rows: PriceSheetRow[] = [];
  const writes: MergedRange[] = [];
  let added = 0;
  let updated = 0;
  let unchanged = 0;
  for (const row of parsed.rows) {
    const existing = stored.data.get(row.sku);
    const { merged, changed, error } = mergeRow(row, existing, username, now);
    if (error) {
      errors.push({ line: row.line, sku: row.sku, message: error });
      continue;
    }
    rows.push(row);
    if (!changed) unchanged++;
    else if (!existing) added++;
    else updated++;
    if (changed) writes.push(merged);
  }
  errors.sort((a, b) => a.line - b.line);

  return {
    data: { rows, errors, warnings: parsed.warnings, columns: parsed.columns, added, updated, unchanged, sync, writes },
    error: null,
  };
}

/** Reads an uploaded sheet and reports what importing it would do. Writes nothing. */
export async function previewPriceListImport(formData: FormData): Promise<Result<PriceListImportPreview>> {
  const { session, error } = await requirePageAccess();
  if (error) return { data: null, error };
  const denied = await requireItemEdit("marketOps", "price-list");
  if (denied) return { data: null, error: denied };

  const res = await planImport(formData, session!.username);
  if (!res.data) return { data: null, error: res.error };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { writes, ...preview } = res.data;
  return { data: preview, error: null };
}

/**
 * Imports the same file the preview read. Re-parses it rather than trusting rows from the
 * browser, so the server's validation is the one that counts. Upserts by SKU; a blank cell keeps
 * the stored value and "clear" empties it. A file from the page's Export is the new truth
 * instead: blank cells clear, and SKUs removed from it lose their range row.
 */
export async function importPriceList(
  formData: FormData
): Promise<Result<{ written: number; deleted: number; skipped: number }>> {
  const viaLibrary = await requireLibraryApply();
  if (viaLibrary) return { data: null, error: viaLibrary };
  const { session, error } = await requirePageAccess();
  if (error) return { data: null, error };
  const denied = await requireItemEdit("marketOps", "price-list");
  if (denied) return { data: null, error: denied };

  const res = await planImport(formData, session!.username);
  if (!res.data) return { data: null, error: res.error };
  const { writes, errors, sync } = res.data;

  const service = createServiceClient();
  const now = new Date().toISOString();
  for (let i = 0; i < writes.length; i += 500) {
    const chunk = writes.slice(i, i + 500).map((w) => ({ ...w, updated_at: now }));
    const { error: writeError } = await service.from("sku_price_ranges").upsert(chunk, { onConflict: "sku" });
    if (writeError) {
      return { data: null, error: `Stopped after ${i} rows: ${writeError.message}` };
    }
  }

  const deleteSkus = sync.deletes.map((d) => d.key);
  for (let i = 0; i < deleteSkus.length; i += 200) {
    const { error: deleteError } = await service.from("sku_price_ranges").delete().in("sku", deleteSkus.slice(i, i + 200));
    if (deleteError) return { data: null, error: `Saved the changes, but stopped deleting: ${deleteError.message}` };
  }
  return { data: { written: writes.length, deleted: deleteSkus.length, skipped: errors.length }, error: null };
}

export type NewSkuInput = { sku: string } & Partial<Record<ImportField, string>>;

/** Adds one SKU to the price list. Refuses a SKU that already has a range row (edit that row instead). */
export async function addPriceListSku(input: NewSkuInput): Promise<Result<{ sku: string }>> {
  const { session, error } = await requirePageAccess();
  if (error) return { data: null, error };
  const denied = await requireItemEdit("marketOps", "price-list");
  if (denied) return { data: null, error: denied };

  const sku = (input.sku ?? "").trim();
  if (!sku) return { data: null, error: "SKU is required" };
  if (sku.length > 80) return { data: null, error: "SKU is too long" };

  const parsed = parseRowCells(0, sku, input);
  if ("error" in parsed) return { data: null, error: parsed.error };

  const stored = await loadStoredRanges([sku]);
  if (stored.error) return { data: null, error: stored.error };
  if (stored.data.has(sku)) {
    return { data: null, error: `${sku} is already on the price list. Open its row to edit the range.` };
  }

  const { merged, error: orderError } = mergeRow(parsed.row, undefined, session!.username, new Date().toISOString());
  if (orderError) return { data: null, error: "Prices must go Low ≤ Ideal ≤ High" };

  const { error: writeError } = await createServiceClient()
    .from("sku_price_ranges")
    .insert({ ...merged, updated_at: new Date().toISOString() });
  if (writeError) {
    if (writeError.code === "23505") return { data: null, error: `${sku} is already on the price list` };
    return { data: null, error: writeError.message };
  }
  return { data: { sku }, error: null };
}
