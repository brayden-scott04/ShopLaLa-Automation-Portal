"use server";

import { requireLibraryApply } from "@/lib/library/guard";

import * as XLSX from "xlsx";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { getT } from "@/lib/i18n/server";
import {
  MAX_IMPORT_QUOTES,
  MAX_IMPORT_SUPPLIERS,
  NAME_MAX,
  QUOTE_FIELDS,
  QUOTE_FIELD_COLUMNS,
  SUPPLIER_FIELD_COLUMNS,
  TEXT_MAX,
  isHttpUrl,
  sanitizeMerged,
  sanitizeQuoteFields,
  sanitizeRefs,
  sanitizeSupplierFields,
  statusFromText,
  type QuoteFields,
  type SourcingFileRef,
  type SourcingProduct,
  type SourcingProductSummary,
  type SourcingQuote,
  type SourcingRef,
  type SourcingStage,
  type SourcingSupplier,
  type SupplierField,
  type SupplierFields,
} from "@/lib/sourcing-constants";
import {
  SOURCING_TEMPLATE_SHEET,
  parseSourcingMatrix,
  requestKey,
  sameRequest,
  type SourcingImportPreview,
} from "@/lib/sourcing-import";
import { planDeletes } from "@/lib/import-sync";

// Supply Chain → Sourcing (the "新品寻源" prototype). Every table has RLS on with no policies, so
// reads and writes both use the service client, after the same page-access check the layout.tsx
// guard does on navigation. Writes also need edit access (requireItemEdit).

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

const clip = (v: unknown, max = TEXT_MAX) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const now = () => new Date().toISOString();

// ── Row mapping ──────────────────────────────────────────────────────────────

const PRODUCT_COLS =
  "id, name, refs, sku, description, priority, stage, created_at, created_by, reference_image_id, workbook_id, imported_at";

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
  imported_at: string | null;
};

function toSummary(
  row: ProductRow,
  files: Map<string, string>,
  supplierCount: number,
  thumbnailId: string | null
): SourcingProductSummary {
  const fileRef = (id: string | null): SourcingFileRef | null => (id ? { id, fileName: files.get(id) ?? "file" } : null);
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
    importedAt: row.imported_at,
    supplierCount,
    thumbnailId: row.reference_image_id ?? thumbnailId,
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

type QuoteRow = Record<string, unknown> & { id: string; supplier_id: string; image_id: string | null };

function toQuote(q: QuoteRow): SourcingQuote {
  const fields = Object.fromEntries(QUOTE_FIELDS.map((f) => [f, String(q[QUOTE_FIELD_COLUMNS[f]] ?? "")])) as QuoteFields;
  return {
    ...fields,
    id: q.id,
    imageId: q.image_id,
    imageUrl: String(q.image_url ?? ""),
    merged: sanitizeMerged(q.merged),
  };
}

function toSupplier(s: Record<string, unknown> & { id: string }, quotes: SourcingQuote[]): SourcingSupplier {
  const fields = Object.fromEntries(
    (Object.keys(SUPPLIER_FIELD_COLUMNS) as SupplierField[]).map((f) => [f, String(s[SUPPLIER_FIELD_COLUMNS[f]] ?? "")])
  ) as SupplierFields;
  return { ...fields, id: s.id, name: String(s.name ?? ""), overview: String(s.overview ?? ""), quotes };
}

/** Supplier/quote columns for an insert or update, from validated fields. */
function supplierColumns(fields: SupplierFields) {
  const row: Record<string, string> = {};
  for (const f of Object.keys(SUPPLIER_FIELD_COLUMNS) as SupplierField[]) row[SUPPLIER_FIELD_COLUMNS[f]] = fields[f];
  row.name = fields.company.slice(0, NAME_MAX);
  return row;
}

function quoteColumns(fields: QuoteFields) {
  const row: Record<string, string> = {};
  for (const f of QUOTE_FIELDS) row[QUOTE_FIELD_COLUMNS[f]] = fields[f];
  return row;
}

// ── Reads ────────────────────────────────────────────────────────────────────

export async function listSourcingProducts(): Promise<Result<SourcingProductSummary[]>> {
  const { error } = await requireView();
  if (error) return { data: null, error };

  const service = createServiceClient();
  const [productsRes, suppliersRes, photosRes] = await Promise.all([
    service.from("sourcing_products").select(PRODUCT_COLS).order("created_at"),
    service.from("sourcing_suppliers").select("id, product_id, position").order("position"),
    service.from("sourcing_quotes").select("supplier_id, image_id, position").not("image_id", "is", null).order("position"),
  ]);
  if (productsRes.error) return { data: null, error: productsRes.error.message };
  if (suppliersRes.error) return { data: null, error: suppliersRes.error.message };

  const counts = new Map<string, number>();
  const productOf = new Map<string, string>();
  for (const s of suppliersRes.data ?? []) {
    counts.set(s.product_id, (counts.get(s.product_id) ?? 0) + 1);
    productOf.set(s.id, s.product_id);
  }
  // First quote photo per product (suppliers are in position order, so the earliest wins).
  const supplierOrder = new Map((suppliersRes.data ?? []).map((s, i) => [s.id, i]));
  const thumbs = new Map<string, { id: string; rank: number }>();
  for (const q of photosRes.data ?? []) {
    const productId = productOf.get(q.supplier_id);
    if (!productId || !q.image_id) continue;
    const rank = (supplierOrder.get(q.supplier_id) ?? 0) * 100000 + q.position;
    const prev = thumbs.get(productId);
    if (!prev || rank < prev.rank) thumbs.set(productId, { id: q.image_id, rank });
  }

  const rows = (productsRes.data ?? []) as ProductRow[];
  const files = await fileNames(rows.flatMap((r) => [r.reference_image_id, r.workbook_id]));
  return {
    data: rows.map((r) => toSummary(r, files, counts.get(r.id) ?? 0, thumbs.get(r.id)?.id ?? null)),
    error: null,
  };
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
    ? await service.from("sourcing_quotes").select("*").in("supplier_id", supplierIds).order("position").order("created_at")
    : { data: [], error: null };
  if (quoteErr) return { data: null, error: quoteErr.message };

  const quotesBySupplier = new Map<string, SourcingQuote[]>();
  for (const q of (quoteRows ?? []) as QuoteRow[]) {
    quotesBySupplier.set(q.supplier_id, [...(quotesBySupplier.get(q.supplier_id) ?? []), toQuote(q)]);
  }
  const suppliers = (supplierRows ?? []).map((s) => toSupplier(s, quotesBySupplier.get(s.id) ?? []));

  const p = row as ProductRow;
  const files = await fileNames([p.reference_image_id, p.workbook_id]);
  const thumb = suppliers.flatMap((s) => s.quotes).find((q) => q.imageId)?.imageId ?? null;
  return { data: { ...toSummary(p, files, suppliers.length, thumb), suppliers }, error: null };
}

// ── Products (新品) ──────────────────────────────────────────────────────────

export interface SourcingProductInput {
  id?: string;
  name: string;
  refs: SourcingRef[];
  sku: string;
  description: string;
  priority: number;
}

/** Creates or updates a product. Returns its id. Only the name is required, as in the prototype. */
export async function saveSourcingProduct(input: SourcingProductInput): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const t = await getT();

  const name = clip(input.name, NAME_MAX);
  const refs = sanitizeRefs(input.refs);
  const priority = Math.round(Number(input.priority));
  if (!name) return { data: null, error: t("sourcing.errors.nameRequired") };
  if (!(priority >= 1 && priority <= 5)) return { data: null, error: t("sourcing.errors.priorityRange") };
  if (refs.some((r) => !isHttpUrl(r.url))) return { data: null, error: t("sourcing.form.refsInvalid") };

  const service = createServiceClient();
  const fields = {
    name,
    description: clip(input.description),
    refs,
    sku: clip(input.sku, 500),
    priority,
    updated_at: now(),
    updated_by: session.username,
  };

  if (!input.id) {
    const { data, error: dbError } = await service
      .from("sourcing_products")
      .insert({ ...fields, stage: "pending", created_by: session.username })
      .select("id")
      .single();
    if (dbError) return { data: null, error: dbError.message };
    return { data: { id: data.id }, error: null };
  }

  const { data: updated, error: dbError } = await service.from("sourcing_products").update(fields).eq("id", input.id).select("id");
  if (dbError) return { data: null, error: dbError.message };
  if (!updated?.length) return { data: null, error: "Not found" };
  return { data: { id: input.id }, error: null };
}

export async function setSourcingPriority(id: string, priority: number): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const value = Math.round(Number(priority));
  if (!(value >= 1 && value <= 5)) return { data: null, error: (await getT())("sourcing.errors.priorityRange") };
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

/** 归档: any active product → history. */
export async function archiveSourcing(id: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const { error: dbError } = await createServiceClient()
    .from("sourcing_products")
    .update({ stage: "history", updated_at: now(), updated_by: session.username })
    .eq("id", id)
    .neq("stage", "history");
  return { data: null, error: dbError?.message ?? null };
}

/** 移回新品: history → found if an Excel was imported, else pending. */
export async function restoreSourcing(id: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const service = createServiceClient();
  const { data: row } = await service.from("sourcing_products").select("imported_at").eq("id", id).maybeSingle();
  if (!row) return { data: null, error: "Not found" };
  const { error: dbError } = await service
    .from("sourcing_products")
    .update({ stage: row.imported_at ? "found" : "pending", updated_at: now(), updated_by: session.username })
    .eq("id", id)
    .eq("stage", "history");
  return { data: null, error: dbError?.message ?? null };
}

// ── Guards shared by factory / quote writes ──────────────────────────────────

/** Refuses missing and archived (read-only) products. */
async function writableProduct(productId: string): Promise<string | null> {
  const { data } = await createServiceClient().from("sourcing_products").select("stage").eq("id", productId).maybeSingle();
  if (!data) return "Not found";
  if (data.stage === "history") return (await getT())("sourcing.errors.archived");
  return null;
}

async function supplierProduct(supplierId: string): Promise<{ productId: string | null; error: string | null }> {
  const { data } = await createServiceClient().from("sourcing_suppliers").select("product_id").eq("id", supplierId).maybeSingle();
  if (!data) return { productId: null, error: "Not found" };
  const refused = await writableProduct(data.product_id);
  return refused ? { productId: null, error: refused } : { productId: data.product_id, error: null };
}

async function quoteSupplier(quoteId: string): Promise<{ supplierId: string | null; imageId: string | null; error: string | null }> {
  const { data } = await createServiceClient().from("sourcing_quotes").select("supplier_id, image_id").eq("id", quoteId).maybeSingle();
  if (!data) return { supplierId: null, imageId: null, error: "Not found" };
  const { productId, error } = await supplierProduct(data.supplier_id);
  return productId ? { supplierId: data.supplier_id, imageId: data.image_id, error: null } : { supplierId: null, imageId: null, error };
}

async function touchProduct(productId: string, username: string) {
  await createServiceClient().from("sourcing_products").update({ updated_at: now(), updated_by: username }).eq("id", productId);
}

/**
 * Deletes quote photos nothing points at any more. Imported lines with a merged photo cell share
 * one file, so a photo is only removed once its last quote is gone.
 */
async function deleteUnusedPhotos(ids: (string | null)[]) {
  const wanted = [...new Set(ids.filter((x): x is string => Boolean(x)))];
  if (!wanted.length) return;
  const service = createServiceClient();
  const { data: still } = await service.from("sourcing_quotes").select("image_id").in("image_id", wanted);
  const used = new Set((still ?? []).map((q) => q.image_id));
  const unused = wanted.filter((id) => !used.has(id));
  if (unused.length) await service.from("sourcing_files").delete().in("id", unused).eq("kind", "quote_image");
}

async function nextPosition(table: "sourcing_suppliers" | "sourcing_quotes", column: "product_id" | "supplier_id", id: string) {
  const { data } = await createServiceClient()
    .from(table)
    .select("position")
    .eq(column, id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.position ?? -1) + 1;
}

// ── Factories (工厂) ─────────────────────────────────────────────────────────

/** 新增工厂 / 编辑工厂. `supplierId` null = new. Company name is required. */
export async function saveSupplier(
  productId: string,
  supplierId: string | null,
  input: SupplierFields
): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const fields = sanitizeSupplierFields(input);
  if (!fields.company) return { data: null, error: (await getT())("sourcing.errors.companyRequired") };

  const service = createServiceClient();
  if (supplierId) {
    const owner = await supplierProduct(supplierId);
    if (!owner.productId) return { data: null, error: owner.error };
    if (owner.productId !== productId) return { data: null, error: "Not found" };
    const { error: dbError } = await service
      .from("sourcing_suppliers")
      .update({ ...supplierColumns(fields), updated_at: now(), updated_by: session.username })
      .eq("id", supplierId);
    if (dbError) return { data: null, error: dbError.message };
    await touchProduct(productId, session.username);
    return { data: { id: supplierId }, error: null };
  }

  const refused = await writableProduct(productId);
  if (refused) return { data: null, error: refused };
  const { data, error: dbError } = await service
    .from("sourcing_suppliers")
    .insert({
      ...supplierColumns(fields),
      product_id: productId,
      position: await nextPosition("sourcing_suppliers", "product_id", productId),
      created_by: session.username,
      updated_by: session.username,
    })
    .select("id")
    .single();
  if (dbError) return { data: null, error: dbError.message };
  await touchProduct(productId, session.username);
  return { data: { id: data.id }, error: null };
}

export async function deleteSupplier(id: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const { productId, error: pErr } = await supplierProduct(id);
  if (!productId) return { data: null, error: pErr };

  const service = createServiceClient();
  const { data: quotes } = await service.from("sourcing_quotes").select("image_id").eq("supplier_id", id);
  const { error: dbError } = await service.from("sourcing_suppliers").delete().eq("id", id);
  if (dbError) return { data: null, error: dbError.message };
  await deleteUnusedPhotos((quotes ?? []).map((q) => q.image_id));
  await touchProduct(productId, session.username);
  return { data: null, error: null };
}

// ── Quote lines (报价) ───────────────────────────────────────────────────────

/** 新增报价 / 编辑报价. `quoteId` null = new. The photo is uploaded separately. */
export async function saveQuote(supplierId: string, quoteId: string | null, input: QuoteFields): Promise<Result<{ id: string }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const fields = sanitizeQuoteFields(input);
  const service = createServiceClient();

  if (quoteId) {
    const owner = await quoteSupplier(quoteId);
    if (!owner.supplierId) return { data: null, error: owner.error };
    if (owner.supplierId !== supplierId) return { data: null, error: "Not found" };
    const { error: dbError } = await service
      .from("sourcing_quotes")
      .update({ ...quoteColumns(fields), updated_at: now(), updated_by: session.username })
      .eq("id", quoteId);
    if (dbError) return { data: null, error: dbError.message };
    return { data: { id: quoteId }, error: null };
  }

  const owner = await supplierProduct(supplierId);
  if (!owner.productId) return { data: null, error: owner.error };
  const { data, error: dbError } = await service
    .from("sourcing_quotes")
    .insert({
      ...quoteColumns(fields),
      supplier_id: supplierId,
      position: await nextPosition("sourcing_quotes", "supplier_id", supplierId),
      updated_by: session.username,
    })
    .select("id")
    .single();
  if (dbError) return { data: null, error: dbError.message };
  return { data: { id: data.id }, error: null };
}

/** The sample-status dropdown in the quote table. */
export async function setQuoteStatus(id: string, status: string): Promise<Result<null>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const value = statusFromText(String(status ?? ""));
  if (!value) return { data: null, error: (await getT())("sourcing.errors.invalidStatus") };
  const owner = await quoteSupplier(id);
  if (!owner.supplierId) return { data: null, error: owner.error };
  const { error: dbError } = await createServiceClient()
    .from("sourcing_quotes")
    .update({ status: value, updated_at: now(), updated_by: session.username })
    .eq("id", id);
  return { data: null, error: dbError?.message ?? null };
}

export async function deleteQuote(id: string): Promise<Result<null>> {
  const { error } = await requirePageEdit();
  if (error) return { data: null, error };
  const owner = await quoteSupplier(id);
  if (!owner.supplierId) return { data: null, error: owner.error };
  const { error: dbError } = await createServiceClient().from("sourcing_quotes").delete().eq("id", id);
  if (dbError) return { data: null, error: dbError.message };
  await deleteUnusedPhotos([owner.imageId]);
  return { data: null, error: null };
}

// ── Excel import (quote template) ────────────────────────────────────────────

export interface WorkbookImportQuote extends QuoteFields {
  imageUrl: string;
  merged: unknown;
}

export interface WorkbookImportSupplier extends SupplierFields {
  overview: string;
  quotes: WorkbookImportQuote[];
}

/**
 * Replaces a product's factories and quotes with those parsed from the quote template (the browser
 * reads the Excel, see lib/sourcing-workbook.ts) and marks it found (已找到). Returns the new quote
 * ids in the same order as the input, so the caller can upload each line's photo.
 */
export async function importSourcingWorkbook(
  productId: string,
  input: WorkbookImportSupplier[]
): Promise<Result<{ quoteIds: string[][] }>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  const t = await getT();
  const refused = await writableProduct(productId);
  if (refused) return { data: null, error: refused };

  const suppliers = (Array.isArray(input) ? input : []).slice(0, MAX_IMPORT_SUPPLIERS).map((s) => ({
    fields: sanitizeSupplierFields(s),
    overview: clip(s?.overview),
    quotes: (Array.isArray(s?.quotes) ? s.quotes : []).map((q) => ({
      fields: sanitizeQuoteFields(q),
      imageUrl: isHttpUrl(String(q?.imageUrl ?? "")) ? clip(q.imageUrl, 1000) : "",
      merged: sanitizeMerged(q?.merged),
    })),
  }));
  const quoteCount = suppliers.reduce((n, s) => n + s.quotes.length, 0);
  if (!suppliers.length || suppliers.some((s) => !s.fields.company)) return { data: null, error: t("sourcing.errors.importEmpty") };
  if (quoteCount > MAX_IMPORT_QUOTES) {
    return { data: null, error: t("sourcing.workbook.tooMany", { suppliers: MAX_IMPORT_SUPPLIERS, quotes: MAX_IMPORT_QUOTES }) };
  }

  const service = createServiceClient();
  // Out with the old: factories (quotes cascade) and every quote photo of this product.
  const { error: delError } = await service.from("sourcing_suppliers").delete().eq("product_id", productId);
  if (delError) return { data: null, error: delError.message };
  await service.from("sourcing_files").delete().eq("product_id", productId).eq("kind", "quote_image");

  const { data: inserted, error: supError } = await service
    .from("sourcing_suppliers")
    .insert(
      suppliers.map((s, i) => ({
        ...supplierColumns(s.fields),
        overview: s.overview,
        product_id: productId,
        position: i,
        created_by: session.username,
        updated_by: session.username,
      }))
    )
    .select("id, position");
  if (supError) return { data: null, error: supError.message };
  const supplierIds = new Map((inserted ?? []).map((r) => [r.position, r.id]));

  const quoteIds: string[][] = suppliers.map(() => []);
  const quoteRows = suppliers.flatMap((s, i) =>
    s.quotes.map((q, j) => ({
      ...quoteColumns(q.fields),
      image_url: q.imageUrl,
      merged: q.merged,
      supplier_id: supplierIds.get(i),
      position: j,
      updated_by: session.username,
    }))
  );
  if (quoteRows.length) {
    const { data: quotes, error: quoteError } = await service.from("sourcing_quotes").insert(quoteRows).select("id, supplier_id, position");
    if (quoteError) return { data: null, error: quoteError.message };
    const index = new Map([...supplierIds].map(([pos, id]) => [id, pos]));
    for (const q of quotes ?? []) {
      const i = index.get(q.supplier_id);
      if (i !== undefined) quoteIds[i][q.position] = q.id;
    }
  }

  const stamp = now();
  const { error: stageError } = await service
    .from("sourcing_products")
    .update({ stage: "found", imported_at: stamp, completed_at: stamp, updated_at: stamp, updated_by: session.username })
    .eq("id", productId);
  if (stageError) return { data: null, error: stageError.message };
  return { data: { quoteIds }, error: null };
}

// ── Import products from Excel (the bulk new-product list) ───────────────────

type ReadSheet = { matrix: unknown[][]; workbook: XLSX.WorkBook; error: null } | { matrix: null; workbook: null; error: string };

async function readImportSheet(formData: FormData): Promise<ReadSheet> {
  const t = await getT();
  const file = formData.get("file");
  if (!(file instanceof File)) return { matrix: null, workbook: null, error: t("sourcing.errors.importNoFile") };
  if (file.size > 5_000_000) return { matrix: null, workbook: null, error: t("sourcing.errors.importTooLarge") };
  try {
    const workbook = XLSX.read(Buffer.from(await file.arrayBuffer()), { type: "buffer" });
    // Prefer the template's own sheet, so the "Example" sheet (or a reordered workbook) is never read.
    const name =
      workbook.SheetNames.find((n) => n.trim().toLowerCase() === SOURCING_TEMPLATE_SHEET.toLowerCase()) ?? workbook.SheetNames[0];
    const sheet = workbook.Sheets[name];
    // A pasted hyperlink can show friendly text ("Amazon listing") while the URL lives only in the
    // link. Put the URL back into the cell text so the link parser sees it.
    for (const [addr, c] of Object.entries(sheet)) {
      if (addr.startsWith("!")) continue;
      const cellObj = c as XLSX.CellObject;
      const target = cellObj.l?.Target;
      if (!target || !/^https?:\/\//i.test(target)) continue;
      const text = cellObj.v == null ? "" : String(cellObj.v);
      if (/https?:\/\//i.test(text)) continue;
      cellObj.v = text.trim() ? `${target} ${text.trim()}` : target;
      cellObj.t = "s";
    }
    const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: null }) as unknown[][];
    return { matrix, workbook, error: null };
  } catch {
    return { matrix: null, workbook: null, error: t("sourcing.errors.importUnreadable") };
  }
}

const ACTIVE_STAGES: SourcingStage[] = ["pending", "found"];

async function planSourcingImport(formData: FormData): Promise<Result<SourcingImportPreview>> {
  const { matrix, workbook, error: readError } = await readImportSheet(formData);
  if (!matrix) return { data: null, error: readError };
  const t = await getT();

  const parsed = parseSourcingMatrix(matrix);
  if (!parsed.headerFound) return { data: null, error: t("sourcing.errors.importNoHeader") };

  const { data: existing, error: dbError } = await createServiceClient()
    .from("sourcing_products")
    .select("id, name, description, refs, sku, priority, stage")
    .range(0, 9999);
  if (dbError) return { data: null, error: dbError.message };
  const byId = new Map((existing ?? []).map((p) => [p.id as string, p]));
  const active = (existing ?? []).filter((p) => ACTIVE_STAGES.includes(p.stage));

  // An exported file is the new truth: products it held that are no longer in it get deleted.
  const sync = planDeletes(workbook, "sourcing", parsed.idsInFile, new Map(active.map((p) => [p.id as string, p.name as string])));
  if (!parsed.rows.length && !parsed.errors.length && !parsed.duplicates.length && !sync.deletes.length) {
    return { data: null, error: t("sourcing.errors.importNoRows") };
  }

  // Skip new rows that repeat a product still being worked on, so uploading the same file twice
  // doesn't double everything. History is left out on purpose: re-requesting an archived product
  // is a legitimate new request.
  const existingKeys = new Set<string>();
  const existingNames = new Set<string>();
  for (const p of active) {
    existingKeys.add(requestKey(p.name, p.description));
    existingNames.add(requestKey(p.name, ""));
  }

  const rows: SourcingImportPreview["rows"] = [];
  const updates: SourcingImportPreview["updates"] = [];
  const errors = [...parsed.errors];
  const duplicates = [...parsed.duplicates];
  const warnings = [...parsed.warnings];
  let unchanged = 0;
  for (const row of parsed.rows) {
    if (row.id) {
      const product = byId.get(row.id);
      if (!product) {
        errors.push({ line: row.line, name: row.name, message: t("sourcing.errors.importIdNotFound") });
      } else if (!ACTIVE_STAGES.includes(product.stage)) {
        errors.push({ line: row.line, name: row.name, message: t("sourcing.errors.importIdArchived") });
      } else if (
        sameRequest(row, {
          name: product.name,
          description: product.description ?? "",
          refs: sanitizeRefs(product.refs),
          sku: product.sku ?? "",
          priority: product.priority,
        })
      ) {
        unchanged++;
      } else {
        updates.push(row);
      }
      continue;
    }
    if (existingKeys.has(requestKey(row.name, row.description))) {
      duplicates.push({ line: row.line, name: row.name, message: t("sourcing.errors.importDuplicate") });
      continue;
    }
    if (existingNames.has(requestKey(row.name, ""))) {
      warnings.push({ line: row.line, name: row.name, message: t("sourcing.errors.importSameName") });
    }
    rows.push(row);
  }
  errors.sort((a, b) => a.line - b.line);
  duplicates.sort((a, b) => a.line - b.line);
  warnings.sort((a, b) => a.line - b.line);
  return { data: { rows, updates, unchanged, sync, errors, duplicates, warnings }, error: null };
}

/** Reads an uploaded sheet and reports what importing it would add. Writes nothing. */
export async function previewSourcingImport(formData: FormData): Promise<Result<SourcingImportPreview>> {
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };
  return planSourcingImport(formData);
}

/**
 * Imports the same file the preview read. Re-parses it rather than trusting rows from the
 * browser, so the server's validation is the one that counts. New rows are inserted, rows with a
 * Portal ID update their product, and, for a file exported from the page, products removed from
 * it are deleted (with their factories, quotes and photos). History is never changed.
 */
export async function importSourcingRequests(
  formData: FormData
): Promise<Result<{ added: number; updated: number; deleted: number; skipped: number }>> {
  const viaLibrary = await requireLibraryApply();
  if (viaLibrary) return { data: null, error: viaLibrary };
  const { session, error } = await requirePageEdit();
  if (!session) return { data: null, error };

  const planned = await planSourcingImport(formData);
  if (!planned.data) return { data: null, error: planned.error };
  const { rows, updates, sync, errors, duplicates } = planned.data;
  if (!rows.length && !updates.length && !sync.deletes.length) {
    return { data: null, error: (await getT())("sourcing.errors.importNothing") };
  }

  const service = createServiceClient();
  const stamp = now();
  for (const r of updates) {
    const { error: dbError } = await service
      .from("sourcing_products")
      .update({
        name: r.name,
        description: r.description,
        refs: sanitizeRefs(r.refs),
        sku: r.sku,
        priority: r.priority,
        updated_at: stamp,
        updated_by: session.username,
      })
      .eq("id", r.id!)
      .in("stage", ACTIVE_STAGES);
    if (dbError) return { data: null, error: dbError.message };
  }

  const inserts = rows.map((r) => ({
    name: r.name,
    description: r.description,
    refs: sanitizeRefs(r.refs),
    sku: r.sku,
    priority: r.priority,
    stage: "pending",
    created_by: session.username,
    updated_at: stamp,
    updated_by: session.username,
  }));
  // One insert: a single statement is all-or-nothing, so a failure never inserts half the new rows.
  if (inserts.length) {
    const { error: dbError } = await service.from("sourcing_products").insert(inserts);
    if (dbError) return { data: null, error: dbError.message };
  }

  const deleteIds = sync.deletes.map((d) => d.key);
  for (let i = 0; i < deleteIds.length; i += 200) {
    const { error: dbError } = await service
      .from("sourcing_products")
      .delete()
      .in("id", deleteIds.slice(i, i + 200))
      .in("stage", ACTIVE_STAGES);
    if (dbError) return { data: null, error: dbError.message };
  }

  return {
    data: { added: rows.length, updated: updates.length, deleted: deleteIds.length, skipped: errors.length + duplicates.length },
    error: null,
  };
}
