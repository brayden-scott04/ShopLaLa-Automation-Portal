import ExcelJS from "exceljs";
import { FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS } from "@/lib/price-list";
import { CLEAR_WORD, IMPORT_COLUMNS, TEMPLATE_SHEET } from "@/lib/price-list-import";
import { addExportMarker, type ExportMarker } from "@/lib/xlsx/export-marker";

/** Rows given the dropdown, hints and number formats. More can still be typed below. */
const FORMATTED_ROWS = 1000;

const GREEN_DARK = "FF2F5233";
const GREEN = "FF4A6B4F";
const GREEN_LIGHT = "FFE5EDE6";
const WHITE = "FFFFFFFF";
const GREY = "FF8A8F8B";
const GREY_TEXT = "FF6B706C";

/** Background per Flexibility option in the legend, tightest to loosest. */
const FLEX_FILL: Record<(typeof FLEXIBILITY_OPTIONS)[number], string> = {
  Tight: "FFD9EAD3",
  Moderate: "FFFFF2CC",
  Flexible: "FFDDEBF7",
  Discontinue: "FFF4CCCC",
};

/** The hint Excel pops up when someone clicks into a Flexibility cell. Excel caps it at 255 characters. */
const FLEX_PROMPT =
  "Tight = stay near Ideal\nModerate = can move between Low and High\nFlexible = can sit at Low for promos / clearance\nDiscontinue = selling through last stock\nSee the legend on the right →";

const RULES: [string, string][] = [
  ["Blank cell", "Keeps whatever the portal already has. Fill in only what you want to set or change."],
  [`Type "${CLEAR_WORD}"`, "Empties that value in the portal."],
  ["Price order", "Low ≤ Ideal ≤ High. A row that breaks this is skipped, and the preview tells you which."],
  ["New SKU", "Added to the price list. Existing SKUs are updated."],
  ["Nothing is deleted", "SKUs you leave out of the file stay as they are."],
  ["One row per SKU", "If a SKU is listed twice, the last row is used."],
];

/** The same rules for a file from the page's Export, which the import treats as the new truth. */
const EXPORT_RULES: [string, string][] = [
  ["This file is the truth", "Importing it makes the price list match the file: changed cells are saved, new rows are added."],
  ["Blank cell", "Empties that value in the portal (the file already holds every current value)."],
  ["Deleted row", "Deletes that SKU's range from the price list. A Master List SKU still shows on the page, with no range."],
  ["Added since export", "SKUs added on the page after this file was exported are kept, even though they aren't in the file."],
  ["Price order", "Low ≤ Ideal ≤ High. A row that breaks this is skipped, and the preview tells you which."],
  ["Grey columns", "Product and Current Price are for reference only. Changing them does nothing."],
  ["One row per SKU", "If a SKU is listed twice, the last row is used."],
];

/** Shown after the import columns in an export, for reference. The parser ignores them. */
const READ_ONLY_COLUMNS = [
  { header: "Product", width: 40, note: "The product name from Amazon. For reference only." },
  { header: "Current Price (USD)", width: 18, note: "Amazon's current price. For reference only." },
];

export interface PriceListExport {
  /** One row per SKU: the IMPORT_COLUMNS values, then Product and Current Price. */
  rows: (string | number | null)[][];
  marker: ExportMarker;
}

/**
 * The workbook "Import from Excel" reads back. The table to fill in sits in columns A–G; a legend
 * explaining every column and each Flexibility option sits beside it (columns I–K), which the
 * parser ignores because it only reads the columns it knows. Built from IMPORT_COLUMNS, the list
 * the parser uses, so the two always agree. Served by app/api/price-list/template.
 *
 * With `exported`, it's the page's Export instead (lib/xlsx/exports.ts): the current ranges
 * filled in, two reference columns, export rules, and the export marker.
 */
export async function buildPriceListTemplate(exported?: PriceListExport): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "LaLaGreen Automation Portal";
  const rules = exported ? EXPORT_RULES : RULES;
  const extra = exported ? READ_ONLY_COLUMNS : [];

  // ── Sheet 1: the table to fill in, legend on the right ──
  const ws = wb.addWorksheet(TEMPLATE_SHEET, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [
    ...IMPORT_COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.width })),
    ...extra.map((c) => ({ header: c.header, width: c.width })),
    { key: "gap", width: 3 },
    { key: "legendLabel", width: 22 },
    { key: "legendText", width: 72 },
    { key: "legendExample", width: 16 },
  ];

  const header = ws.getRow(1);
  header.height = 22;
  IMPORT_COLUMNS.forEach((c, i) => {
    const cell = header.getCell(i + 1);
    cell.value = c.key === "sku" ? `${c.header} *` : c.header;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: c.key === "sku" ? GREEN_DARK : GREEN } };
    cell.alignment = { vertical: "middle" };
    cell.note = c.note;
  });
  extra.forEach((c, i) => {
    const cell = header.getCell(IMPORT_COLUMNS.length + i + 1);
    cell.value = c.header;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GREY } };
    cell.alignment = { vertical: "middle" };
    cell.note = c.note;
  });

  const col = (key: string) => IMPORT_COLUMNS.findIndex((c) => c.key === key) + 1;
  const prompt = (title: string, text: string) => ({
    showInputMessage: true,
    promptTitle: title.slice(0, 32),
    prompt: text.slice(0, 255),
  });
  const formatted = Math.max(FORMATTED_ROWS, (exported?.rows.length ?? 0) + 50);
  for (let r = 2; r <= formatted + 1; r++) {
    const row = ws.getRow(r);
    for (const c of IMPORT_COLUMNS) {
      const cell = row.getCell(col(c.key));
      if (c.key === "flexibility") {
        cell.dataValidation = {
          type: "list",
          allowBlank: true,
          formulae: [`"${[...FLEXIBILITY_OPTIONS, CLEAR_WORD].join(",")}"`],
          showErrorMessage: true,
          errorTitle: "Flexibility",
          error: `Pick one of ${FLEXIBILITY_OPTIONS.join(", ")}, or ${CLEAR_WORD}. See the legend on the right.`,
          ...prompt("Flexibility", FLEX_PROMPT),
        };
      } else {
        // Always-true rule: it restricts nothing, it's only there to show the hint when the cell is selected.
        cell.dataValidation = { type: "custom", allowBlank: true, formulae: ["TRUE"], ...prompt(c.header, c.note) };
      }
    }
    row.getCell(col("sku")).numFmt = "@"; // keep SKUs like 00123 as text
    for (const key of ["low", "ideal", "high"]) row.getCell(col(key)).numFmt = '"$"#,##0.00';
    row.getCell(col("storageUsd")).numFmt = '"$"#,##0.00##';
    row.getCell(col("pcsPerSet")).numFmt = "0";
  }
  exported?.rows.forEach((values, i) => {
    const row = ws.getRow(i + 2);
    values.forEach((v, j) => {
      const cell = row.getCell(j + 1);
      if (v !== null && v !== "") cell.value = v;
      if (j >= IMPORT_COLUMNS.length) {
        cell.font = { color: { argb: GREY_TEXT } };
        if (typeof v === "number") cell.numFmt = '"$"#,##0.00';
      }
    });
  });

  // Legend, written cell by cell into I:K so it never touches the table's columns.
  const L = IMPORT_COLUMNS.length + extra.length + 2; // first legend column (I, or K in an export)
  let line = 1;
  const legendTitle = (text: string) => {
    const r = ws.getRow(line++);
    ws.mergeCells(r.number, L, r.number, L + 2);
    const cell = r.getCell(L);
    cell.value = text;
    cell.font = { bold: true, color: { argb: WHITE } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GREEN_DARK } };
    cell.alignment = { vertical: "middle" };
    r.height = Math.max(r.height ?? 0, 22);
  };
  const legendRow = (label: string, text: string, example?: string | number, fill?: string) => {
    const r = ws.getRow(line++);
    const cells = [r.getCell(L), r.getCell(L + 1), r.getCell(L + 2)];
    cells[0].value = label;
    cells[0].font = { bold: true };
    cells[1].value = text;
    if (example !== undefined) cells[2].value = example;
    for (const c of cells) {
      c.alignment = { vertical: "top", wrapText: true, horizontal: "left" };
      c.border = { bottom: { style: "thin", color: { argb: "FFD0D7D1" } } };
      if (fill) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fill } };
    }
    // Rough wrap estimate so long explanations aren't cut off (Excel won't auto-size merged/wrapped rows on open).
    r.height = Math.max(r.height ?? 15, 15 * Math.ceil(text.length / 80));
  };
  const blank = () => line++;

  legendTitle(
    exported
      ? "EXPORTED FROM THE PORTAL: edit the rows, add or delete SKUs, then import this file on the Price List page."
      : "HOW TO FILL THIS IN: one SKU per row, starting at row 2. Only SKU (*) is required."
  );
  {
    const r = ws.getRow(line++);
    ["Column", "What to enter", "Example"].forEach((t, i) => {
      const c = r.getCell(L + i);
      c.value = t;
      c.font = { bold: true };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GREEN_LIGHT } };
    });
  }
  for (const c of IMPORT_COLUMNS) legendRow(c.key === "sku" ? `${c.header} *` : c.header, c.note, c.example);
  blank();

  legendTitle("WHICH FLEXIBILITY TO PICK: how far the price may move away from Ideal");
  for (const o of FLEXIBILITY_OPTIONS) legendRow(o, FLEXIBILITY_HELP[o], undefined, FLEX_FILL[o]);
  legendRow("(blank)", "Not decided yet. Leave it empty and set it later.");
  blank();

  legendTitle("RULES WHEN YOU UPLOAD");
  for (const [label, text] of rules) legendRow(label, text);

  // ── Sheet 2: the same guidance as a page of its own, for printing or reading first ──
  const help = wb.addWorksheet("Instructions");
  help.columns = [{ width: 22 }, { width: 72 }, { width: 16 }];
  const sectionRows: number[] = [];
  const add = (cells: (string | number)[], section = false) => {
    const r = help.addRow(cells);
    if (section) sectionRows.push(r.number);
    return r;
  };
  add([exported ? "Price List export" : "Price List import"]).font = { bold: true, size: 14 };
  add([]);
  add(["How it works"], true);
  add([
    "1.",
    exported
      ? `Edit the "${TEMPLATE_SHEET}" sheet: change values, add rows, delete rows. Keep the header row as it is.`
      : `Fill in the "${TEMPLATE_SHEET}" sheet, one SKU per row. Keep the header row as it is.`,
  ]);
  add(["2.", "On the Price List page, click Import from Excel and upload this file."]);
  add([
    "3.",
    exported
      ? "Check the preview (new / updated / deleted / unchanged / skipped), then confirm the import."
      : "Check the preview (new / updated / unchanged / skipped), then confirm the import.",
  ]);
  add([]);
  add(["Columns", "What to enter", "Example"], true);
  for (const c of IMPORT_COLUMNS) add([c.header, c.note, c.example]);
  add([]);
  add(["Flexibility", "Meaning"], true);
  for (const o of FLEXIBILITY_OPTIONS) {
    const r = add([o, FLEXIBILITY_HELP[o]]);
    r.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: FLEX_FILL[o] } };
  }
  add([]);
  add(["Rules"], true);
  for (const [label, text] of rules) add([label, text]);

  help.eachRow((row) => {
    row.alignment = { vertical: "top", wrapText: true, horizontal: "left" };
  });
  for (const n of sectionRows) {
    const r = help.getRow(n);
    r.font = { bold: true };
    for (let i = 1; i <= 3; i++) r.getCell(i).fill = { type: "pattern", pattern: "solid", fgColor: { argb: GREEN_LIGHT } };
  }

  if (exported) addExportMarker(wb, exported.marker);
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}
