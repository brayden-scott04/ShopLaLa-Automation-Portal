"use server";

import { requireLibraryApply } from "@/lib/library/guard";

import * as XLSX from "xlsx";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { createServiceClient } from "@/lib/supabase/service";
import { MARKETPLACES, type MarketplaceCode } from "@/lib/amazon/marketplaces";
import { dataSheetNames } from "@/lib/xlsx/export-marker";
import { createBulkPricePlans, updatePricePlan, type PriceType } from "@/lib/actions/price-change-plans";

// The Price Change Plans export round trip: the page's Export (lib/xlsx/exports.ts) lists every
// active plan; uploading the edited file changes targets and steps, and a new row starts a plan.
// Plans left out of the file stay as they are: this import never cancels anything.

type Result<T> = { data: T | null; error: string | null };

async function requirePageEdit() {
  const session = await getSession();
  if (!session) return "Unauthorized";
  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, "marketOps", "price-change-plans")) return "Forbidden";
  return requireItemEdit("marketOps", "price-change-plans");
}

export interface PlanSyncRow {
  line: number;
  sku: string;
  marketplace: MarketplaceCode;
  priceType: PriceType;
  targetPrice: number;
  step: number;
}

export interface PlanSyncPreview {
  /** Active plans whose target or step change: `id`, plus the values before. */
  updates: (PlanSyncRow & { id: string; fromTarget: number; fromStep: number })[];
  /** Rows with no active plan: a plan is started for each, from Amazon's current price. */
  creates: PlanSyncRow[];
  unchanged: number;
  /** Active plans not in the file. Left as they are. */
  notInFile: number;
  errors: { line: number; sku: string | null; message: string }[];
}

const norm = (v: unknown) =>
  String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const HEADERS: Record<string, keyof Omit<PlanSyncRow, "line">> = {
  sku: "sku",
  sellersku: "sku",
  marketplace: "marketplace",
  market: "marketplace",
  pricetype: "priceType",
  targetprice: "targetPrice",
  target: "targetPrice",
  step: "step",
  increment: "step",
};

function priceTypeOf(raw: unknown): PriceType | null {
  const v = norm(raw);
  if (v === "yourprice") return "your_price";
  if (v === "saleprice") return "sale_price";
  return null;
}

function amountOf(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) && raw > 0 ? Math.round(raw * 100) / 100 : null;
  const n = Number(String(raw ?? "").replace(/[^0-9.]/g, ""));
  return String(raw ?? "").trim() && Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

function parsePlanSheet(matrix: unknown[][]) {
  const errors: PlanSyncPreview["errors"] = [];
  const rows: PlanSyncRow[] = [];
  let header = -1;
  const cols = new Map<keyof Omit<PlanSyncRow, "line">, number>();
  for (let i = 0; i < Math.min(matrix.length, 10); i++) {
    cols.clear();
    (matrix[i] ?? []).forEach((cell, j) => {
      // "Target Price ($)" → "targetprice"; first column wins if a header repeats.
      const key = HEADERS[norm(cell)];
      if (key && !cols.has(key)) cols.set(key, j);
    });
    if (cols.size === 5) {
      header = i;
      break;
    }
  }
  if (header < 0) return { rows, errors, headerFound: false };

  const seen = new Map<string, number>();
  for (let i = header + 1; i < matrix.length; i++) {
    const r = matrix[i] ?? [];
    const line = i + 1;
    const raw = (k: keyof Omit<PlanSyncRow, "line">) => r[cols.get(k)!];
    const sku = String(raw("sku") ?? "").trim();
    if (!sku && !["marketplace", "targetPrice", "step"].some((k) => String(raw(k as "sku") ?? "").trim())) continue;
    const problems: string[] = [];
    if (!sku) problems.push("SKU is empty");
    const code = String(raw("marketplace") ?? "").trim().toUpperCase();
    const marketplace = (code === "UK" ? "GB" : code) as MarketplaceCode;
    if (!(marketplace in MARKETPLACES)) problems.push(`Marketplace "${code}" isn't one of ${Object.keys(MARKETPLACES).join(", ")}`);
    const priceType = priceTypeOf(raw("priceType"));
    if (!priceType) problems.push('Price Type must be "Your Price" or "Sale Price"');
    const targetPrice = amountOf(raw("targetPrice"));
    if (targetPrice === null) problems.push("Target Price must be a number above 0");
    const step = amountOf(raw("step"));
    if (step === null) problems.push("Step must be a number above 0");
    if (problems.length) {
      errors.push({ line, sku: sku || null, message: problems.join("; ") });
      continue;
    }
    const key = `${sku}|${marketplace}|${priceType}`;
    if (seen.has(key)) {
      errors.push({ line, sku, message: `Same SKU, marketplace and price type as row ${seen.get(key)}` });
      continue;
    }
    seen.set(key, line);
    rows.push({ line, sku, marketplace, priceType: priceType!, targetPrice: targetPrice!, step: step! });
  }
  return { rows, errors, headerFound: true };
}

async function planSync(formData: FormData): Promise<Result<PlanSyncPreview>> {
  const file = formData.get("file");
  if (!(file instanceof File)) return { data: null, error: "No file provided" };
  if (file.size > 5_000_000) return { data: null, error: "File too large (max 5MB)" };
  let matrix: unknown[][];
  try {
    const wb = XLSX.read(Buffer.from(await file.arrayBuffer()), { type: "buffer" });
    matrix = XLSX.utils.sheet_to_json(wb.Sheets[dataSheetNames(wb)[0]], { header: 1, raw: true, defval: null }) as unknown[][];
  } catch {
    return { data: null, error: "Couldn't read this file — make sure it's a valid Excel spreadsheet" };
  }

  const parsed = parsePlanSheet(matrix);
  if (!parsed.headerFound) {
    return {
      data: null,
      error: "Couldn't find the SKU, Marketplace, Price Type, Target Price and Step columns. Use the file from Export.",
    };
  }

  const { data: active, error } = await createServiceClient()
    .from("price_change_plans")
    .select("id, sku, marketplace, price_type, current_price, target_price, increment")
    .eq("status", "active");
  if (error) return { data: null, error: error.message };
  const byKey = new Map((active ?? []).map((p) => [`${p.sku}|${p.marketplace}|${p.price_type}`, p]));

  const preview: PlanSyncPreview = { updates: [], creates: [], unchanged: 0, notInFile: 0, errors: [...parsed.errors] };
  const inFile = new Set<string>();
  for (const row of parsed.rows) {
    const key = `${row.sku}|${row.marketplace}|${row.priceType}`;
    inFile.add(key);
    const plan = byKey.get(key);
    if (!plan) {
      preview.creates.push(row);
      continue;
    }
    const fromTarget = Number(plan.target_price);
    const fromStep = Number(plan.increment);
    if (fromTarget === row.targetPrice && fromStep === row.step) {
      preview.unchanged++;
    } else if (row.targetPrice === Number(plan.current_price)) {
      preview.errors.push({ line: row.line, sku: row.sku, message: "Target price must differ from the current price" });
    } else {
      preview.updates.push({ ...row, id: plan.id, fromTarget, fromStep });
    }
  }
  preview.notInFile = [...byKey.keys()].filter((k) => !inFile.has(k)).length;
  preview.errors.sort((a, b) => a.line - b.line);
  return { data: preview, error: null };
}

/** Reads an edited Price Change Plans export and reports what importing it would do. Writes nothing. */
export async function previewPlanSync(formData: FormData): Promise<Result<PlanSyncPreview>> {
  const denied = await requirePageEdit();
  if (denied) return { data: null, error: denied };
  return planSync(formData);
}

/**
 * Applies the same file the preview read, re-parsed so the server's reading counts: updates the
 * changed plans, then starts plans for the new rows (start price from Amazon, so some can be
 * skipped, e.g. a SKU with no current price). Never cancels a plan.
 */
export async function applyPlanSync(
  formData: FormData
): Promise<Result<{ updated: number; created: number; skipped: { sku: string; error: string }[] }>> {
  const viaLibrary = await requireLibraryApply();
  if (viaLibrary) return { data: null, error: viaLibrary };
  const denied = await requirePageEdit();
  if (denied) return { data: null, error: denied };
  const planned = await planSync(formData);
  if (!planned.data) return { data: null, error: planned.error };
  const { updates, creates } = planned.data;

  const skipped: { sku: string; error: string }[] = [];
  let updated = 0;
  for (const u of updates) {
    const { error } = await updatePricePlan(u.id, { targetPrice: u.targetPrice, increment: u.step });
    if (error) skipped.push({ sku: u.sku, error });
    else updated++;
  }

  let created = 0;
  const groups = new Map<string, PlanSyncRow[]>();
  for (const c of creates) {
    const key = `${c.marketplace}|${c.priceType}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  for (const rows of groups.values()) {
    const { data, error } = await createBulkPricePlans({
      skus: rows.map((r) => ({ sku: r.sku, targetPrice: r.targetPrice, increment: r.step })),
      marketplace: rows[0].marketplace,
      priceType: rows[0].priceType,
    });
    if (error || !data) {
      skipped.push(...rows.map((r) => ({ sku: r.sku, error: error ?? "Couldn't create the plan" })));
      continue;
    }
    created += data.created.length;
    skipped.push(...data.skipped);
  }

  return { data: { updated, created, skipped }, error: null };
}
