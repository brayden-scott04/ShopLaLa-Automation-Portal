// Shared types, labels, validation and the "complete sourcing" check for Supply Chain → Sourcing.
// A plain module (not "use server") so both the client view and lib/actions/sourcing.ts import it.

export type SourcingStage = "pending" | "found" | "history";

export const STAGE_LABELS: Record<SourcingStage, string> = {
  pending: "To source",
  found: "Sourced",
  history: "History",
};

export const STAGE_DESCRIPTIONS: Record<SourcingStage, string> = {
  pending: "Review requests, start sourcing and add supplier details",
  found: "Requests with sourcing complete. Open one to see its suppliers and quotes",
  history: "Archived requests. Edit one to move it back",
};

export type SourcingProgress = "not_started" | "sourcing" | "found" | "archived";

export const PROGRESS_LABELS: Record<SourcingProgress, string> = {
  not_started: "Not started",
  sourcing: "Sourcing",
  found: "Found",
  archived: "Archived",
};

/** Progress is derived, never stored: it follows the stage and whether any supplier was added. */
export function progressOf(stage: SourcingStage, supplierCount: number): SourcingProgress {
  if (stage === "found") return "found";
  if (stage === "history") return "archived";
  return supplierCount > 0 ? "sourcing" : "not_started";
}

export const QUOTE_STATUSES = ["inquiry", "sample_sent", "ready_to_order", "ordered"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  inquiry: "Inquiry",
  sample_sent: "Sample sent",
  ready_to_order: "Ready to order",
  ordered: "Ordered",
};

export const PACK_STRUCTURES = ["inner_outer", "single"] as const;
export type PackStructure = (typeof PACK_STRUCTURES)[number];
export const PACK_STRUCTURE_LABELS: Record<PackStructure, string> = {
  inner_outer: "Inner + outer carton",
  single: "Single box",
};

export interface SourcingRef {
  url: string;
  note: string;
}

export interface QuotePack {
  /** Pieces per set, as a positive-integer string ("2" = 2-pack). */
  qty: string;
  price: string;
  costTerms: string;
  structure: PackStructure;
  inner: string;
  outer: string;
  perCarton: string;
  weight: string;
}

export interface QuoteSize {
  name: string;
  dimensions: string;
  packs: QuotePack[];
}

export interface SourcingQuote {
  id: string;
  imageId: string | null;
  style: string;
  color: string;
  material: string;
  accessories: string;
  moq: string;
  packaging: string;
  remarks: string;
  productLink: string;
  status: QuoteStatus;
  sizes: QuoteSize[];
}

export interface SourcingSupplier {
  id: string;
  name: string;
  finder: string;
  finderLocked: boolean;
  driveUrl: string;
  company: string;
  contact: string;
  phone: string;
  address: string;
  companyType: string;
  amazonExperience: string;
  shopUrl: string;
  sampleFee: string;
  sampleTime: string;
  leadTime: string;
  labeling: string;
  customization: string;
  quotes: SourcingQuote[];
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
  supplierCount: number;
  createdAt: string;
  createdBy: string | null;
}

export interface SourcingProduct extends SourcingProductSummary {
  suppliers: SourcingSupplier[];
}

// ── Editable fields (server actions reject any other key) ────────────────────

/** camelCase field → DB column, for per-field supplier saves. */
export const SUPPLIER_FIELD_COLUMNS = {
  finder: "finder",
  driveUrl: "drive_url",
  company: "company",
  contact: "contact",
  phone: "phone",
  address: "address",
  companyType: "company_type",
  amazonExperience: "amazon_experience",
  shopUrl: "shop_url",
  sampleFee: "sample_fee",
  sampleTime: "sample_time",
  leadTime: "lead_time",
  labeling: "labeling",
  customization: "customization",
} as const;
export type SupplierField = keyof typeof SUPPLIER_FIELD_COLUMNS;

export const QUOTE_FIELD_COLUMNS = {
  style: "style",
  color: "color",
  material: "material",
  accessories: "accessories",
  moq: "moq",
  packaging: "packaging",
  remarks: "remarks",
  productLink: "product_link",
  status: "status",
} as const;
export type QuoteField = keyof typeof QUOTE_FIELD_COLUMNS;

export const TEXT_MAX = 2000;
export const NAME_MAX = 120;
export const MAX_REFS = 20;
export const MAX_SIZES = 30;
export const MAX_PACKS = 20;
export const SIZE_TEXT_MAX = 200;
/** Vercel's request body limit is ~4.5 MB, so uploads stop at 4 MB. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

export const FILE_KINDS = ["reference_image", "workbook", "quote_image"] as const;
export type SourcingFileKind = (typeof FILE_KINDS)[number];

export function isWorkbookName(name: string): boolean {
  return /\.xlsx?$/i.test(name);
}

// ── Parsing & sanitising ─────────────────────────────────────────────────────

/** One reference per line: "<url> <optional note…>". */
export function parseRefs(text: string): SourcingRef[] {
  return text
    .split("\n")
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

function str(value: unknown, max = SIZE_TEXT_MAX): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function sanitizeRefs(input: unknown): SourcingRef[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((r) => ({ url: str(r?.url, 1000), note: str(r?.note, 200) }))
    .filter((r) => r.url)
    .slice(0, MAX_REFS);
}

/** Server-side guard for the sizes jsonb. Drops anything malformed rather than failing the save. */
export function sanitizeSizes(input: unknown): QuoteSize[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const sizes: QuoteSize[] = [];
  for (const raw of input.slice(0, MAX_SIZES)) {
    const name = str(raw?.name, 40);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    const qtys = new Set<string>();
    const packs: QuotePack[] = [];
    for (const p of Array.isArray(raw?.packs) ? raw.packs.slice(0, MAX_PACKS) : []) {
      const qty = String(p?.qty ?? "").trim();
      if (!/^[1-9]\d{0,4}$/.test(qty) || qtys.has(qty)) continue;
      qtys.add(qty);
      packs.push({
        qty,
        price: str(p?.price),
        costTerms: str(p?.costTerms),
        structure: p?.structure === "single" ? "single" : "inner_outer",
        inner: str(p?.inner),
        outer: str(p?.outer),
        perCarton: str(p?.perCarton),
        weight: str(p?.weight),
      });
    }
    sizes.push({ name, dimensions: str(raw?.dimensions), packs });
  }
  return sizes;
}

export function emptyPack(qty: string): QuotePack {
  return { qty, price: "", costTerms: "", structure: "inner_outer", inner: "", outer: "", perCarton: "", weight: "" };
}

/** "20" → "¥20", "20/set" → "¥20/set"; anything else is shown as typed. */
export function displayPrice(value: string): string {
  const text = value.trim();
  const m = text.match(/^[￥¥]?\s*(\d[\d,.]*)\s*(?:[￥¥元])?\s*((?:[/／]\s*\S+)?)$/);
  return m ? `¥${m[1]}${m[2]}` : text;
}

// ── "Complete sourcing" check ────────────────────────────────────────────────

const present = (v: unknown) => String(v ?? "").trim().length > 0;

export function quoteGaps(q: SourcingQuote): string[] {
  const gaps: string[] = [];
  if (!q.imageId) gaps.push("photo");
  if (q.sizes.length === 0) gaps.push("size");
  if (!q.sizes.some((s) => s.packs.some((p) => present(p.price)))) gaps.push("price");
  if (!present(q.moq)) gaps.push("MOQ");
  return gaps;
}

/**
 * What still blocks "Complete sourcing". Empty = ready. Rule (same as the prototype): the
 * request itself is filled in, and at least one supplier has a finder, a company name and one
 * fully filled quote (photo, a size, a price, MOQ).
 */
export function completionIssues(p: SourcingProduct): string[] {
  const issues: string[] = [];
  if (!present(p.name)) issues.push("Product name");
  if (!present(p.description)) issues.push("Requirements");
  if (!p.refs.some((r) => present(r.url)) && !p.referenceImage) {
    issues.push("A reference link or reference image (add one from Edit)");
  }
  const ready = p.suppliers.some(
    (s) => present(s.finder) && present(s.company) && s.quotes.some((q) => quoteGaps(q).length === 0)
  );
  if (ready) return issues;
  if (!p.suppliers.length) {
    issues.push("Add at least one supplier");
    return issues;
  }
  p.suppliers.forEach((s, i) => {
    const gaps: string[] = [];
    if (!present(s.finder)) gaps.push("finder");
    if (!present(s.company)) gaps.push("company name");
    if (!s.quotes.length) gaps.push("add at least one quote");
    else
      s.quotes.forEach((q, j) => {
        const missing = quoteGaps(q);
        if (missing.length) gaps.push(`quote ${j + 1} is missing ${missing.join(", ")}`);
      });
    if (gaps.length) issues.push(`${s.name || `Supplier ${i + 1}`}: ${gaps.join("; ")}`);
  });
  return issues;
}
