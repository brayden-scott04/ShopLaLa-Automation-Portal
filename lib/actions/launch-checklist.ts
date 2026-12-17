"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { getT } from "@/lib/i18n/server";
import { createTrackedTask } from "@/lib/actions/tasks";
import {
  BOX_CHECK_USERNAME,
  FACTORY_MAX,
  LAUNCH_STEPS,
  NOTE_MAX,
  PIC_MAX,
  SKU_MAX,
  STEP_BY_KEY,
  addDays,
  isIsoDate,
  isLaunchStepKey,
  todaySgt,
  type LaunchPhase,
  type LaunchProduct,
  type LaunchStepKey,
  type LaunchStepState,
} from "@/lib/launch-checklist";

// Supply Chain → Launch Checklist. Both tables have RLS on with no policies, so reads and writes
// use the service client after the same page check the layout.tsx guard does. Writes also need
// edit access (requireItemEdit).

type Result<T> = { data: T | null; error: string | null };

const SECTION = "supplyChain" as const;
const ITEM = "launch-checklist";

async function requireView() {
  const session = await getSession();
  if (!session) return { session: null, error: "Unauthorized" };
  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, SECTION, ITEM)) return { session: null, error: "Forbidden" };
  return { session, error: null };
}

async function requirePageEdit() {
  const res = await requireView();
  if (!res.session) return res;
  const denied = await requireItemEdit(SECTION, ITEM);
  if (denied) return { session: null, error: denied };
  return res;
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const now = () => new Date().toISOString();

const PRODUCT_COLS =
  "id, sku, factory, started_on, new_supplier, pic_sc, pic_mo, pic_visual, completed_at, created_by";

type ProductRow = {
  id: string;
  sku: string;
  factory: string;
  started_on: string;
  new_supplier: boolean;
  pic_sc: string | null;
  pic_mo: string | null;
  pic_visual: string | null;
  completed_at: string | null;
  created_by: string | null;
};

type StepRow = {
  product_id: string;
  step_key: string;
  done_on: string | null;
  note: string;
  not_applicable: boolean;
  updated_at: string;
  updated_by: string | null;
};

/** Factory short name (lower-cased) → its "Our PIC" values from Partners. */
async function factoryPics(): Promise<Map<string, { sc: string; mo: string }>> {
  const db = createServiceClient();
  const [{ data: partners }, { data: fields }] = await Promise.all([
    db.from("supply_partners").select("id, short_name").eq("kind", "factory"),
    db.from("supply_partner_fields").select("partner_id, field_key, value").in("field_key", ["pic_sc", "pic_mo"]),
  ]);
  const byId = new Map<string, { sc: string; mo: string }>();
  for (const f of fields ?? []) {
    const entry = byId.get(f.partner_id) ?? { sc: "", mo: "" };
    if (f.field_key === "pic_sc") entry.sc = f.value ?? "";
    else entry.mo = f.value ?? "";
    byId.set(f.partner_id, entry);
  }
  const map = new Map<string, { sc: string; mo: string }>();
  for (const p of partners ?? []) map.set(String(p.short_name).toLowerCase(), byId.get(p.id) ?? { sc: "", mo: "" });
  return map;
}

/** Latest US ASIN per SKU from the last two weeks of FBA fee snapshots. */
async function asinsFor(skus: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (!skus.length) return map;
  const { data } = await createServiceClient()
    .from("fba_fee_snapshots")
    .select("sku, asin, snapshot_date")
    .eq("country_code", "US")
    .in("sku", skus)
    .gte("snapshot_date", addDays(todaySgt(), -14))
    .order("snapshot_date", { ascending: false });
  for (const r of data ?? []) if (r.asin && !map.has(r.sku)) map.set(r.sku, r.asin);
  return map;
}

export async function listLaunchProducts(): Promise<Result<LaunchProduct[]>> {
  const { session, error } = await requireView();
  if (!session) return { data: null, error };
  const db = createServiceClient();
  const [{ data: rows, error: e1 }, { data: steps, error: e2 }] = await Promise.all([
    db.from("launch_products").select(PRODUCT_COLS).order("started_on", { ascending: false }).order("sku"),
    db.from("launch_steps").select("product_id, step_key, done_on, note, not_applicable, updated_at, updated_by"),
  ]);
  if (e1 || e2) return { data: null, error: (e1 ?? e2)!.message };

  const products = (rows ?? []) as ProductRow[];
  const [pics, asins] = await Promise.all([factoryPics(), asinsFor(products.map((p) => p.sku))]);

  const stepsByProduct = new Map<string, Partial<Record<LaunchStepKey, LaunchStepState>>>();
  for (const s of (steps ?? []) as StepRow[]) {
    if (!isLaunchStepKey(s.step_key)) continue;
    const map = stepsByProduct.get(s.product_id) ?? {};
    map[s.step_key] = {
      doneOn: s.done_on,
      note: s.note,
      na: s.not_applicable,
      updatedAt: s.updated_at,
      updatedBy: s.updated_by,
    };
    stepsByProduct.set(s.product_id, map);
  }

  return {
    data: products.map((p) => {
      const fromPartners = pics.get(p.factory.toLowerCase());
      return {
        id: p.id,
        sku: p.sku,
        factory: p.factory,
        startedOn: p.started_on,
        newSupplier: p.new_supplier,
        picScOverride: p.pic_sc,
        picMoOverride: p.pic_mo,
        picSc: p.pic_sc ?? fromPartners?.sc ?? "",
        picMo: p.pic_mo ?? fromPartners?.mo ?? "",
        picVisual: p.pic_visual ?? "",
        asin: asins.get(p.sku) ?? null,
        completedAt: p.completed_at,
        createdBy: p.created_by,
        steps: stepsByProduct.get(p.id) ?? {},
      };
    }),
    error: null,
  };
}

/** Factory names from Partners, for the factory picker, with their PICs so the form can show them. */
export async function listLaunchFactories(): Promise<Result<{ name: string; picSc: string; picMo: string }[]>> {
  const { session, error } = await requireView();
  if (!session) return { data: null, error };
  const { data, error: dbError } = await createServiceClient()
    .from("supply_partners")
    .select("short_name")
    .eq("kind", "factory")
    .order("sort_order");
  if (dbError) return { data: null, error: dbError.message };
  const pics = await factoryPics();
  return {
    data: (data ?? []).map((r) => {
      const pic = pics.get(String(r.short_name).toLowerCase());
      return { name: r.short_name, picSc: pic?.sc ?? "", picMo: pic?.mo ?? "" };
    }),
    error: null,
  };
}

export interface LaunchProductInput {
  sku: string;
  factory: string;
  startedOn: string;
  newSupplier: boolean;
  /** "" = take it from Partners. */
  picSc: string;
  picMo: string;
  picVisual: string;
}

async function validateProduct(input: LaunchProductInput) {
  const t = await getT();
  const sku = clip(input.sku, SKU_MAX + 1);
  if (!sku) return { error: t("launchChecklist.errors.skuRequired") };
  if (sku.length > SKU_MAX) return { error: t("launchChecklist.errors.tooLong", { max: SKU_MAX }) };
  if (!isIsoDate(input.startedOn)) return { error: t("errors.invalidDate") };
  const row = {
    sku,
    factory: clip(input.factory, FACTORY_MAX),
    started_on: input.startedOn,
    new_supplier: Boolean(input.newSupplier),
    pic_sc: clip(input.picSc, PIC_MAX) || null,
    pic_mo: clip(input.picMo, PIC_MAX) || null,
    pic_visual: clip(input.picVisual, PIC_MAX) || null,
  };
  return { row };
}

async function duplicateSku(error: { code?: string } | null) {
  return error?.code === "23505" ? (await getT())("launchChecklist.errors.duplicateSku") : null;
}

export async function createLaunchProduct(input: LaunchProductInput): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const v = await validateProduct(input);
  if (!v.row) return { data: null, error: v.error };
  const { data, error: dbError } = await createServiceClient()
    .from("launch_products")
    .insert({ ...v.row, created_by: session.username, updated_by: session.username })
    .select("id")
    .single();
  if (dbError || !data) return { data: null, error: (await duplicateSku(dbError)) ?? dbError?.message ?? "Failed" };
  return { data: { id: data.id }, error: null };
}

export async function updateLaunchProduct(id: string, input: LaunchProductInput): Promise<Result<true>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const v = await validateProduct(input);
  if (!v.row) return { data: null, error: v.error };
  const { error: dbError } = await createServiceClient()
    .from("launch_products")
    .update({ ...v.row, updated_at: now(), updated_by: session.username })
    .eq("id", id);
  if (dbError) return { data: null, error: (await duplicateSku(dbError)) ?? dbError.message };
  return { data: true, error: null };
}

export async function deleteLaunchProduct(id: string): Promise<{ error: string | null }> {
  const { session, error } = await requirePageEdit();
  if (!session) return { error };
  const { error: dbError } = await createServiceClient().from("launch_products").delete().eq("id", id);
  return { error: dbError?.message ?? null };
}

/** Moves a SKU to Completed (or back to In progress). */
export async function setLaunchCompleted(id: string, completed: boolean): Promise<{ error: string | null }> {
  const { session, error } = await requirePageEdit();
  if (!session) return { error };
  const { error: dbError } = await createServiceClient()
    .from("launch_products")
    .update({ completed_at: completed ? now() : null, updated_at: now(), updated_by: session.username })
    .eq("id", id);
  return { error: dbError?.message ?? null };
}

export interface LaunchStepInput {
  doneOn: string | null;
  note: string;
  na: boolean;
}

/**
 * Saves one step. A step with no date, no note and not N/A is deleted (back to "not started").
 * Ticking Create box design for the first time also creates a Task for Dobie's final check.
 */
export async function saveLaunchStep(
  productId: string,
  stepKey: string,
  input: LaunchStepInput
): Promise<Result<{ taskCreated: boolean }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const t = await getT();
  if (!isLaunchStepKey(stepKey)) return { data: null, error: "Not found" };
  const def = STEP_BY_KEY.get(stepKey)!;
  if (input.doneOn !== null && !isIsoDate(input.doneOn)) return { data: null, error: t("errors.invalidDate") };
  if (typeof input.note !== "string" || input.note.trim().length > NOTE_MAX) {
    return { data: null, error: t("launchChecklist.errors.tooLong", { max: NOTE_MAX }) };
  }
  const na = Boolean(input.na) && Boolean(def.optional);
  const doneOn = na ? null : input.doneOn;
  const note = input.note.trim();

  const db = createServiceClient();
  const { data: product } = await db.from("launch_products").select("id, sku").eq("id", productId).maybeSingle();
  if (!product) return { data: null, error: "Not found" };
  const { data: before } = await db
    .from("launch_steps")
    .select("done_on")
    .eq("product_id", productId)
    .eq("step_key", stepKey)
    .maybeSingle();

  if (!doneOn && !note && !na) {
    const { error: dbError } = await db.from("launch_steps").delete().eq("product_id", productId).eq("step_key", stepKey);
    if (dbError) return { data: null, error: dbError.message };
  } else {
    const { error: dbError } = await db.from("launch_steps").upsert({
      product_id: productId,
      step_key: stepKey,
      done_on: doneOn,
      note,
      not_applicable: na,
      updated_at: now(),
      updated_by: session.username,
    });
    if (dbError) return { data: null, error: dbError.message };
  }

  let taskCreated = false;
  if (stepKey === "boxDesign" && doneOn && !before?.done_on) {
    const { data: dobie } = await db.from("staff").select("username").eq("username", BOX_CHECK_USERNAME).maybeSingle();
    if (dobie) {
      const task = await createTrackedTask({
        title: t("launchChecklist.boxCheckTaskTitle", { sku: product.sku }),
        notes: t("launchChecklist.boxCheckTaskNotes", { sku: product.sku }),
        date: todaySgt(),
        dueDate: null,
        priority: 2,
        personal: false,
        assignees: [BOX_CHECK_USERNAME],
        editors: [BOX_CHECK_USERNAME],
      });
      taskCreated = Boolean(task.data);
    }
  }
  return { data: { taskCreated }, error: null };
}

/** Marks every optional step of a phase N/A at once (e.g. "No inner box"), or clears that. */
export async function setLaunchPhaseNa(productId: string, phase: LaunchPhase, na: boolean): Promise<{ error: string | null }> {
  const { session, error } = await requirePageEdit();
  if (!session) return { error };
  const keys = LAUNCH_STEPS.filter((s) => s.phase === phase && s.optional).map((s) => s.key);
  if (!keys.length) return { error: "Not found" };
  const db = createServiceClient();
  if (na) {
    const { error: dbError } = await db.from("launch_steps").upsert(
      keys.map((k) => ({
        product_id: productId,
        step_key: k,
        done_on: null,
        not_applicable: true,
        updated_at: now(),
        updated_by: session.username,
      }))
    );
    return { error: dbError?.message ?? null };
  }
  const { error: dbError } = await db
    .from("launch_steps")
    .update({ not_applicable: false, updated_at: now(), updated_by: session.username })
    .eq("product_id", productId)
    .in("step_key", keys);
  return { error: dbError?.message ?? null };
}

export type LaunchBulkAction = "done" | "na" | "clear";

export interface LaunchBulkInput {
  productIds: string[];
  stepKeys: string[];
  action: LaunchBulkAction;
  /** The completion date for "done". */
  date: string | null;
  /** false = leave steps that are already done (or N/A) as they are. */
  overwrite: boolean;
}

export interface LaunchBulkResult {
  /** Step rows written or cleared. */
  changed: number;
  /** Steps left alone: already finished (without overwrite), or N/A asked of a required step. */
  skipped: number;
  /** Box check tasks created for Dobie. */
  tasksCreated: number;
}

/** Most SKUs one bulk update may touch. */
const BULK_MAX_PRODUCTS = 500;

/**
 * Applies one action to several steps of several SKUs at once (the list's bulk update).
 * Notes are kept as they are. Like saveLaunchStep, a cleared step with no note is deleted, and
 * Create box design being newly ticked creates a Task for Dobie's final check, one per SKU.
 */
export async function bulkSaveLaunchSteps(input: LaunchBulkInput): Promise<Result<LaunchBulkResult>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const t = await getT();

  const productIds = [...new Set(Array.isArray(input.productIds) ? input.productIds.filter((v) => typeof v === "string") : [])];
  const stepKeys = [...new Set(Array.isArray(input.stepKeys) ? input.stepKeys.filter(isLaunchStepKey) : [])];
  if (!productIds.length) return { data: null, error: t("launchChecklist.bulk.noSkus") };
  if (!stepKeys.length) return { data: null, error: t("launchChecklist.bulk.noSteps") };
  if (productIds.length > BULK_MAX_PRODUCTS) return { data: null, error: "Forbidden" };
  if (!["done", "na", "clear"].includes(input.action)) return { data: null, error: "Not found" };
  const action = input.action;
  if (action === "done" && !isIsoDate(input.date)) return { data: null, error: t("errors.invalidDate") };
  const overwrite = Boolean(input.overwrite);

  const db = createServiceClient();
  const [{ data: products, error: e1 }, { data: existing, error: e2 }] = await Promise.all([
    db.from("launch_products").select("id, sku").in("id", productIds),
    db
      .from("launch_steps")
      .select("product_id, step_key, done_on, note, not_applicable")
      .in("product_id", productIds)
      .in("step_key", stepKeys),
  ]);
  if (e1 || e2) return { data: null, error: (e1 ?? e2)!.message };
  if (!products?.length) return { data: null, error: "Not found" };

  const before = new Map<string, Pick<StepRow, "done_on" | "note" | "not_applicable">>();
  for (const r of existing ?? []) before.set(`${r.product_id}|${r.step_key}`, r);

  const stamp = { updated_at: now(), updated_by: session.username };
  const upserts: Record<string, unknown>[] = [];
  const deletes = new Map<string, LaunchStepKey[]>(); // product id → step keys to delete
  const newlyBoxed: { id: string; sku: string }[] = [];
  let skipped = 0;

  for (const p of products) {
    for (const key of stepKeys) {
      const prev = before.get(`${p.id}|${key}`);
      const note = prev?.note ?? "";
      const finished = Boolean(prev?.done_on || prev?.not_applicable);

      if (action === "clear") {
        if (!prev || (!prev.done_on && !prev.not_applicable)) {
          skipped++;
          continue;
        }
        if (note) upserts.push({ product_id: p.id, step_key: key, done_on: null, note, not_applicable: false, ...stamp });
        else deletes.set(p.id, [...(deletes.get(p.id) ?? []), key]);
        continue;
      }

      if (action === "na" && !STEP_BY_KEY.get(key)!.optional) {
        skipped++;
        continue;
      }
      if (finished && !overwrite) {
        skipped++;
        continue;
      }
      if (action === "done") {
        upserts.push({ product_id: p.id, step_key: key, done_on: input.date, note, not_applicable: false, ...stamp });
        if (key === "boxDesign" && !prev?.done_on) newlyBoxed.push(p);
      } else {
        upserts.push({ product_id: p.id, step_key: key, done_on: null, note, not_applicable: true, ...stamp });
      }
    }
  }

  if (upserts.length) {
    const { error: dbError } = await db.from("launch_steps").upsert(upserts);
    if (dbError) return { data: null, error: dbError.message };
  }
  for (const [productId, keys] of deletes) {
    const { error: dbError } = await db.from("launch_steps").delete().eq("product_id", productId).in("step_key", keys);
    if (dbError) return { data: null, error: dbError.message };
  }
  const changed = upserts.length + [...deletes.values()].reduce((n, keys) => n + keys.length, 0);

  let tasksCreated = 0;
  if (newlyBoxed.length) {
    const { data: dobie } = await db.from("staff").select("username").eq("username", BOX_CHECK_USERNAME).maybeSingle();
    if (dobie) {
      for (const p of newlyBoxed) {
        const task = await createTrackedTask({
          title: t("launchChecklist.boxCheckTaskTitle", { sku: p.sku }),
          notes: t("launchChecklist.boxCheckTaskNotes", { sku: p.sku }),
          date: todaySgt(),
          dueDate: null,
          priority: 2,
          personal: false,
          assignees: [BOX_CHECK_USERNAME],
          editors: [BOX_CHECK_USERNAME],
        });
        if (task.data) tasksCreated++;
      }
    }
  }

  return { data: { changed, skipped, tasksCreated }, error: null };
}
