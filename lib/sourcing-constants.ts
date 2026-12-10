// Shared types, field lists and helpers for Supply Chain → Sourcing (the "新品寻源" prototype).
// A plain module (not "use server") so the client view, the workbook parser and
// lib/actions/sourcing.ts can all import it. UI labels live in lib/i18n (sourcing.*), keyed by the
// field / status keys below.

export type SourcingStage = "pending" | "found" | "history";

/** The two views: 新品 (pending + found, found ones get a badge) and 历史记录. */
export type SourcingView = "active" | "history";

export const QUOTE_STATUSES = [
  "to_confirm",
  "inquiry",
  "awaiting_sample",
  "sample_sent",
  "sample_dispatched",
  "sample_received",
  "sample_approved",
  "ready_to_order",
  "ordered",
] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

/**
 * The prototype's Chinese wording per status. The quote template's 样品状态 column is free text, so
 * an import maps these back to keys (see statusFromText); anything else is kept exactly as typed.
 */
export const QUOTE_STATUS_ZH: Record<QuoteStatus, string> = {
  to_confirm: "待确认",
  inquiry: "询价",
  awaiting_sample: "待寄样",
  sample_sent: "已寄样",
  sample_dispatched: "已发样品",
  sample_received: "已收样",
  sample_approved: "样品确认",
  ready_to_order: "准备下订单",
  ordered: "已下订单",
};

export function isQuoteStatus(value: string): value is QuoteStatus {
  return (QUOTE_STATUSES as readonly string[]).includes(value);
}

export function statusFromText(text: string): string {
  const value = text.trim();
  if (!value) return "to_confirm";
  if (isQuoteStatus(value)) return value;
  const key = (Object.keys(QUOTE_STATUS_ZH) as QuoteStatus[]).find((k) => QUOTE_STATUS_ZH[k] === value);
  return key ?? value.slice(0, 40);
}

// ── Suppliers (工厂) ─────────────────────────────────────────────────────────

/** camelCase field → DB column. Order = the prototype's three groups of four. */
export const SUPPLIER_FIELD_COLUMNS = {
  company: "company",
  address: "address",
  companyType: "company_type",
  amazonExperience: "amazon_experience",
  productLink: "product_link",
  shopUrl: "shop_url",
  packaging: "packaging",
  note: "note",
  sampleFee: "sample_fee",
  sampleTime: "sample_time",
  leadTime: "lead_time",
  labeling: "labeling",
} as const;
export type SupplierField = keyof typeof SUPPLIER_FIELD_COLUMNS;

export const SUPPLIER_GROUPS: { key: "company" | "product" | "delivery"; fields: SupplierField[] }[] = [
  { key: "company", fields: ["company", "address", "companyType", "amazonExperience"] },
  { key: "product", fields: ["productLink", "shopUrl", "packaging", "note"] },
  { key: "delivery", fields: ["sampleFee", "sampleTime", "leadTime", "labeling"] },
];

export type SupplierFields = Record<SupplierField, string>;

export interface SourcingSupplier extends SupplierFields {
  id: string;
  name: string;
  /** 工厂原表资料: free text carried over from a legacy-format sheet. Read-only. */
  overview: string;
  quotes: SourcingQuote[];
}

// ── Quotes (报价) ────────────────────────────────────────────────────────────

/** camelCase field → DB column, in the quote table's column order (photo comes first, separately). */
export const QUOTE_FIELD_COLUMNS = {
  color: "color",
  config: "accessories",
  size: "size",
  price: "price",
  setQty: "set_qty",
  innerSize: "inner_size",
  innerWeight: "inner_weight",
  outerSize: "outer_size",
  cartonQty: "carton_qty",
  cartonWeight: "carton_weight",
  status: "status",
  material: "material",
  moq: "moq",
  remarks: "remarks",
} as const;
export type QuoteField = keyof typeof QUOTE_FIELD_COLUMNS;
export const QUOTE_FIELDS = Object.keys(QUOTE_FIELD_COLUMNS) as QuoteField[];

/** Columns whose merged Excel cells are shown as one tall cell. */
export type MergeKey = "image" | "color" | "config";

export type QuoteFields = Record<QuoteField, string>;

export interface SourcingQuote extends QuoteFields {
  id: string;
  imageId: string | null;
  /** A photo given as a web link in the Excel instead of an embedded picture. */
  imageUrl: string;
  merged: Partial<Record<MergeKey, string>> | null;
}

export function emptyQuoteFields(): QuoteFields {
  return Object.fromEntries(QUOTE_FIELDS.map((f) => [f, f === "status" ? "to_confirm" : ""])) as QuoteFields;
}

export function emptySupplierFields(): SupplierFields {
  return Object.fromEntries(Object.keys(SUPPLIER_FIELD_COLUMNS).map((f) => [f, ""])) as SupplierFields;
}

// ── Products (新品) ──────────────────────────────────────────────────────────

export interface SourcingRef {
  url: string;
  note: string;
}

export interface SourcingFileRef {
  id: string;
  fileName: string;
}

export interface SourcingProductSummary {
  id: string;
  name: string;
  refs: SourcingRef[];
  sku: string;
  description: string;
  priority: number;
  stage: SourcingStage;
  referenceImage: SourcingFileRef | null;
  workbook: SourcingFileRef | null;
  /** Set once an Excel import succeeded; restoring from History then goes back to "found". */
  importedAt: string | null;
  supplierCount: number;
  /** First quote photo, used as the row thumbnail when there is no reference image. */
  thumbnailId: string | null;
  createdAt: string;
  createdBy: string | null;
}

export interface SourcingProduct extends SourcingProductSummary {
  suppliers: SourcingSupplier[];
}

// ── Limits ───────────────────────────────────────────────────────────────────

export const TEXT_MAX = 2000;
export const NAME_MAX = 120;
export const MAX_REFS = 20;
export const MAX_IMPORT_SUPPLIERS = 60;
export const MAX_IMPORT_QUOTES = 1500;
/** Vercel's request body limit is ~4.5 MB, so each uploaded file stops at 4 MB. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
/** The workbook itself is parsed in the browser, so it may be larger than one upload. */
export const MAX_WORKBOOK_BYTES = 18 * 1024 * 1024;

export const FILE_KINDS = ["reference_image", "workbook", "quote_image"] as const;
export type SourcingFileKind = (typeof FILE_KINDS)[number];

export function isWorkbookName(name: string): boolean {
  return /\.xlsx$/i.test(name);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Blank or a "nothing here" placeholder (—, /, 无, 待确认, N/A…), as in the prototype. */
export function isMissing(value: string | null | undefined): boolean {
  return !value || /^(?:[-—/／]|无|待确认|待定|不适用|N\/A)$/i.test(value.trim());
}

/** Compares names/sizes ignoring width, spacing and case. */
export function compareKey(value: string | null | undefined): string {
  return (value ?? "").normalize("NFKC").replace(/\s/g, "").toLowerCase();
}

/** One reference per line: "<url> <optional note…>". */
export function parseRefs(text: string): SourcingRef[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [url, ...rest] = line.split(/\s+/);
      return { url, note: rest.join(" ") };
    });
}

export function formatRefs(refs: SourcingRef[]): string {
  return refs.map((r) => (r.note ? `${r.url} ${r.note}` : r.url)).join("\n");
}

export function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value.trim()).protocol);
  } catch {
    return false;
  }
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function sanitizeRefs(input: unknown): SourcingRef[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((r) => ({ url: str(r?.url, 1000), note: str(r?.note, 200) }))
    .filter((r) => r.url)
    .slice(0, MAX_REFS);
}

export function sanitizeQuoteFields(input: unknown): QuoteFields {
  const raw = (input ?? {}) as Record<string, unknown>;
  const out = emptyQuoteFields();
  for (const f of QUOTE_FIELDS) out[f] = str(raw[f], f === "remarks" || f === "material" ? TEXT_MAX : 500);
  out.status = statusFromText(out.status);
  return out;
}

export function sanitizeSupplierFields(input: unknown): SupplierFields {
  const raw = (input ?? {}) as Record<string, unknown>;
  const out = emptySupplierFields();
  for (const f of Object.keys(out) as SupplierField[]) out[f] = str(raw[f], TEXT_MAX);
  return out;
}

export function sanitizeMerged(input: unknown): SourcingQuote["merged"] {
  if (!input || typeof input !== "object") return null;
  const out: Partial<Record<MergeKey, string>> = {};
  for (const k of ["image", "color", "config"] as const) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === "string" && /^[A-C]\d{1,6}$/.test(v)) out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

/**
 * Quote lines for the table. Manually entered quotes are grouped by (size, colour) so lines that
 * share both sit together with one shared size/colour cell, like the prototype's comparison view.
 * Imported quotes keep the Excel's order and use its merged cells instead.
 */
export function comparisonGroups(quotes: SourcingQuote[]): SourcingQuote[][] {
  const groups = new Map<string | number, SourcingQuote[]>();
  quotes.forEach((q, i) => {
    const size = compareKey(q.size);
    const color = compareKey(q.color);
    const key = isMissing(size) || isMissing(color) ? i : JSON.stringify([size, color]);
    groups.set(key, [...(groups.get(key) ?? []), q]);
  });
  return [...groups.values()];
}
