import ExcelJS from "exceljs";
import type { WorkBook } from "xlsx";
import * as XLSX from "xlsx";
import { NAV_GROUPS } from "@/lib/nav";
import { type AccessLevel, type Role, type Section, type StoredAccess, ROLE_LABELS, personalLevel } from "@/lib/roles";
import { addExportMarker, isMarkerSheet } from "@/lib/xlsx/export-marker";

/**
 * The Manage Users "Export access" workbook and its parser. One row per account: Username, Role,
 * then one column per gated page holding "Edit", "View" or blank (no access). The export marker
 * (lib/xlsx/export-marker.ts) lists every exported username, so an import can tell a user removed
 * from the file (delete them) from one created after the export (leave them alone).
 *
 * Plain server module: the export route and lib/actions/staff-access-import.ts both use it.
 */

export const STAFF_ACCESS_KIND = "staff-access";
export const STAFF_ACCESS_SHEET = "Access";

export interface AccessColumn {
  section: Section;
  id: string;
  /** "Market Ops: Products". Generated Excel output stays English, like every other export. */
  header: string;
  noViewOnly: boolean;
}

export const ACCESS_COLUMNS: AccessColumn[] = NAV_GROUPS.flatMap((group) =>
  group.items
    .filter((item) => !item.ungated)
    .map((item) => ({
      section: group.section,
      id: item.id,
      header: `${group.label}: ${item.name}`,
      noViewOnly: Boolean(item.noViewOnly),
    }))
);

const LEVEL_CELL: Record<AccessLevel, string> = { edit: "Edit", view: "View", none: "" };

export interface ExportedStaff {
  username: string;
  role: Role;
  access: StoredAccess;
}

const HEADER_FILL = "FF1F2937";
const GREY_TEXT = "FF9CA3AF";
const EDIT_FILL = "FFDCFCE7";
const VIEW_FILL = "FFFEF3C7";

export async function buildStaffAccessWorkbook(
  staff: ExportedStaff[],
  exportedBy: string
): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "LaLaGreen Automation Portal";

  const ws = wb.addWorksheet(STAFF_ACCESS_SHEET, { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }] });
  ws.columns = [
    { width: 20 },
    { width: 12 },
    ...ACCESS_COLUMNS.map((c) => ({ width: Math.max(12, Math.min(c.header.length + 2, 30)) })),
  ];

  const header = ws.getRow(1);
  ["Username", "Role", ...ACCESS_COLUMNS.map((c) => c.header)].forEach((text, i) => {
    const cell = header.getCell(i + 1);
    cell.value = text;
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: HEADER_FILL } };
    cell.alignment = { vertical: "middle", wrapText: true };
  });
  header.height = 42;

  staff.forEach((member, r) => {
    const row = ws.getRow(r + 2);
    const isAdmin = member.role === "admin";
    row.getCell(1).value = member.username;
    row.getCell(1).font = { bold: true };
    row.getCell(2).value = ROLE_LABELS[member.role];
    row.getCell(2).font = { color: { argb: GREY_TEXT } };
    ACCESS_COLUMNS.forEach((col, i) => {
      const cell = row.getCell(i + 3);
      const level = isAdmin ? "edit" : personalLevel(member.access, col.section, col.id);
      const shown = level === "view" && col.noViewOnly ? "edit" : level;
      if (shown !== "none") cell.value = LEVEL_CELL[shown];
      cell.alignment = { horizontal: "center" };
      if (isAdmin) {
        cell.font = { color: { argb: GREY_TEXT } };
      } else {
        if (shown !== "none") {
          cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: shown === "edit" ? EDIT_FILL : VIEW_FILL } };
        }
        const options = col.noViewOnly ? ["Edit"] : ["Edit", "View"];
        cell.dataValidation = {
          type: "list",
          allowBlank: true,
          formulae: [`"${options.join(",")}"`],
          showErrorMessage: true,
          errorStyle: "warning",
          errorTitle: "Access level",
          error: col.noViewOnly
            ? "Edit, or leave blank for no access. This page has no view-only level."
            : "Edit, View, or leave blank for no access.",
        };
      }
    });
  });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ACCESS_COLUMNS.length + 2 } };

  const guide = wb.addWorksheet("Instructions");
  guide.columns = [{ width: 110 }];
  [
    "Manage Users: exported access",
    "",
    `Exported ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC by ${exportedBy}.`,
    "",
    "Each row is one account. Each page column holds the person's access to that page:",
    "  Edit = can open and change the page.   View = opens read-only.   Blank = no access (the page is hidden).",
    "Pages marked as having no view-only level (Tasks) only take Edit or blank; View there counts as Edit.",
    "",
    "To apply your changes, go to Manage Users → Import access and upload this file. You'll see a preview first.",
    "",
    "Rules:",
    "  • Rows are matched by Username. Usernames can't be changed here; use the pencil icon on Manage Users.",
    "  • The Role column is for reference only and is not read on import. Change roles on Manage Users.",
    "  • Admin rows always have full access and are ignored on import.",
    "  • Deleting a row deletes that account. The preview lists every account that would be deleted and asks who",
    "    takes over the calendar events they created. Admin accounts and your own account are never deleted.",
    "  • Adding a row does not create an account. Create accounts on Manage Users, then export again.",
    "  • Accounts created after this export are left alone, and rows for accounts deleted or renamed since then are skipped.",
    "  • Don't rename the page column headers: they tell the import which page each column is.",
  ].forEach((line, i) => {
    const cell = guide.getCell(`A${i + 1}`);
    cell.value = line;
    if (i === 0) cell.font = { bold: true, size: 14 };
  });

  addExportMarker(wb, {
    kind: STAFF_ACCESS_KIND,
    exportedAt: new Date().toISOString(),
    exportedBy,
    keys: staff.map((s) => s.username),
  });
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

// ── Parsing ──────────────────────────────────────────────────────────────────

export interface ParsedAccessRow {
  line: number;
  username: string;
  /** Page levels by column; a missing entry means the cell couldn't be read (keep what's stored). */
  levels: Map<AccessColumn, AccessLevel>;
}

export type ParseIssue =
  | { kind: "unknownColumn"; header: string }
  | { kind: "missingColumn"; header: string }
  | { kind: "badCell"; line: number; username: string; header: string; value: string }
  | { kind: "viewAsEdit"; line: number; username: string; header: string }
  | { kind: "duplicate"; line: number; username: string };

export interface ParsedAccessSheet {
  workbook: WorkBook;
  rows: ParsedAccessRow[];
  issues: ParseIssue[];
  /** Pages with no column in the file; those levels are left as they are. */
  missing: AccessColumn[];
}

const norm = (v: unknown) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

function toLevel(raw: unknown): AccessLevel | null {
  const v = norm(raw);
  if (v === "" || v === "none" || v === "no" || v === "no access" || v === "-" || v === "0") return "none";
  if (v === "edit" || v === "e" || v === "yes" || v === "1") return "edit";
  if (v === "view" || v === "v" || v === "view only" || v === "read" || v === "read only") return "view";
  return null;
}

export type ReadResult = { data: ParsedAccessSheet; error: null } | { data: null; error: "read" | "noHeader" };

export function parseStaffAccessWorkbook(buffer: Buffer): ReadResult {
  let workbook: WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: "buffer" });
  } catch {
    return { data: null, error: "read" };
  }
  const name =
    workbook.SheetNames.find((n) => norm(n) === norm(STAFF_ACCESS_SHEET)) ??
    workbook.SheetNames.find((n) => !isMarkerSheet(n));
  if (!name) return { data: null, error: "noHeader" };
  const matrix = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: true, defval: null }) as unknown[][];

  const headerIndex = matrix.findIndex((row) => row?.some((c) => norm(c) === "username"));
  if (headerIndex < 0) return { data: null, error: "noHeader" };
  const header = matrix[headerIndex];
  const usernameCol = header.findIndex((c) => norm(c) === "username");

  const byHeader = new Map<string, AccessColumn>();
  for (const col of ACCESS_COLUMNS) {
    byHeader.set(norm(col.header), col);
    byHeader.set(norm(col.id), col);
  }
  const issues: ParseIssue[] = [];
  const columnAt = new Map<number, AccessColumn>();
  header.forEach((cell, i) => {
    if (i === usernameCol) return;
    const key = norm(cell);
    if (!key || key === "role") return;
    const col = byHeader.get(key);
    if (col && ![...columnAt.values()].includes(col)) columnAt.set(i, col);
    else if (!col) issues.push({ kind: "unknownColumn", header: String(cell) });
  });
  const missing = ACCESS_COLUMNS.filter((c) => ![...columnAt.values()].includes(c));
  for (const col of missing) issues.push({ kind: "missingColumn", header: col.header });

  const rows: ParsedAccessRow[] = [];
  const seen = new Set<string>();
  for (let r = headerIndex + 1; r < matrix.length; r++) {
    const row = matrix[r] ?? [];
    const username = norm(row[usernameCol]);
    if (!username) continue;
    const line = r + 1;
    if (seen.has(username)) {
      issues.push({ kind: "duplicate", line, username });
      continue;
    }
    seen.add(username);
    const levels = new Map<AccessColumn, AccessLevel>();
    for (const [i, col] of columnAt) {
      const level = toLevel(row[i]);
      if (level === null) {
        issues.push({ kind: "badCell", line, username, header: col.header, value: String(row[i]) });
        continue;
      }
      if (level === "view" && col.noViewOnly) {
        issues.push({ kind: "viewAsEdit", line, username, header: col.header });
        levels.set(col, "edit");
        continue;
      }
      levels.set(col, level);
    }
    rows.push({ line, username, levels });
  }
  return { data: { workbook, rows, issues, missing }, error: null };
}
