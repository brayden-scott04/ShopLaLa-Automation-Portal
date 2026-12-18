/**
 * Excel format for the Price List's "Import from Excel" and "Download template". One module so
 * the template the page hands out and the parser that reads it back can't drift apart.
 *
 * Kept out of lib/actions/price-list.ts: a "use server" file must not export plain constants or
 * functions for client import (see CLAUDE.md → Server Actions).
 */
import { FLEXIBILITY_OPTIONS } from "@/lib/price-list";
import type { SyncInfo } from "@/lib/import-sync";

export type ImportField = "low" | "ideal" | "high" | "flexibility" | "pcsPerSet" | "storageUsd";

export interface ImportColumn {
  key: "sku" | ImportField;
  /** Header written to the template. */
  header: string;
  /** Other headers accepted on upload, compared lowercased with spaces/punctuation stripped. */
  aliases: string[];
  note: string;
  example: string | number;
  width: number;
}

export const IMPORT_COLUMNS: ImportColumn[] = [
  { key: "sku", header: "SKU", aliases: ["sku", "sellersku", "msku"], note: "Required. The Amazon seller SKU, exactly as in Seller Central (capitals and dashes matter).", example: "PH40X2-122019", width: 22 },
  { key: "low", header: "Low Price (USD)", aliases: ["low", "lowprice", "lowpriceusd", "min", "minprice"], note: "The lowest price we're willing to sell at, e.g. during a deal. Must be at or below Ideal.", example: 22.99, width: 16 },
  { key: "ideal", header: "Ideal Price (USD)", aliases: ["ideal", "idealprice", "idealpriceusd", "target", "targetprice"], note: "The price we normally want to sell at.", example: 26.99, width: 17 },
  { key: "high", header: "High Price (USD)", aliases: ["high", "highprice", "highpriceusd", "max", "maxprice"], note: "The highest price we'd list at. Must be at or above Ideal.", example: 29.99, width: 16 },
  { key: "flexibility", header: "Flexibility", aliases: ["flexibility", "pricingflexibility", "flex"], note: `How far the price may move from Ideal. Pick one of ${FLEXIBILITY_OPTIONS.join(", ")} (see "Which Flexibility to pick").`, example: "Tight", width: 14 },
  { key: "pcsPerSet", header: "Pcs per Set", aliases: ["pcsperset", "pcs", "piecesperset", "pieces", "pcsset"], note: "How many pieces are in one listing (a 2-pack = 2). Whole number. Used to show the Ideal price per piece.", example: 2, width: 12 },
  { key: "storageUsd", header: "Storage (USD)", aliases: ["storage", "storageusd", "storagecost", "storagefee"], note: "Storage cost per unit in USD. Added to the fixed cost when working out profit.", example: 0.19, width: 14 },
];

/** Typed in a cell to empty that value. A blank cell leaves the stored value alone. */
export const CLEAR_WORD = "clear";

export const TEMPLATE_SHEET = "Price List";
export const TEMPLATE_FILENAME = "price-list-template.xlsx";
export const MAX_IMPORT_ROWS = 5000;

/** `undefined` = the cell was blank (or the column absent): keep what's stored. `null` = clear it. */
export interface PriceSheetRow {
  /** 1-based spreadsheet row, for messages. */
  line: number;
  sku: string;
  low?: number | null;
  ideal?: number | null;
  high?: number | null;
  flexibility?: string | null;
  pcsPerSet?: number | null;
  storageUsd?: number | null;
}

export interface PriceSheetIssue {
  line: number;
  sku: string | null;
  message: string;
}

export interface PriceListImportPreview {
  rows: PriceSheetRow[];
  /** Rows that will be skipped. */
  errors: PriceSheetIssue[];
  /** Rows that import, with something worth knowing. */
  warnings: PriceSheetIssue[];
  /** Which optional columns the file had. */
  columns: ImportField[];
  added: number;
  updated: number;
  unchanged: number;
  /** Whether the file was exported from the page, and which SKUs' ranges importing it deletes. */
  sync: SyncInfo;
}

const normalize = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v).trim();
}

type Parsed<T> = { value?: T | null; error?: string };

function parseMoney(raw: unknown, label: string): Parsed<number> {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw <= 0 || raw > 100000) return { error: `${label} must be a price above 0` };
    return { value: Math.round(raw * 100) / 100 };
  }
  const s = cellText(raw);
  if (!s) return {};
  if (s.toLowerCase() === CLEAR_WORD) return { value: null };
  const n = Number(s.replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n <= 0 || n > 100000) return { error: `${label} "${s}" isn't a valid price` };
  return { value: Math.round(n * 100) / 100 };
}

function parseStorage(raw: unknown): Parsed<number> {
  const s = cellText(raw);
  if (!s) return {};
  if (s.toLowerCase() === CLEAR_WORD) return { value: null };
  const n = typeof raw === "number" ? raw : Number(s.replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 1000) return { error: `Storage "${s}" isn't a valid amount` };
  return { value: Math.round(n * 10000) / 10000 };
}

function parsePcs(raw: unknown): Parsed<number> {
  const s = cellText(raw);
  if (!s) return {};
  if (s.toLowerCase() === CLEAR_WORD) return { value: null };
  const n = typeof raw === "number" ? raw : Number(s);
  if (!Number.isInteger(n) || n < 1 || n > 10000) return { error: `Pcs per Set "${s}" must be a whole number of 1 or more` };
  return { value: n };
}

function parseFlexibility(raw: unknown): Parsed<string> {
  const s = cellText(raw);
  if (!s) return {};
  if (s.toLowerCase() === CLEAR_WORD) return { value: null };
  const match = FLEXIBILITY_OPTIONS.find((o) => o.toLowerCase() === s.toLowerCase());
  if (!match) return { error: `Flexibility "${s}" must be one of ${FLEXIBILITY_OPTIONS.join(", ")}` };
  return { value: match };
}

/**
 * Validates one row's raw cell values (spreadsheet cells or form strings). Blank = leave alone,
 * "clear" = empty it. Also refuses a row whose own prices break Low ≤ Ideal ≤ High.
 */
export function parseRowCells(
  line: number,
  sku: string,
  cells: Partial<Record<ImportField, unknown>>
): { row: PriceSheetRow } | { error: string } {
  const parsed = {
    low: parseMoney(cells.low, "Low"),
    ideal: parseMoney(cells.ideal, "Ideal"),
    high: parseMoney(cells.high, "High"),
    flexibility: parseFlexibility(cells.flexibility),
    pcsPerSet: parsePcs(cells.pcsPerSet),
    storageUsd: parseStorage(cells.storageUsd),
  };
  const problems = Object.values(parsed)
    .map((p) => p.error)
    .filter((e): e is string => !!e);
  if (problems.length) return { error: problems.join("; ") };

  const row: PriceSheetRow = { line, sku };
  for (const [key, p] of Object.entries(parsed) as [ImportField, Parsed<number | string>][]) {
    if (p.value !== undefined) (row as unknown as Record<string, unknown>)[key] = p.value;
  }
  return { row };
}

/** Low ≤ Ideal ≤ High over whichever of the three are set. */
export function pricesInOrder(p: { low: number | null; ideal: number | null; high: number | null }): boolean {
  const set = [p.low, p.ideal, p.high].filter((v): v is number => v !== null);
  return set.every((v, i) => i === 0 || set[i - 1] <= v);
}

/**
 * Reads a sheet (array of rows) into import rows. Finds the header row in the first 20 rows by
 * its SKU column, so a title line or two above the table is fine. Rows with a bad value are
 * reported in `errors` and left out of `rows` entirely, never half-imported.
 *
 * `blankClears` is for a file from the page's Export, which holds every current value: there a
 * blank cell under a column the file has means "empty it", not "keep it".
 */
export function parsePriceListMatrix(
  matrix: unknown[][],
  { blankClears = false }: { blankClears?: boolean } = {}
): {
  rows: PriceSheetRow[];
  errors: PriceSheetIssue[];
  warnings: PriceSheetIssue[];
  columns: ImportField[];
  headerFound: boolean;
} {
  const errors: PriceSheetIssue[] = [];
  const warnings: PriceSheetIssue[] = [];
  const byAlias = new Map<string, ImportColumn["key"]>();
  for (const c of IMPORT_COLUMNS) for (const a of [c.header, ...c.aliases]) byAlias.set(normalize(a), c.key);

  let headerIdx = -1;
  const colIndex = new Map<ImportColumn["key"], number>();
  for (let i = 0; i < Math.min(matrix.length, 20); i++) {
    const cells = matrix[i] ?? [];
    const found = new Map<ImportColumn["key"], number>();
    cells.forEach((cell, j) => {
      const key = byAlias.get(normalize(cell));
      if (key && !found.has(key)) found.set(key, j);
    });
    if (found.has("sku")) {
      headerIdx = i;
      for (const [k, v] of found) colIndex.set(k, v);
      break;
    }
  }
  if (headerIdx === -1) return { rows: [], errors, warnings, columns: [], headerFound: false };

  const columns = IMPORT_COLUMNS.map((c) => c.key).filter((k): k is ImportField => k !== "sku" && colIndex.has(k));
  const cell = (r: unknown[], key: ImportColumn["key"]) => {
    if (!colIndex.has(key)) return undefined;
    const v = r[colIndex.get(key)!];
    return blankClears && key !== "sku" && !cellText(v) ? CLEAR_WORD : v;
  };

  const bySku = new Map<string, PriceSheetRow>();
  for (let i = headerIdx + 1; i < matrix.length; i++) {
    const r = matrix[i] ?? [];
    const line = i + 1;
    const sku = cellText(cell(r, "sku"));
    if (!sku) {
      // Only our own columns count, so the legend beside the template's table never trips this.
      if ([...colIndex.values()].some((j) => cellText(r[j]))) {
        warnings.push({ line, sku: null, message: "No SKU, row skipped" });
      }
      continue;
    }
    if (sku.length > 80 || /\s{2,}|[\t\n]/.test(sku)) {
      errors.push({ line, sku, message: "SKU looks malformed" });
      continue;
    }

    const result = parseRowCells(line, sku, {
      low: cell(r, "low"),
      ideal: cell(r, "ideal"),
      high: cell(r, "high"),
      flexibility: cell(r, "flexibility"),
      pcsPerSet: cell(r, "pcsPerSet"),
      storageUsd: cell(r, "storageUsd"),
    });
    if ("error" in result) {
      errors.push({ line, sku, message: result.error });
      continue;
    }
    const row = result.row;
    if (bySku.has(sku)) {
      warnings.push({ line, sku, message: `Listed again (first on row ${bySku.get(sku)!.line}); this row is used` });
    }
    bySku.set(sku, row);
    if (bySku.size > MAX_IMPORT_ROWS) break;
  }

  return { rows: [...bySku.values()], errors, warnings, columns, headerFound: true };
}
