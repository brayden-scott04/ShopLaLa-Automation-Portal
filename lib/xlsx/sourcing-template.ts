import ExcelJS from "exceljs";
import {
  DEFAULT_PRIORITY,
  SOURCING_ID_HEADER,
  SOURCING_IMPORT_COLUMNS,
  SOURCING_STAGE_HEADER,
  SOURCING_TEMPLATE_SHEET,
} from "@/lib/sourcing-import";
import { addExportMarker, type ExportMarker } from "@/lib/xlsx/export-marker";

/** Rows given the hints, dropdown and wrapping. More can still be typed below. */
const FORMATTED_ROWS = 300;

const GREEN_DARK = "FF2F5233";
const GREEN = "FF4A6B4F";
const GREEN_LIGHT = "FFE5EDE6";
const GREY = "FF8A8F8B";
const WHITE = "FFFFFFFF";
const EXAMPLE_FILL = "FFFFF8E1";
const GREY_TEXT = "FF6B706C";

const PRIORITY_HELP: [number, string][] = [
  [1, "Highest. Needed urgently, source first."],
  [2, "High."],
  [3, "Normal (used when the cell is blank)."],
  [4, "Low."],
  [5, "Lowest. Whenever there is time."],
];

const RULES: [string, string][] = [
  ["One request per row", "Each row becomes one new request in To source. Start at row 2 and keep the header row as it is."],
  ["Required (*)", "Product Name, Requirements and at least one Amazon link. A row missing any of them is skipped, and the preview tells you why."],
  ["Links", "Must start with http:// or https://. Anything typed after the link, separated by a space, is saved as its note."],
  ["Reference images", "Can't go in Excel. Import the row with a link, then add the image from Edit on the Sourcing page."],
  ["Duplicates", "A row with the same name and requirements as a request already in To source or Sourced (or an earlier row in this file) is skipped."],
  ["Nothing is changed or deleted", "Importing only adds new requests. Existing requests stay as they are."],
];

/** The rules for a file from the page's Export, which the import treats as the new truth. */
const EXPORT_RULES: [string, string][] = [
  ["This file is the truth", "Importing it makes New products match the file: changed rows are saved, new rows are added, deleted rows are deleted."],
  ["Portal ID", "Links a row to its product. Don't change it or copy it to another row. Leave it blank on a new row."],
  ["Deleted row", "Deletes that product, with its factories, quotes and photos. History is never touched."],
  ["Added since export", "Products added on the page after this file was exported are kept, even though they aren't in the file."],
  ["Required (*)", "New rows need Product Name, Requirements and an Amazon link. Existing rows only need Product Name."],
  ["Links", "Must start with http:// or https://. Anything typed after the link, separated by a space, is saved as its note. Several links can share a cell, one per line."],
  ["Stage", "For reference only. Changing it does nothing; archive and restore from the page."],
];

/** One exported product: SOURCING_IMPORT_COLUMNS values by key, plus its stage label and id. */
export type SourcingExportRow = Record<string, string | number> & { stage: string; id: string };

export interface SourcingExport {
  rows: SourcingExportRow[];
  marker: ExportMarker;
}

/** Beside the import columns in an export: the stage (reference only) and the Portal ID. */
const EXPORT_COLUMNS = [
  { key: "stage", header: SOURCING_STAGE_HEADER, width: 12, note: "To source or Sourced. For reference only." },
  {
    key: "id",
    header: SOURCING_ID_HEADER,
    width: 38,
    note: "Links the row to its product. Don't change or copy it. Leave blank on a new row.",
  },
];

/** Filled-in rows for the "Example" sheet, in SOURCING_IMPORT_COLUMNS order. */
const EXAMPLE_ROWS: Record<string, string | number>[] = [
  {
    name: "Hanging planter, 3-pack",
    description: "Coco liner, black metal frame\nSizes 10 / 12 / 14 inch\n3 per set, chain included",
    link1: "https://www.amazon.com/dp/B0EXAMPLE1 similar style",
    link2: "https://www.amazon.com/dp/B0EXAMPLE2 colour we want",
    link3: "",
    sku: "PH40X2-122019",
    priority: 1,
  },
  {
    name: "Window box planter",
    description: "Wood, 24 inch long, drainage holes, 2 per set",
    link1: "https://www.amazon.com/dp/B0EXAMPLE3",
    link2: "",
    link3: "",
    sku: "",
    priority: "",
  },
  {
    name: "Rail planter, large",
    description: "Fits 2 to 6 inch railing, plastic, white and grey",
    link1: "https://www.amazon.com/dp/B0EXAMPLE4 bigger size\nhttps://www.amazon.com/dp/B0EXAMPLE5 bracket style",
    link2: "",
    link3: "",
    sku: "RP24-W, RP24-G",
    priority: 4,
  },
];

const fill = (argb: string) => ({ type: "pattern" as const, pattern: "solid" as const, fgColor: { argb } });

function headerLabel(c: (typeof SOURCING_IMPORT_COLUMNS)[number]) {
  return c.required ? `${c.header} *` : c.header;
}

function styleHeader(ws: ExcelJS.Worksheet) {
  const header = ws.getRow(1);
  header.height = 22;
  SOURCING_IMPORT_COLUMNS.forEach((c, i) => {
    const cell = header.getCell(i + 1);
    cell.value = headerLabel(c);
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = fill(c.required ? GREEN_DARK : GREEN);
    cell.alignment = { vertical: "middle" };
    cell.note = c.note;
  });
}

/**
 * The workbook "Import from Excel" reads back. Three sheets:
 * - "Product Requests": the table to fill in (A–G), with a legend beside it (I–K) that the
 *   parser ignores because it only reads the columns it knows.
 * - "Example": the same table filled in, to copy from. Never imported (the parser reads the
 *   "Product Requests" sheet first).
 * - "Instructions": the guidance as a page of its own.
 * Built from SOURCING_IMPORT_COLUMNS, the list the parser uses, so the two always agree.
 */
export async function buildSourcingTemplate(exported?: SourcingExport): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "LaLaGreen Automation Portal";
  const rules = exported ? EXPORT_RULES : RULES;
  const extra = exported ? EXPORT_COLUMNS : [];

  // ── Sheet 1: the table to fill in, legend on the right ──
  const ws = wb.addWorksheet(SOURCING_TEMPLATE_SHEET, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [
    ...SOURCING_IMPORT_COLUMNS.map((c) => ({ key: c.key, width: c.width })),
    ...extra.map((c) => ({ key: c.key, width: c.width })),
    { key: "gap", width: 3 },
    { key: "legendLabel", width: 24 },
    { key: "legendText", width: 70 },
    { key: "legendExample", width: 34 },
  ];
  styleHeader(ws);
  extra.forEach((c, i) => {
    const cell = ws.getRow(1).getCell(SOURCING_IMPORT_COLUMNS.length + i + 1);
    cell.value = c.header;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = fill(GREY);
    cell.alignment = { vertical: "middle" };
    cell.note = c.note;
  });

  const col = (key: string) => SOURCING_IMPORT_COLUMNS.findIndex((c) => c.key === key) + 1;
  const prompt = (title: string, text: string) => ({
    showInputMessage: true,
    promptTitle: title.slice(0, 32),
    prompt: text.slice(0, 255),
  });
  const formatted = Math.max(FORMATTED_ROWS, (exported?.rows.length ?? 0) + 50);
  for (let r = 2; r <= formatted + 1; r++) {
    const row = ws.getRow(r);
    for (const c of SOURCING_IMPORT_COLUMNS) {
      const cell = row.getCell(col(c.key));
      cell.alignment = { vertical: "top", wrapText: true };
      if (c.key === "priority") {
        cell.dataValidation = {
          type: "list",
          allowBlank: true,
          formulae: ['"1,2,3,4,5"'],
          showErrorMessage: true,
          errorTitle: "Priority",
          error: "Pick 1 (highest) to 5 (lowest), or leave blank for 3.",
          ...prompt("Priority", c.note),
        };
      } else {
        // Always-true rule: it restricts nothing, it only shows the hint when the cell is selected.
        cell.dataValidation = { type: "custom", allowBlank: true, formulae: ["TRUE"], ...prompt(c.header, c.note) };
      }
    }
    row.getCell(col("sku")).numFmt = "@"; // keep SKUs like 00123 as text
  }
  exported?.rows.forEach((data, i) => {
    const row = ws.getRow(i + 2);
    [...SOURCING_IMPORT_COLUMNS, ...extra].forEach((c, j) => {
      const v = data[c.key];
      const cell = row.getCell(j + 1);
      if (v !== undefined && v !== "") cell.value = v;
      if (j >= SOURCING_IMPORT_COLUMNS.length) cell.font = { color: { argb: GREY_TEXT } };
    });
    const lines = Math.max(...SOURCING_IMPORT_COLUMNS.map((c) => String(data[c.key] ?? "").split("\n").length));
    if (lines > 1) row.height = 15 * Math.min(lines, 8);
  });

  // Legend, written cell by cell into I:K (K:M in an export) so it never touches the table's columns.
  const L = SOURCING_IMPORT_COLUMNS.length + extra.length + 2;
  let line = 1;
  const legendTitle = (text: string) => {
    const r = ws.getRow(line++);
    ws.mergeCells(r.number, L, r.number, L + 2);
    const cell = r.getCell(L);
    cell.value = text;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = fill(GREEN_DARK);
    cell.alignment = { vertical: "middle" };
    r.height = Math.max(r.height ?? 0, 22);
  };
  const legendRow = (label: string, text: string, example?: string | number) => {
    const r = ws.getRow(line++);
    const cells = [r.getCell(L), r.getCell(L + 1), r.getCell(L + 2)];
    cells[0].value = label;
    cells[0].font = { bold: true };
    cells[1].value = text;
    if (example !== undefined && example !== "") cells[2].value = example;
    for (const c of cells) {
      c.alignment = { vertical: "top", wrapText: true, horizontal: "left" };
      c.border = { bottom: { style: "thin", color: { argb: "FFD0D7D1" } } };
    }
    // Rough wrap estimate so long explanations aren't cut off (Excel won't auto-size wrapped rows on open).
    const longest = Math.max(Math.ceil(text.length / 75), Math.ceil(String(example ?? "").length / 34), 1);
    r.height = Math.max(r.height ?? 15, 15 * longest);
  };
  const blank = () => line++;

  legendTitle(
    exported
      ? "EXPORTED FROM THE PORTAL: edit, add or delete rows, then import this file on the Sourcing page."
      : "HOW TO FILL THIS IN: one product request per row, from row 2. Columns marked * are required."
  );
  {
    const r = ws.getRow(line++);
    ["Column", "What to enter", "Example"].forEach((t, i) => {
      const c = r.getCell(L + i);
      c.value = t;
      c.font = { bold: true };
      c.fill = fill(GREEN_LIGHT);
    });
  }
  for (const c of SOURCING_IMPORT_COLUMNS) legendRow(headerLabel(c), c.note, c.example);
  blank();
  legendTitle('PRIORITY: 1 is the most urgent. See the "Example" sheet for filled-in rows.');
  for (const [n, text] of PRIORITY_HELP) legendRow(String(n), text);
  blank();
  legendTitle("RULES WHEN YOU UPLOAD");
  for (const [label, text] of rules) legendRow(label, text);

  // ── Sheet 2: a filled-in example (an export's own rows already show the way) ──
  if (!exported) addExampleSheet(wb);
  addInstructionsSheet(wb, rules, !!exported);
  if (exported) addExportMarker(wb, exported.marker);

  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

function addExampleSheet(wb: ExcelJS.Workbook) {
  const ex = wb.addWorksheet("Example", { views: [{ state: "frozen", ySplit: 1 }] });
  ex.columns = SOURCING_IMPORT_COLUMNS.map((c) => ({ key: c.key, width: c.width }));
  styleHeader(ex);
  for (const data of EXAMPLE_ROWS) {
    const r = ex.addRow(SOURCING_IMPORT_COLUMNS.map((c) => data[c.key] ?? ""));
    r.eachCell({ includeEmpty: true }, (cell) => {
      cell.alignment = { vertical: "top", wrapText: true };
      cell.fill = fill(EXAMPLE_FILL);
    });
    const lines = Math.max(...SOURCING_IMPORT_COLUMNS.map((c) => String(data[c.key] ?? "").split("\n").length));
    r.height = 16 * Math.max(lines, 2);
  }
  // The note sits beside the table (not under it), so the parser never mistakes it for a row.
  const noteCol = SOURCING_IMPORT_COLUMNS.length + 2;
  ex.getColumn(noteCol).width = 48;
  const note = ex.getRow(1).getCell(noteCol);
  note.value =
    `This sheet is only an example and is never imported. Fill in the "${SOURCING_TEMPLATE_SHEET}" sheet.\n\n` +
    `• Row 2 has two links, each with a note after it.\n` +
    `• Row 3 leaves Reference SKU and Priority blank: saved as "/" and ${DEFAULT_PRIORITY}.\n` +
    `• Row 4 puts two links in one cell, one per line (Alt+Enter).`;
  note.font = { italic: true, color: { argb: GREY } };
  note.alignment = { wrapText: true, vertical: "top" };
  note.fill = fill(GREEN_LIGHT);
  ex.mergeCells(1, noteCol, 4, noteCol);
}

/** Sheet 3: the same guidance as a page of its own. */
function addInstructionsSheet(wb: ExcelJS.Workbook, rules: [string, string][], exported: boolean) {
  const help = wb.addWorksheet("Instructions");
  help.columns = [{ width: 24 }, { width: 72 }, { width: 34 }];
  const sectionRows: number[] = [];
  const add = (cells: (string | number)[], section = false) => {
    const r = help.addRow(cells);
    if (section) sectionRows.push(r.number);
    return r;
  };
  add([exported ? "Sourcing: exported product requests" : "Sourcing: import product requests"]).font = { bold: true, size: 14 };
  add([]);
  add(["How it works"], true);
  if (exported) {
    add(["1.", `Edit the "${SOURCING_TEMPLATE_SHEET}" sheet: change values, add rows, delete rows. Keep the header row and the Portal ID column as they are.`]);
    add(["2.", "On Supply Chain → Sourcing, click Import from Excel and upload this file."]);
    add(["3.", "Check the preview (to add / to update / to delete / skipped), then confirm."]);
  } else {
    add(["1.", `Fill in the "${SOURCING_TEMPLATE_SHEET}" sheet, one product request per row. Keep the header row as it is.`]);
    add(["2.", 'Look at the "Example" sheet if you are unsure what goes where.']);
    add(["3.", "On Supply Chain → Sourcing, click Import from Excel and upload this file."]);
    add(["4.", "Check the preview (to add / duplicates / skipped), then click Import. The requests appear in To source."]);
  }
  add([]);
  add(["Columns", "What to enter", "Example"], true);
  for (const c of SOURCING_IMPORT_COLUMNS) add([headerLabel(c), c.note, c.example]);
  add([]);
  add(["Priority", "Meaning"], true);
  for (const [n, text] of PRIORITY_HELP) add([String(n), text]);
  add([]);
  add(["Rules"], true);
  for (const [label, text] of rules) add([label, text]);

  help.eachRow((row) => {
    row.alignment = { vertical: "top", wrapText: true, horizontal: "left" };
  });
  for (const n of sectionRows) {
    const r = help.getRow(n);
    r.font = { bold: true };
    for (let i = 1; i <= 3; i++) r.getCell(i).fill = fill(GREEN_LIGHT);
  }
}
