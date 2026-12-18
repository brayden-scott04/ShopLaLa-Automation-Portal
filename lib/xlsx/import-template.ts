import ExcelJS from "exceljs";
import { addExportMarker, type ExportMarker } from "@/lib/xlsx/export-marker";

/**
 * Shared builder for the "Download template" workbooks of pages whose upload reads a plain table
 * (Products, FBA Fee Tracker, Listing Score, Master List, Price Change Plans, PPC Top Up).
 * Each page describes its columns in lib/xlsx/import-templates.ts; this file only lays them out.
 *
 * Layout of the first sheet, the one staff fill in:
 * - Row 1 is the header, exactly as the page's parser expects it (no "*" or other decoration,
 *   since some parsers match header text exactly). Required columns are dark green.
 * - Below it, empty rows with the column's hint on click, dropdowns and number formats.
 * - A guide sits beside the table, one empty column to the right, starting on row 2 so the header
 *   row holds only real headers. Every parser reads only its own columns, so the guide is ignored.
 *
 * Pages whose upload reads only the first sheet also get "Example" and "Instructions" sheets.
 * Pages whose upload scans every sheet (`singleSheet`) must not: an extra sheet would be read as
 * data, so their example sits in the guide instead.
 *
 * The same layout serves the page's Export (lib/xlsx/exports.ts): `prefill` holds the current
 * data, `marker` marks the file as an export, and an empty `example` drops the Example sheet.
 */

export interface TemplateColumn {
  header: string;
  required?: boolean;
  /** What to enter. Shown in the guide, as a cell note on the header, and as a hint on each cell. */
  note: string;
  width: number;
  /** Excel number format for the input cells. "@" keeps SKUs like 00123 as text. */
  numFmt?: string;
  /** Dropdown values. Typing something else is still allowed (the parser reports it). */
  list?: string[];
  /** Shown for reference only (grey); the import never reads it. Keep these after the real columns. */
  readOnly?: boolean;
}

export interface TemplateSpec {
  /** Big title on the Instructions sheet, e.g. "Products: import factory prices". */
  title: string;
  sheetName: string;
  columns: TemplateColumn[];
  /** Short line for the top of the guide. */
  intro: string;
  /** Where the upload button is and what to click, one step per entry. */
  steps: string[];
  rules: [string, string][];
  /** Filled-in rows, in column order. */
  example: (string | number | null)[][];
  /** Optional extra guide sections, e.g. what each Tier code means. */
  sections?: { title: string; rows: [string, string][] }[];
  /** Rows already filled in on the input sheet (PPC's 144 time slots, or an export's data). */
  prefill?: (string | number | null)[][];
  /** Marks the workbook as an export of the page (see lib/xlsx/export-marker.ts). */
  marker?: ExportMarker;
  /** The upload reads every sheet: keep everything on one sheet. */
  singleSheet?: boolean;
  formattedRows?: number;
}

const GREEN_DARK = "FF2F5233";
const GREEN = "FF4A6B4F";
const GREEN_LIGHT = "FFE5EDE6";
const EXAMPLE_FILL = "FFFFF8E1";
const BORDER = "FFD0D7D1";
const WHITE = "FFFFFFFF";
const GREY = "FF8A8F8B";
const GREY_TEXT = "FF6B706C";

const fill = (argb: string) => ({ type: "pattern" as const, pattern: "solid" as const, fgColor: { argb } });

function styleHeader(ws: ExcelJS.Worksheet, columns: TemplateColumn[]) {
  const header = ws.getRow(1);
  header.height = 22;
  columns.forEach((c, i) => {
    const cell = header.getCell(i + 1);
    cell.value = c.header;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = fill(c.readOnly ? GREY : c.required ? GREEN_DARK : GREEN);
    cell.alignment = { vertical: "middle" };
    cell.note = `${requiredLabel(c)}. ${c.note}`;
  });
}

const requiredLabel = (c: TemplateColumn) =>
  c.readOnly ? "For reference only, not read on import" : c.required ? "Required" : "Optional";

export async function buildImportTemplate(spec: TemplateSpec): Promise<ArrayBuffer> {
  const { columns } = spec;
  const wb = new ExcelJS.Workbook();
  wb.creator = "LaLaGreen Automation Portal";

  // ── Sheet 1: the table to fill in, guide on the right ──
  const ws = wb.addWorksheet(spec.sheetName, { views: [{ state: "frozen", ySplit: 1 }] });
  const L = columns.length + 2; // first guide column, after one empty spacer column
  const guideWidths = [24, 64, Math.max(16, ...columns.map((c) => Math.min(c.width, 26)))];
  ws.columns = [
    ...columns.map((c) => ({ width: c.width })),
    { width: 3 },
    ...guideWidths.map((width) => ({ width })),
    // Extra columns so the single-sheet example table (one column per template column) fits.
    ...columns.slice(3).map((c) => ({ width: Math.min(c.width, 26) })),
  ];
  styleHeader(ws, columns);

  const formatted = Math.max(spec.formattedRows ?? 500, (spec.prefill?.length ?? 0) + 50);
  for (let r = 2; r <= formatted + 1; r++) {
    const row = ws.getRow(r);
    columns.forEach((c, i) => {
      const cell = row.getCell(i + 1);
      if (c.numFmt) cell.numFmt = c.numFmt;
      const hint = {
        showInputMessage: true,
        promptTitle: c.header.slice(0, 32),
        prompt: `${requiredLabel(c)}. ${c.note}`.slice(0, 255),
      };
      cell.dataValidation = c.list
        ? {
            type: "list",
            allowBlank: true,
            formulae: [`"${c.list.join(",")}"`],
            showErrorMessage: true,
            errorStyle: "warning", // warns but still lets the value in; the upload's preview explains it
            errorTitle: c.header.slice(0, 32),
            error: `Usually one of: ${c.list.join(", ")}.`,
            ...hint,
          }
        : // Always-true rule: restricts nothing, it only shows the hint when the cell is selected.
          { type: "custom", allowBlank: true, formulae: ["TRUE"], ...hint };
    });
  }
  spec.prefill?.forEach((values, i) => {
    const row = ws.getRow(i + 2);
    values.forEach((v, j) => {
      const cell = row.getCell(j + 1);
      if (v !== null && v !== "") cell.value = v;
      if (columns[j]?.readOnly) cell.font = { color: { argb: GREY_TEXT } };
    });
  });
  if (spec.marker) addExportMarker(wb, spec.marker);

  // Guide, written cell by cell from row 2 so it never touches the header row or the table.
  let line = 2;
  const title = (text: string, span = 3) => {
    const r = ws.getRow(line++);
    ws.mergeCells(r.number, L, r.number, L + Math.max(span, 3) - 1);
    const cell = r.getCell(L);
    cell.value = text;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = fill(GREEN_DARK);
    cell.alignment = { vertical: "middle", wrapText: true };
    r.height = 22;
  };
  const guideRow = (cells: (string | number | null)[], opts: { bold?: boolean; fillArgb?: string; head?: boolean } = {}) => {
    const r = ws.getRow(line++);
    let longest = 1;
    cells.forEach((v, i) => {
      const cell = r.getCell(L + i);
      if (v !== null && v !== "") cell.value = v;
      cell.alignment = { vertical: "top", wrapText: true, horizontal: "left" };
      cell.border = { bottom: { style: "thin", color: { argb: BORDER } } };
      if (opts.head) {
        cell.font = { bold: true };
        cell.fill = fill(GREEN_LIGHT);
      } else if (i === 0 && opts.bold !== false) cell.font = { bold: true };
      if (opts.fillArgb) cell.fill = fill(opts.fillArgb);
      const width = i < 3 ? guideWidths[i] : 22;
      const text = String(v ?? "");
      longest = Math.max(longest, ...text.split("\n").map((part) => Math.ceil((part.length || 1) / (width * 1.1))), text.split("\n").length);
    });
    r.height = Math.max(15, 15 * longest);
  };

  title(`HOW TO FILL THIS IN. ${spec.intro}`);
  guideRow(["Column", "What to enter", "Required?"], { head: true });
  for (const c of columns) {
    guideRow([c.header, c.note, requiredLabel(c)], { fillArgb: undefined });
    if (c.required) ws.getRow(line - 1).getCell(L + 2).font = { bold: true, color: { argb: GREEN_DARK } };
  }
  line++;
  for (const s of spec.sections ?? []) {
    title(s.title);
    for (const [label, text] of s.rows) guideRow([label, text]);
    line++;
  }
  title("RULES WHEN YOU UPLOAD");
  for (const [label, text] of spec.rules) guideRow([label, text]);
  line++;
  title("HOW TO UPLOAD");
  spec.steps.forEach((s, i) => guideRow([`${i + 1}.`, s]));
  line++;

  if (spec.singleSheet) {
    if (!spec.example.length) return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
    title("EXAMPLE: what filled-in rows look like (copy the style into the table on the left)", columns.length);
    guideRow(columns.map((c) => c.header), { head: true });
    for (const values of spec.example) guideRow(values, { bold: false, fillArgb: EXAMPLE_FILL });
    return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
  }

  // ── Sheet 2: a filled-in example (never read: the upload reads only the first sheet) ──
  if (spec.example.length) addExampleSheet(wb, spec);

  addInstructionsSheet(wb, spec);
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

function addExampleSheet(wb: ExcelJS.Workbook, spec: TemplateSpec) {
  const { columns } = spec;
  const ex = wb.addWorksheet("Example", { views: [{ state: "frozen", ySplit: 1 }] });
  ex.columns = [...columns.map((c) => ({ width: c.width })), { width: 3 }, { width: 50 }];
  styleHeader(ex, columns);
  for (const values of spec.example) {
    const r = ex.addRow(values.map((v) => (v === null ? "" : v)));
    columns.forEach((c, i) => {
      const cell = r.getCell(i + 1);
      cell.fill = fill(EXAMPLE_FILL);
      cell.alignment = { vertical: "top", wrapText: true };
      if (c.numFmt && c.numFmt !== "@") cell.numFmt = c.numFmt;
    });
  }
  const note = ex.getRow(1).getCell(columns.length + 2);
  note.value = `This sheet is only an example and is never imported. Fill in the "${spec.sheetName}" sheet (the first tab).`;
  note.font = { italic: true, color: { argb: "FF8A8F8B" } };
  note.alignment = { wrapText: true, vertical: "top" };
  note.fill = fill(GREEN_LIGHT);
  ex.mergeCells(1, columns.length + 2, 3, columns.length + 2);
}

/** Sheet 3: the guidance as a page of its own. */
function addInstructionsSheet(wb: ExcelJS.Workbook, spec: TemplateSpec) {
  const { columns } = spec;
  const help = wb.addWorksheet("Instructions");
  help.columns = [{ width: 26 }, { width: 80 }, { width: 14 }];
  const sectionRows: number[] = [];
  const add = (cells: (string | number)[], section = false) => {
    const r = help.addRow(cells);
    if (section) sectionRows.push(r.number);
    return r;
  };
  add([spec.title]).font = { bold: true, size: 14 };
  add([spec.intro]);
  add([]);
  add(["How to upload"], true);
  spec.steps.forEach((s, i) => add([`${i + 1}.`, s]));
  add([]);
  add(["Column", "What to enter", "Required?"], true);
  for (const c of columns) add([c.header, c.note, requiredLabel(c)]);
  for (const s of spec.sections ?? []) {
    add([]);
    add([s.title], true);
    for (const [label, text] of s.rows) add([label, text]);
  }
  add([]);
  add(["Rules"], true);
  for (const [label, text] of spec.rules) add([label, text]);

  help.eachRow((row) => {
    row.alignment = { vertical: "top", wrapText: true, horizontal: "left" };
  });
  for (const n of sectionRows) {
    const r = help.getRow(n);
    r.font = { bold: true };
    for (let i = 1; i <= 3; i++) r.getCell(i).fill = fill(GREEN_LIGHT);
  }
}
