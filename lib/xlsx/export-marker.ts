import type ExcelJS from "exceljs";
import type { WorkBook } from "xlsx";

/**
 * Marks a workbook as "exported from the portal" so its import can treat the file as the new
 * truth. Lives in a very hidden sheet (Excel keeps it on save, and it can't be unhidden or
 * reordered from the normal UI), holding the page it came from, when, by whom, and the key of
 * every row the export contained.
 *
 * Only rows in that key list can be deleted by an import: a row someone removed from the file
 * was there to remove. A row added on the page after the export isn't in the list, so it's left
 * alone. A file without a marker (the blank template, or a sheet built by hand) never deletes.
 *
 * Parsers that read every sheet must skip this one (dataSheetNames).
 */

export const EXPORT_MARKER_SHEET = "_portal_export";

export interface ExportMarker {
  /** Export kind, e.g. "products". A file exported from one page is not an export for another. */
  kind: string;
  exportedAt: string;
  exportedBy: string;
  /** The row keys the export held (SKU, or the record id where names can change). */
  keys: string[];
}

export function addExportMarker(wb: ExcelJS.Workbook, marker: ExportMarker) {
  const ws = wb.addWorksheet(EXPORT_MARKER_SHEET, { state: "veryHidden" });
  ws.addRow(["kind", marker.kind]);
  ws.addRow(["exportedAt", marker.exportedAt]);
  ws.addRow(["exportedBy", marker.exportedBy]);
  ws.addRow(["keys", marker.keys.length]);
  for (const key of marker.keys) ws.addRow([String(key)]);
}

export function isMarkerSheet(name: string): boolean {
  return name === EXPORT_MARKER_SHEET;
}

/** Every sheet except the marker, in workbook order. */
export function dataSheetNames(wb: WorkBook): string[] {
  return wb.SheetNames.filter((n) => !isMarkerSheet(n));
}

/** The marker, if the workbook was exported from the page of this kind. */
export function readExportMarker(wb: WorkBook, kind: string): ExportMarker | null {
  const sheet = wb.Sheets[EXPORT_MARKER_SHEET];
  if (!sheet) return null;
  const cell = (addr: string) => {
    const v = sheet[addr]?.v;
    return v === undefined || v === null ? "" : String(v).trim();
  };
  if (cell("A1") !== "kind" || cell("B1") !== kind) return null;
  const count = Number(cell("B4"));
  const keys: string[] = [];
  for (let r = 5; r < 5 + (Number.isFinite(count) ? count : 0); r++) {
    const key = cell(`A${r}`);
    if (key) keys.push(key);
  }
  return { kind, exportedAt: cell("B2"), exportedBy: cell("B3"), keys };
}
