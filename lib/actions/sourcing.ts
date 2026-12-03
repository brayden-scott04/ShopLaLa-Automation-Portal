"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import {
  NAME_MAX,
  QUOTE_FIELD_COLUMNS,
  QUOTE_STATUSES,
  SUPPLIER_FIELD_COLUMNS,
  TEXT_MAX,
  completionIssues,
  sanitizeRefs,
  sanitizeSizes,
  type QuoteField,
  type QuoteSize,
  type QuoteStatus,
  type SourcingFileRef,
  type SourcingProduct,
  type SourcingProductSummary,
  type SourcingQuote,
  type SourcingRef,
  type SourcingStage,
  type SourcingSupplier,
  type SupplierField,
} from "@/lib/sourcing-constants";

// Supply Chain → Sourcing. Every table has RLS on with no policies, so reads and writes both use
// the service client, after the same page-access check the layout.tsx guard does on navigation.

type Result<T> = { data: T | null; error: string | null };

const SECTION = "supplyChain" as const;
const ITEM = "sourcing";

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

const STAGES: SourcingStage[] = ["pending", "found", "history"];
const clip = (v: unknown, max = TEXT_MAX) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const now = () => new Date().toISOString();

// ── Row mapping ──────────────────────────────────────────────────────────────

const PRODUCT_COLS =
  "id, name, refs, sku, description, priority, stage, created_at, created_by, reference_image_id, workbook_id";

type ProductRow = {
  id: string;
  name: string;
  refs: unknown;
  sku: string;
  description: string;
  priority: number;
  stage: SourcingStage;
  created_at: string;
  created_by: string | null;
  reference_image_id: string | null;
  workbook_id: string | null;
};

function toSummary(
  row: ProductRow,
  files: Map<string, string>,
  supplierCount: number
): SourcingProductSummary {
  const fileRef = (id: string | null): SourcingFileRef | null =>
    id ? { id, fileName: files.get(id) ?? "file" } : null;
  return {
    id: row.id,
    name: row.name,
    refs: sanitizeRefs(row.refs),
    sku: row.sku,
    description: row.description,
    priority: row.priority,
    stage: row.stage,
    referenceImage: fileRef(row.reference_image_id),
    workbook: fileRef(row.workbook_id),
    supplierCount,
    createdAt: row.created_at,
    createdBy: row.created_by,
  };
}

async function fileNames(ids: (string | null)[]): Promise<Map<string, string>> {
  const wanted = ids.filter((x): x is string => Boolean(x));
  const map = new Map<string, string>();
  if (!wanted.length) return map;
  const { data } = await createServiceClient().from("sourcing_files").select("id, file_name").in("id", wanted);
  for (const f of data ?? []) map.set(f.id, f.file_name);
  return map;
}

// ── Reads ────────────────────────────────────────────────────────────────────

export async function listSourcingProducts(): Promise<Result<SourcingProductSummary[]>> {
  const { error } = await requireView();
  if (error) return { data: null, error };

  const service = createServiceClient();
  const [productsRes, suppliersRes] = await Promise.all([
    service.from("sourcing_products").select(PRODUCT_COLS).order("created_at"),
    service.from("sourcing_suppliers").select("product_id"),
  ]);
  if (productsRes.error) return { data: null, error: productsRes.error.message };
  if (suppliersRes.error) return { data: null, error: suppliersRes.error.message };

  const counts = new Map<string, number>();
  for (const s of suppliersRes.data ?? []) counts.set(s.product_id, (counts.get(s.product_id) ?? 0) + 1);
  const rows = (productsRes.data ?? []) as ProductRow[];
  const files = await fileNames(rows.flatMap((r) => [r.reference_image_id, r.workbook_id]));
  return { data: rows.map((r) => toSummary(r, files, counts.get(r.id) ?? 0)), error: null };
}

export async function getSourcingProduct(id: string): Promise<Result<SourcingProduct>> {
  const { error } = await requireView();
  if (error) return { data: null, error };
  return loadProduct(id);
}

async function loadProduct(id: string): Promise<Result<SourcingProduct>> {
  const service = createServiceClient();
  const { data: row, error } = await service.from("sourcing_products").select(PRODUCT_COLS).eq("id", id).maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!row) return { data: null, error: "Not found" };

  const { data: supplierRows, error: supErr } = await service
    .from("sourcing_suppliers")
    .select("*")
    .eq("product_id", id)
    .order("position")
    .order("created_at");
  if (supErr) return { data: null, error: supErr.message };

  const supplierIds = (supplierRows ?? []).map((s) => s.id);
  const { data: quoteRows, error: quoteErr } = supplierIds.length
    ? await service
        .from("sourcing_quotes")
        .select("*")
        .in("supplier_id", supplierIds)
        .order("position")
        .order("created_at")
    : { data: [], error: null };
  if (quoteErr) return { data: null, error: quoteErr.message };

  const quotesBySupplier = new Map<string, SourcingQuote[]>();
  for (const q of quoteRows ?? []) {
    const list = quotesBySupplier.get(q.supplier_id) ?? [];
    list.push({
      id: q.id,
      imageId: q.image_id,
      style: q.style,
      color: q.color,
      material: q.material,
      accessories: q.accessories,
      moq: q.moq,
      packaging: q.packaging,
      remarks: q.remarks,
      productLink: q.product_link,
      status: q.status,
      sizes: sanitizeSizes(q.sizes),
    });
    quotesBySupplier.set(q.supplier_id, list);
  }

  const suppliers: SourcingSupplier[] = (supplierRows ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    finder: s.finder,
    finderLocked: s.finder_locked,
    driveUrl: s.drive_url,
    company: s.company,
    contact: s.contact,
    phone: s.phone,
    address: s.address,
    companyType: s.company_type,
    amazonExperience: s.amazon_experience,
    shopUrl: s.shop_url,
    sampleFee: s.sample_fee,
    sampleTime: s.sample_time,
    leadTime: s.lead_time,
    labeling: s.labeling,
    customization: s.customization,
    quotes: quotesBySupplier.get(s.id) ?? [],
  }));

  const p = row as ProductRow;
  const files = await fileNames([p.reference_image_id, p.workbook_id]);
  return { data: { ...toSummary(p, files, suppliers.length), suppliers }, error: null };
}

// ── Product requests ─────────────────────────────────────────────────────────

export interface SourcingProductInput {
  id?: string;
  name: string;
  refs: SourcingRef[];
  sku: string;
  description: string;
  priority: number;
  /** Move to another stage on save (edit dialog's "Move to"). */
  moveTo?: SourcingStage | null;
  /** Set when a reference image is uploaded right after this save. */
  hasPendingImage?: boolean;
}

/** Creates or updates a request. Returns its id. */
export async function saveSourcingProduct(input: SourcingProductInput): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };

  const name = clip(input.name, NAME_MAX);
  const description = clip(input.description);
  const refs = sanitizeRefs(input.refs);
  const sku = clip(input.sku, 500) || "/";
  const priority = Math.round(Number(input.priority));
  if (!name) return { data: null, error: "Enter a product name" };
  if (!description) return { data: null, error: "Enter the requirements" };
  if (!(priority >= 1 && priority <= 5)) return { data: null, error: "Priority must be 1 to 5" };
  if (input.moveTo && !STAGES.includes(input.moveTo)) return { data: null, error: "Invalid stage" };

  const service = createServiceClient();
  const fields = { name, description, refs, sku, priority, updated_at: now(), updated_by: session.username };

  if (!input.id) {
    if (!refs.length && !input.hasPendingImage) {
      return { data: null, error: "Add a reference link or a reference image" };
    }
    const { data, error: dbError } = await service
      .from("sourcing_products")
      .insert({ ...fields, stage: "pending", created_by: session.username })
      .select("id")
      .single();
    if (dbError) return { data: null, error: dbError.message };
    return { data: { id: data.id }, error: null };
  }

  const { data: existing } = await service
    .from("sourcing_products")
    .select("reference_image_id")
    .eq("id", input.id)
    .maybeSingle();
  if (!existing) return { data: null, error: "Not found" };
  if (!refs.length && !existing.reference_image_id && !input.hasPendingImage) {
    return { data: null, error: "Add a reference link or a reference image" };
  }

  const update: Record<string, unknown> = { ...fields };
  if (input.moveTo) {
    update.stage = input.moveTo;
    if (input.moveTo === "found") update.completed_at = now();
  }
  const { error: dbError } = await service.from("sourcing_products").update(update).eq("id", input.id);
  if (dbError) return { data: null, error: dbError.message };
  return { data: { id: input.id }, error: null };
}

export async function setSourcingPriority(id: string, priority: number): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const value = Math.round(Number(priority));
  if (!(value >= 1 && value <= 5)) return { data: null, error: "Priority must be 1 to 5" };
  const { error: dbError } = await createServiceClient()
    .from("sourcing_products")
    .update({ priority: value, updated_at: now(), updated_by: session.username })
    .eq("id", id);
  return { data: null, error: dbError?.message ?? null };
}

/** Hard delete. Suppliers, quotes and files cascade. */
export async function deleteSourcingProduct(id: string): Promise<Result<null>> {
  const { error } = await requirePageEdit();
  if (error) return { data: null, error };
  const { error: dbError } = await createServiceClient().from("sourcing_products").delete().eq("id", id);
  return { data: null, error: dbError?.message ?? null };
}

/** pending → found. Re-runs the completion check on the server; returns the gaps if any. */
export async function completeSourcing(id: string): Promise<Result<{ issues: string[] }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const loaded = await loadProduct(id);
  if (!loaded.data) return { data: null, error: loaded.error };
  if (loaded.data.stage !== "pending") return { data: null, error: "This request is not in To source" };

  const issues = completionIssues(loaded.data);
  if (issues.length) return { data: { issues }, error: null };

  const { error: dbError } = await createServiceClient()
    .from("sourcing_products")
    .update({ stage: "found", completed_at: now(), updated_at: now(), updated_by: session.username })
    .eq("id", id);
  if (dbError) return { data: null, error: dbError.message };
  return { data: { issues: [] }, error: null };
}

/** found → history. */
export async function archiveSourcing(id: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const { error: dbError } = await createServiceClient()
    .from("sourcing_products")
    .update({ stage: "history", updated_at: now(), updated_by: session.username })
    .eq("id", id)
    .eq("stage", "found");
  return { data: null, error: dbError?.message ?? null };
}

// ── Suppliers ────────────────────────────────────────────────────────────────

async function touchProduct(productId: string, username: string) {
  await createServiceClient()
    .from("sourcing_products")
    .update({ updated_at: now(), updated_by: username })
    .eq("id", productId);
}

async function productStage(productId: string): Promise<SourcingStage | null> {
  const { data } = await createServiceClient()
    .from("sourcing_products")
    .select("stage")
    .eq("id", productId)
    .maybeSingle();
  return (data?.stage as SourcingStage) ?? null;
}

/** The product a supplier belongs to, refusing archived (read-only) requests. */
async function supplierProduct(supplierId: string): Promise<{ productId: string | null; error: string | null }> {
  const { data } = await createServiceClient()
    .from("sourcing_suppliers")
    .select("product_id")
    .eq("id", supplierId)
    .maybeSingle();
  if (!data) return { productId: null, error: "Not found" };
  if ((await productStage(data.product_id)) === "history") {
    return { productId: null, error: "Archived requests are read-only. Move it back from Edit first." };
  }
  return { productId: data.product_id, error: null };
}

export async function addSupplier(productId: string): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const stage = await productStage(productId);
  if (!stage) return { data: null, error: "Not found" };
  if (stage === "history") return { data: null, error: "Archived requests are read-only" };

  const service = createServiceClient();
  const { count } = await service
    .from("sourcing_suppliers")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);
  const { data: last } = await service
    .from("sourcing_suppliers")
    .select("position")
    .eq("product_id", productId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error: dbError } = await service
    .from("sourcing_suppliers")
    .insert({
      product_id: productId,
      position: (last?.position ?? -1) + 1,
      name: `New supplier ${(count ?? 0) + 1}`,
      created_by: session.username,
      updated_by: session.username,
    })
    .select("id")
    .single();
  if (dbError) return { data: null, error: dbError.message };
  await touchProduct(productId, session.username);
  return { data: { id: data.id }, error: null };
}

/** Renames the tab. Like the prototype, the company name follows the new name. */
export async function renameSupplier(id: string, name: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const value = clip(name, NAME_MAX);
  if (!value) return { data: null, error: "Enter a supplier name" };
  const { productId, error: pErr } = await supplierProduct(id);
  if (!productId) return { data: null, error: pErr };

  const { error: dbError } = await createServiceClient()
    .from("sourcing_suppliers")
    .update({ name: value, company: value, updated_at: now(), updated_by: session.username })
    .eq("id", id);
  return { data: null, error: dbError?.message ?? null };
}

export async function updateSupplierField(id: string, field: SupplierField, value: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const column = SUPPLIER_FIELD_COLUMNS[field];
  if (!column) return { data: null, error: "Unknown field" };
  const { productId, error: pErr } = await supplierProduct(id);
  if (!productId) return { data: null, error: pErr };

  const service = createServiceClient();
  const text = clip(value);
  if (field === "finder") {
    const { data } = await service.from("sourcing_suppliers").select("finder_locked").eq("id", id).maybeSingle();
    if (data?.finder_locked) return { data: null, error: "The finder is fixed once the supplier has been saved" };
  }
  const update: Record<string, unknown> = { [column]: text, updated_at: now(), updated_by: session.username };
  // The tab label follows the company name, as in the prototype.
  if (field === "company" && text) update.name = text.slice(0, NAME_MAX);
  const { error: dbError } = await service.from("sourcing_suppliers").update(update).eq("id", id);
  return { data: null, error: dbError?.message ?? null };
}

/** "Save supplier": fixes the finder (if filled in) so it can't be changed later. */
export async function saveSupplier(id: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const { productId, error: pErr } = await supplierProduct(id);
  if (!productId) return { data: null, error: pErr };
  const service = createServiceClient();
  const { error: dbError } = await service
    .from("sourcing_suppliers")
    .update({ finder_locked: true, updated_at: now(), updated_by: session.username })
    .eq("id", id)
    .neq("finder", "");
  if (dbError) return { data: null, error: dbError.message };
  await touchProduct(productId, session.username);
  return { data: null, error: null };
}

export async function deleteSupplier(id: string): Promise<Result<null>> {
  const { error } = await requirePageEdit();
  if (error) return { data: null, error };
  const { productId, error: pErr } = await supplierProduct(id);
  if (!productId) return { data: null, error: pErr };

  const service = createServiceClient();
  const { data: quotes } = await service.from("sourcing_quotes").select("image_id").eq("supplier_id", id);
  const imageIds = (quotes ?? []).map((q) => q.image_id).filter(Boolean);
  const { error: dbError } = await service.from("sourcing_suppliers").delete().eq("id", id);
  if (dbError) return { data: null, error: dbError.message };
  if (imageIds.length) await service.from("sourcing_files").delete().in("id", imageIds);
  return { data: null, error: null };
}

// ── Quotes ───────────────────────────────────────────────────────────────────

async function quoteProduct(quoteId: string): Promise<{ productId: string | null; error: string | null }> {
  const { data } = await createServiceClient()
    .from("sourcing_quotes")
    .select("supplier_id")
    .eq("id", quoteId)
    .maybeSingle();
  if (!data) return { productId: null, error: "Not found" };
  return supplierProduct(data.supplier_id);
}

export async function addQuote(supplierId: string): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const { productId, error: pErr } = await supplierProduct(supplierId);
  if (!productId) return { data: null, error: pErr };

  const service = createServiceClient();
  const { data: last } = await service
    .from("sourcing_quotes")
    .select("position")
    .eq("supplier_id", supplierId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error: dbError } = await service
    .from("sourcing_quotes")
    .insert({ supplier_id: supplierId, position: (last?.position ?? -1) + 1, updated_by: session.username })
    .select("id")
    .single();
  if (dbError) return { data: null, error: dbError.message };
  return { data: { id: data.id }, error: null };
}

export async function updateQuoteField(id: string, field: QuoteField, value: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const column = QUOTE_FIELD_COLUMNS[field];
  if (!column) return { data: null, error: "Unknown field" };
  if (field === "status" && !QUOTE_STATUSES.includes(value as QuoteStatus)) {
    return { data: null, error: "Invalid status" };
  }
  const { productId, error: pErr } = await quoteProduct(id);
  if (!productId) return { data: null, error: pErr };

  const { error: dbError } = await createServiceClient()
    .from("sourcing_quotes")
    .update({ [column]: clip(value), updated_at: now(), updated_by: session.username })
    .eq("id", id);
  return { data: null, error: dbError?.message ?? null };
}

/** Replaces a quote's whole size list (the size dialog saves it in one go). */
export async function saveQuoteSizes(id: string, sizes: QuoteSize[]): Promise<Result<QuoteSize[]>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const { productId, error: pErr } = await quoteProduct(id);
  if (!productId) return { data: null, error: pErr };

  const clean = sanitizeSizes(sizes);
  const { error: dbError } = await createServiceClient()
    .from("sourcing_quotes")
    .update({ sizes: clean, updated_at: now(), updated_by: session.username })
    .eq("id", id);
  if (dbError) return { data: null, error: dbError.message };
  return { data: clean, error: null };
}

export async function deleteQuotes(ids: string[]): Promise<Result<null>> {
  const { error } = await requirePageEdit();
  if (error) return { data: null, error };
  if (!Array.isArray(ids) || !ids.length) return { data: null, error: null };
  for (const id of ids) {
    const { productId, error: pErr } = await quoteProduct(id);
    if (!productId) return { data: null, error: pErr };
  }

  const service = createServiceClient();
  const { data: quotes } = await service.from("sourcing_quotes").select("image_id").in("id", ids);
  const imageIds = (quotes ?? []).map((q) => q.image_id).filter(Boolean);
  const { error: dbError } = await service.from("sourcing_quotes").delete().in("id", ids);
  if (dbError) return { data: null, error: dbError.message };
  if (imageIds.length) await service.from("sourcing_files").delete().in("id", imageIds);
  return { data: null, error: null };
}
