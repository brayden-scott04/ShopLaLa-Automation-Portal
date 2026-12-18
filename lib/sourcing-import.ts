/**
 * Excel format for Sourcing's "Import from Excel" and "Download template": one list of columns
 * shared by the template the page hands out and the parser that reads it back, so the two can't
 * drift apart.
 *
 * Kept out of lib/actions/sourcing.ts: a "use server" file must not export plain constants or
 * functions for client import (see CLAUDE.md → Server Actions).
 */
import { NAME_MAX, TEXT_MAX, type SourcingRef } from "@/lib/sourcing-constants";
import type { SyncInfo } from "@/lib/import-sync";

export type SourcingImportKey = "name" | "description" | "link1" | "link2" | "link3" | "sku" | "priority";

export interface SourcingImportColumn {
  key: SourcingImportKey;
  /** Header written to the template. */
  header: string;
  required: boolean;
  /** Other headers accepted on upload, compared lowercased with spaces/punctuation stripped. */
  aliases: string[];
  note: string;
  example: string | number;
  width: number;
}

export const SOURCING_IMPORT_COLUMNS: SourcingImportColumn[] = [
  {
    key: "name",
    header: "Product Name",
    required: true,
    aliases: ["name", "product", "productname", "subcategory", "subcategoryname", "产品", "产品名称", "品名", "名称"],
    note: `Required. A short name for what to find, e.g. the sub-category. Up to ${NAME_MAX} characters.`,
    example: "Hanging planter, 3-pack",
    width: 28,
  },
  {
    key: "description",
    header: "Requirements",
    required: true,
    aliases: ["requirement", "requirements", "description", "details", "需求", "要求", "产品需求", "描述"],
    note: "Required. What the supplier must match: material, colours, sizes, pieces per set, packaging. Press Alt+Enter for a new line inside the cell.",
    example: "Coco liner, black metal frame, 10 / 12 / 14 inch, 3 per set",
    width: 46,
  },
  {
    key: "link1",
    header: "Amazon Link 1",
    required: true,
    aliases: ["link", "link1", "amazonlink", "amazonlink1", "referencelink", "referencelink1", "reference", "references", "referencelinks", "参考链接", "参考链接1", "亚马逊链接", "亚马逊链接1", "链接", "链接1"],
    note: 'Required. A reference product link starting with http. You can add a short note after the link, separated by a space, e.g. "https://www.amazon.com/dp/B0… similar style, larger size".',
    example: "https://www.amazon.com/dp/B0EXAMPLE1 similar style",
    width: 40,
  },
  {
    key: "link2",
    header: "Amazon Link 2",
    required: false,
    aliases: ["link2", "amazonlink2", "referencelink2", "参考链接2", "亚马逊链接2", "链接2"],
    note: "Optional. Another reference link, same format as Link 1.",
    example: "https://www.amazon.com/dp/B0EXAMPLE2 colour we want",
    width: 32,
  },
  {
    key: "link3",
    header: "Amazon Link 3",
    required: false,
    aliases: ["link3", "amazonlink3", "referencelink3", "参考链接3", "亚马逊链接3", "链接3"],
    note: "Optional. A third reference link. Need more? Put several links in one cell, one per line (Alt+Enter).",
    example: "",
    width: 32,
  },
  {
    key: "sku",
    header: "Reference SKU",
    required: false,
    aliases: ["sku", "skus", "referencesku", "referenceskus", "参考sku", "参考"],
    note: 'Optional. Our existing SKU(s) this is related to. Separate several with commas. Leave blank if none (shown as "/").',
    example: "PH40X2-122019",
    width: 20,
  },
  {
    key: "priority",
    header: "Priority",
    required: false,
    aliases: ["priority", "prio", "优先级", "优先"],
    note: "Optional. 1 = highest, 5 = lowest. Leave blank for 3.",
    example: 2,
    width: 10,
  },
];

/**
 * Only in the page's Export (lib/xlsx/exports.ts): the product's id, so an edited row updates
 * that product and a removed one deletes it, and its stage, for reference (never read).
 */
export const SOURCING_ID_HEADER = "Portal ID";
export const SOURCING_STAGE_HEADER = "Stage";
const ID_ALIASES = [SOURCING_ID_HEADER, "id", "productid"];

export const SOURCING_TEMPLATE_SHEET = "Product Requests";
export const SOURCING_TEMPLATE_FILENAME = "sourcing-requests-template.xlsx";
export const SOURCING_MAX_IMPORT_ROWS = 500;
export const DEFAULT_PRIORITY = 3;

export interface SourcingSheetRow {
  /** 1-based spreadsheet row, for messages. */
  line: number;
  /** The Portal ID cell: an existing product to update. Null for a new request. */
  id: string | null;
  name: string;
  description: string;
  refs: SourcingRef[];
  sku: string;
  priority: number;
}

export interface SourcingSheetIssue {
  line: number;
  name: string | null;
  message: string;
}

export interface SourcingImportPreview {
  /** Requests that will be created. */
  rows: SourcingSheetRow[];
  /** Existing products (by Portal ID) whose name, requirements, links, SKU or priority change. */
  updates: SourcingSheetRow[];
  /** Rows with a Portal ID that match their product exactly. */
  unchanged: number;
  /** Whether the file was exported from the page, and what importing it deletes. */
  sync: SyncInfo;
  /** Rows that will be skipped because of a bad or missing value. */
  errors: SourcingSheetIssue[];
  /** Rows skipped because the same request (name + requirements) already exists or repeats in the file. */
  duplicates: SourcingSheetIssue[];
  /** Rows that import, with something worth knowing. */
  warnings: SourcingSheetIssue[];
}

/** Lowercase, letters and digits only (any script, so Chinese headers match too). */
export const normalizeHeader = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v).replace(/\r\n?/g, "\n").trim();
}

const URL_RE = /https?:\/\/[^\s，,；;]+/gi;

/**
 * Pulls every http(s) link out of one cell. Text after a link (up to the next link) becomes its
 * note; text before the first link is folded into that link's note. Returns null when the cell
 * has text but no link at all, so the row can be flagged rather than silently losing it.
 */
export function parseLinkCell(raw: unknown): SourcingRef[] | null {
  const text = cellText(raw);
  if (!text) return [];
  const matches = [...text.matchAll(URL_RE)];
  if (!matches.length) return null;
  const clean = (s: string) => s.replace(/^[\s\-–—:：,，;；|]+|[\s\-–—:：,，;；|]+$/g, "").replace(/\s+/g, " ");
  const lead = clean(text.slice(0, matches[0].index));
  return matches.map((m, i) => {
    const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
    const after = clean(text.slice(m.index! + m[0].length, end));
    const note = i === 0 && lead ? [lead, after].filter(Boolean).join(" ") : after;
    return { url: m[0].replace(/[).\]>]+$/, ""), note: note.slice(0, 200) };
  });
}

/** "2", 2, "2 - High", "P2" → 2. Blank → default. Anything else → error. */
function parsePriority(raw: unknown): { value?: number; error?: string } {
  const s = cellText(raw);
  if (!s) return { value: DEFAULT_PRIORITY };
  const m = s.match(/^p?\s*([1-5])(?:\.0+)?(?:\D.*)?$/i);
  if (!m) return { error: `Priority "${s}" must be a number from 1 (highest) to 5 (lowest)` };
  return { value: Number(m[1]) };
}

/** Same request = same name and requirements, ignoring case and spacing. */
export function requestKey(name: string, description: string): string {
  return `${normalizeHeader(name)}|${normalizeHeader(description)}`;
}

/**
 * Reads a sheet (array of rows) into new requests. Finds the header row in the first 20 rows by
 * its Product Name column, so a title line above the table is fine. A row with a bad value is
 * reported in `errors` and left out entirely, never half-imported.
 */
export function parseSourcingMatrix(matrix: unknown[][]): {
  rows: SourcingSheetRow[];
  errors: SourcingSheetIssue[];
  duplicates: SourcingSheetIssue[];
  warnings: SourcingSheetIssue[];
  /** Every Portal ID in the file, including rows skipped for an error, so none of them reads as deleted. */
  idsInFile: string[];
  headerFound: boolean;
} {
  type Key = SourcingImportKey | "id";
  const errors: SourcingSheetIssue[] = [];
  const warnings: SourcingSheetIssue[] = [];
  const duplicates: SourcingSheetIssue[] = [];
  const byAlias = new Map<string, Key>();
  for (const c of SOURCING_IMPORT_COLUMNS) for (const a of [c.header, ...c.aliases]) byAlias.set(normalizeHeader(a), c.key);
  for (const a of ID_ALIASES) byAlias.set(normalizeHeader(a), "id");

  let headerIdx = -1;
  const colIndex = new Map<Key, number>();
  for (let i = 0; i < Math.min(matrix.length, 20); i++) {
    const found = new Map<Key, number>();
    (matrix[i] ?? []).forEach((cell, j) => {
      const key = byAlias.get(normalizeHeader(cell));
      if (key && !found.has(key)) found.set(key, j);
    });
    if (found.has("name")) {
      headerIdx = i;
      for (const [k, v] of found) colIndex.set(k, v);
      break;
    }
  }
  if (headerIdx === -1) return { rows: [], errors, warnings, duplicates, idsInFile: [], headerFound: false };

  const cell = (r: unknown[], key: Key) => (colIndex.has(key) ? r[colIndex.get(key)!] : undefined);
  const seen = new Map<string, number>();
  const seenIds = new Map<string, number>();
  const rows: SourcingSheetRow[] = [];
  const idsInFile = new Set<string>();
  let added = 0;
  let capped = false;

  for (let i = headerIdx + 1; i < matrix.length; i++) {
    const r = matrix[i] ?? [];
    const line = i + 1;
    // Only our own columns count, so the legend beside the template's table never trips this.
    if (![...colIndex.values()].some((j) => cellText(r[j]))) continue;

    const id = cellText(cell(r, "id")) || null;
    if (id) idsInFile.add(id);
    // Past the cap only rows with a Portal ID are read: stopping part-way through an export's
    // existing rows would make the rest look deleted.
    if (!id && capped) continue;
    const name = cellText(cell(r, "name")).replace(/\s+/g, " ");
    const description = cellText(cell(r, "description"));
    const label = name || null;
    const problems: string[] = [];

    // An existing product (with a Portal ID) only needs a name, the same as editing it on the page.
    if (!name) problems.push("Product Name is empty");
    else if (name.length > NAME_MAX) problems.push(`Product Name is longer than ${NAME_MAX} characters`);
    if (!description && !id) problems.push("Requirements is empty");
    else if (description.length > TEXT_MAX) problems.push(`Requirements is longer than ${TEXT_MAX} characters`);

    const refs: SourcingRef[] = [];
    for (const [key, label] of [["link1", "Amazon Link 1"], ["link2", "Amazon Link 2"], ["link3", "Amazon Link 3"]] as const) {
      const parsed = parseLinkCell(cell(r, key));
      if (parsed === null) problems.push(`${label} has no link (it must start with http:// or https://)`);
      else refs.push(...parsed);
    }
    if (!refs.length && !id && !problems.some((p) => p.startsWith("Amazon Link"))) {
      problems.push("Add at least one Amazon link (a reference image can be added from Edit after importing, but the row needs a link)");
    }

    const priority = parsePriority(cell(r, "priority"));
    if (priority.error) problems.push(priority.error);

    const sku = cellText(cell(r, "sku")).replace(/\n+/g, ", ").slice(0, 500) || "/";

    if (problems.length) {
      errors.push({ line, name: label, message: problems.join("; ") });
      continue;
    }

    if (id) {
      if (seenIds.has(id)) {
        errors.push({
          line,
          name: label,
          message: `Same Portal ID as row ${seenIds.get(id)}. Clear the Portal ID cell to add this row as a new product`,
        });
        continue;
      }
      seenIds.set(id, line);
    } else {
      const key = requestKey(name, description);
      if (seen.has(key)) {
        duplicates.push({ line, name, message: `Same request as row ${seen.get(key)} in this file` });
        continue;
      }
      seen.set(key, line);
    }

    if (refs.length > 20) warnings.push({ line, name, message: "More than 20 links; only the first 20 are kept" });
    rows.push({ line, id, name, description, refs: refs.slice(0, 20), sku, priority: priority.value! });
    if (!id && ++added >= SOURCING_MAX_IMPORT_ROWS && !capped) {
      capped = true;
      warnings.push({ line, name: null, message: `Only the first ${SOURCING_MAX_IMPORT_ROWS} new requests are read; upload the rest in another file` });
    }
  }

  return { rows, errors, warnings, duplicates, idsInFile: [...idsInFile], headerFound: true };
}

/** A product's request fields as an export writes them, for the change check. */
export function sameRequest(
  a: Pick<SourcingSheetRow, "name" | "description" | "refs" | "sku" | "priority">,
  b: Pick<SourcingSheetRow, "name" | "description" | "refs" | "sku" | "priority">
): boolean {
  const refs = (r: SourcingRef[]) => JSON.stringify(r.map((x) => [x.url, x.note.trim()]));
  return (
    a.name.trim() === b.name.trim() &&
    a.description.replace(/\r\n?/g, "\n").trim() === b.description.replace(/\r\n?/g, "\n").trim() &&
    refs(a.refs) === refs(b.refs) &&
    (a.sku.trim() || "/") === (b.sku.trim() || "/") &&
    a.priority === b.priority
  );
}

/** One product's links as the export's three link cells; any beyond the third share the last cell. */
export function linkCells(refs: SourcingRef[]): [string, string, string] {
  const one = (r: SourcingRef) => (r.note ? `${r.url} ${r.note}` : r.url);
  return [refs[0] ? one(refs[0]) : "", refs[1] ? one(refs[1]) : "", refs.slice(2).map(one).join("\n")];
}
