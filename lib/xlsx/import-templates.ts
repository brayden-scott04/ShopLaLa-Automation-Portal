import type { Section } from "@/lib/roles";
import { MATERIALS, TERMS, TIERS } from "@/lib/product-prices";
import { CANONICAL_SLOTS, MAX_SLOT_AMOUNT } from "@/lib/ppc-daily-cap-constants";
import { buildImportTemplate, type TemplateSpec } from "@/lib/xlsx/import-template";

/**
 * The "Download template" workbook for each page with an Excel upload, served by
 * GET /api/import-templates/<kind>. Every header below must be one the page's own parser
 * recognises; that parser is named on each entry. Change the two together.
 *
 * Price List and Sourcing have their own builders (lib/xlsx/price-list-template.ts,
 * lib/xlsx/sourcing-template.ts) because their parsers are built from the same column list.
 */

export const IMPORT_TEMPLATE_KINDS = [
  "products",
  "fba-true-dims",
  "listing-notes",
  "master-list",
  "price-change-plans",
  "ppc-daily-cap",
] as const;
export type ImportTemplateKind = (typeof IMPORT_TEMPLATE_KINDS)[number];

interface TemplateEntry {
  /** Page the template belongs to: view access to it is needed to download. */
  section: Section;
  item: string;
  filename: (params: URLSearchParams) => string;
  spec: (params: URLSearchParams) => TemplateSpec;
}

const money = '#,##0.00';
const SKU_NOTE = "The Amazon seller SKU, exactly as in Seller Central (capitals and dashes matter).";

const ENTRIES: Record<ImportTemplateKind, TemplateEntry> = {
  // Parser: parsePriceMatrix() in lib/product-prices.ts (reads the first sheet only).
  products: {
    section: "marketOps",
    item: "products",
    filename: () => "products-price-template.xlsx",
    spec: () => ({
      title: "Products: import factory prices",
      sheetName: "Factory Prices",
      intro: "One SKU per row from row 2. Factory, SKU and Price are required; the other columns are optional.",
      columns: [
        { header: "Factory", required: true, width: 16, note: "The factory's short name as in Supply Chain → Partners. A new name is created there automatically. Leave blank to use the factory from the row above." },
        { header: "SKU", required: true, width: 22, numFmt: "@", note: SKU_NOTE },
        { header: "Price (RMB)", required: true, width: 13, numFmt: money, note: "Unit price from the factory, in RMB. Numbers only (¥ and commas are fine)." },
        { header: "Tier", width: 8, list: [...TIERS], note: `${TIERS.join(" or ")}. SS = Standard Size, OS = Oversize.` },
        { header: "Term", width: 8, list: [...TERMS], note: `${TERMS.join(" or ")}. EXW = we collect from the factory; FOB = the factory delivers to the port.` },
        { header: "Material", width: 11, list: [...MATERIALS], note: `${MATERIALS.join(", ")}.` },
        { header: "Local Delivery (RMB)", width: 18, numFmt: "#,##0.00##", note: "Per unit, factory to our Guangzhou warehouse. Type 0 when the supplier pays (usual for FOB)." },
        { header: "Shipping Fee (RMB)", width: 17, numFmt: "#,##0.00##", note: "Per unit, Guangzhou to US Amazon FBA." },
        { header: "Commission Rate", width: 15, note: 'The agent\'s commission, e.g. 3% or 0.03. The commission amount is worked out from the price.' },
        { header: "Update Date", width: 13, numFmt: "@", note: "When the price was last quoted: 2026-07-09, or 2026-07 if you only know the month." },
      ],
      sections: [
        { title: "WHAT THE CODES MEAN", rows: [
          ["SS / OS", "Tier: unit per pack size. SS = Standard Size, OS = Oversize."],
          ["EXW / FOB", "Term: EXW = price at the factory door, we arrange pickup. FOB = factory delivers to the port, so there's no local delivery cost."],
        ] },
      ],
      rules: [
        ["New or existing SKU", "New SKUs are added. Existing SKUs are updated."],
        ["Nothing is deleted", "SKUs you leave out of the file stay as they are."],
        ["Optional columns", "Delete a column you don't want to change and its values stay as they are. A blank cell under a column you keep clears that value."],
        ["Blank Factory", "Uses the factory from the row above, so you can group SKUs under one factory name."],
        ["Duplicates", "If a SKU is listed twice, the last row is used."],
      ],
      steps: [
        "Fill in the first sheet, one SKU per row. Keep the header row as it is.",
        "On Market Ops → Products, click Import from Excel and upload this file.",
        "Check the preview, then confirm.",
      ],
      example: [
        ["Hongda", "PH40X2-122019", 18.5, "SS", "EXW", "Coco", 0.35, 6.2, "3%", "2026-07-09"],
        [null, "PH40X3-122020", 24, "SS", "EXW", "Coco", 0.4, 7.1, "3%", "2026-07"],
        ["Mingxin", "WB24-NAT", 31.8, "OS", "FOB", "Wood", 0, 12.75, null, "2026-09-15"],
      ],
    }),
  },

  // Parser: bulkUpdateTrueDims() in lib/actions/fba-fee-tracker.ts (reads the first sheet only).
  "fba-true-dims": {
    section: "marketOps",
    item: "fba-fee-tracker",
    filename: () => "fba-true-dimensions-template.xlsx",
    spec: () => ({
      title: "FBA Fee Tracker: upload true dimensions",
      sheetName: "True Dimensions",
      intro: "One SKU per row from row 2. Every column is required. Measure the product's own box, packed and ready to ship, not the outer shipping carton.",
      columns: [
        { header: "SKU", required: true, width: 22, numFmt: "@", note: SKU_NOTE },
        { header: "Inner Box Length (cm)", required: true, width: 20, numFmt: "0.0#", note: "Longest side of the unit's own box, in centimetres." },
        { header: "Inner Box Width (cm)", required: true, width: 20, numFmt: "0.0#", note: "Middle side, in centimetres." },
        { header: "Inner Box Height (cm)", required: true, width: 20, numFmt: "0.0#", note: "Shortest side, in centimetres." },
        { header: "Inner Box Weight (kg)", required: true, width: 20, numFmt: "0.0##", note: "Weight of one packed unit, in kilograms." },
      ],
      sections: [
        { title: "UNITS", rows: [
          ["cm and kg", "This template uses centimetres and kilograms; the portal converts them to inches and pounds."],
          ["Inches / pounds", 'Prefer inches and pounds? Rename the headers to "Length (in)", "Width (in)", "Height (in)" and "Weight (lb)".'],
        ] },
      ],
      rules: [
        ["Replaces", "Each row replaces that SKU's true dimensions and marks them Manual."],
        ["Bad rows", "A row with a missing or non-positive number, or one that looks like a typo, is skipped and listed after the upload."],
        ["Duplicates", "If a SKU is listed twice, the first row is used."],
        ["Outer carton", "Don't add outer carton or Qty columns. If they are there, they are ignored."],
      ],
      steps: [
        "Fill in the first sheet, one SKU per row. Keep the header row as it is.",
        "On Market Ops → Automations & Tools → FBA Fee Tracker, click Upload true dimensions and choose this file.",
        "Click Upload. The result lists any rows that were skipped.",
      ],
      example: [
        ["PH40X2-122019", 30.5, 22, 12.3, 0.85],
        ["WB24-NAT", 63, 18.5, 15, 2.4],
      ],
    }),
  },

  // Parser: bulkImportListingNotes() in lib/actions/listing-score.ts (reads the first sheet only).
  "listing-notes": {
    section: "visual",
    item: "listing-score",
    filename: () => "listing-score-notes-template.xlsx",
    spec: () => ({
      title: "Listing Score: bulk update videos and expected images",
      sheetName: "Listing Notes",
      intro: "One SKU per row from row 2. SKU is required, plus at least one of the other columns.",
      columns: [
        { header: "SKU", required: true, width: 22, numFmt: "@", note: `${SKU_NOTE} It must already be on Listing Score.` },
        { header: "Videos", width: 10, numFmt: "0", note: "How many videos the listing has. Whole number, 0 to 999." },
        { header: "Related videos", width: 15, numFmt: "0", note: "How many related videos. Whole number, 0 to 999." },
        { header: "Expected images", width: 16, numFmt: "0", note: "How many images the listing should have. Whole number, 1 to 9." },
      ],
      rules: [
        ["Only some columns?", "Delete the columns you don't want to change. Only the columns in the file are updated."],
        ["Blank cell", "Clears that value for the SKU."],
        ["Unknown SKUs", "SKUs that aren't on Listing Score are skipped and listed after the upload."],
        ["Bad values", "A row with a value out of range is skipped and listed."],
        ["Duplicates", "If a SKU is listed twice, the last row is used."],
        ["Shortcut", "You can also use the page's Excel export as the file: it already has these columns."],
      ],
      steps: [
        "Fill in the first sheet, one SKU per row. Keep the header row as it is.",
        "On Visual → Listing Score, click Bulk update, switch to Upload file and choose this file.",
        "Import. The result shows how many SKUs changed and any rows that were skipped.",
      ],
      example: [
        ["PH40X2-122019", 2, 1, 7],
        ["WB24-NAT", 0, 0, 9],
      ],
    }),
  },

  // Parser: parseSkuExcel() in lib/actions/sku-list.ts. Reads EVERY sheet, hence singleSheet.
  "master-list": {
    section: "marketOps",
    item: "master-list",
    filename: () => "master-list-template.xlsx",
    spec: () => ({
      title: "Master List: import SKUs",
      sheetName: "Master List",
      singleSheet: true,
      intro: "One SKU per row from row 2, in the order you want them listed.",
      columns: [
        { header: "SKU", required: true, width: 24, numFmt: "@", note: SKU_NOTE },
        { header: "Status", width: 14, list: ["Active", "Inactive", "Discontinued"], note: 'Optional. Rows marked Inactive, Discontinued, No, Paused and similar are left out. Blank = included.' },
      ],
      rules: [
        ["Append or Overwrite", "After uploading you choose: Append (adds the new SKUs, removes nothing) or Overwrite (the list becomes exactly this file; SKUs not in it are removed)."],
        ["Order", "SKUs keep the order of the file."],
        ["Regions", "SKUs added this way are Uncategorised. Set their region from the row tag on the page."],
        ["Duplicates", "A SKU listed twice is added once."],
        ["Keep it to this sheet", "Every sheet in the file is read, so don't add other tabs with SKUs on them."],
      ],
      steps: [
        "Fill in the table on the left, one SKU per row. Keep the header row as it is.",
        "On Market Ops → Master List, click Import from Excel and upload this file.",
        "Check the SKUs found, then choose Append or Overwrite.",
      ],
      example: [
        ["PH40X2-122019", "Active"],
        ["PH40X3-122020", null],
        ["WB24-OLD", "Discontinued"],
      ],
    }),
  },

  // Parser: analyzeBulkPriceImport() in lib/actions/price-plan-import.ts. Reads EVERY sheet.
  "price-change-plans": {
    section: "marketOps",
    item: "price-change-plans",
    filename: () => "price-change-plans-template.xlsx",
    spec: () => ({
      title: "Price Change Plans: bulk plans",
      sheetName: "Price Plans",
      singleSheet: true,
      intro: "One SKU per row from row 2. The marketplace and which price (Your Price / Sale Price) are picked in the portal, not here.",
      columns: [
        { header: "SKU", required: true, width: 24, numFmt: "@", note: SKU_NOTE },
        { header: "Target Price ($)", width: 16, numFmt: money, note: "The price the plan should end at, in the marketplace's currency. Can be left blank and filled in on the review screen." },
        { header: "Step ($)", width: 10, numFmt: money, note: "How much the price moves each step. Blank = the default step you set in the portal." },
      ],
      rules: [
        ["Every target needed", "Each SKU needs a target price before the plans can be created. Blanks can be filled in on the review screen."],
        ["Duplicates", "If a SKU is listed twice, the last row is used."],
        ["Keep it to this sheet", "Every sheet in the file is read, so don't add other tabs with SKUs on them."],
      ],
      steps: [
        "Fill in the table on the left, one SKU per row. Keep the header row as it is.",
        "On Market Ops → Automations & Tools → Price Change Plans, click + Bulk Plan, then pick the marketplace and the price to update.",
        "Upload this file, check the targets and steps on the review screen, then create the plans.",
      ],
      example: [
        ["PH40X2-122019", 24.99, 0.5],
        ["PH40X3-122020", 31.99, null],
      ],
    }),
  },

  // Parser: analyzeScheduleImport() in lib/actions/ppc-ai-import.ts. Reads EVERY sheet.
  // ?country=US pre-fills the Marketplace column for the card the button was clicked on.
  "ppc-daily-cap": {
    section: "marketOps",
    item: "ppc-top-up",
    filename: (p) => `ppc-daily-cap-template${countryParam(p) ? `-${countryParam(p)}` : ""}.xlsx`,
    spec: (p) => {
      const country = countryParam(p);
      return {
        title: "PPC Top Up: daily budget cap schedule",
        sheetName: "Daily Budget Cap",
        singleSheet: true,
        intro: `All 144 ten-minute slots are listed. Type the budget cap next to the slots you want to set${country ? ` for ${country}` : ""}.`,
        columns: [
          { header: "Marketplace", required: true, width: 13, note: "Marketplace code, e.g. US or CA. Already filled in when you download from a marketplace's card." },
          { header: "Time Slot", required: true, width: 11, numFmt: "@", note: "24-hour HH:MM, every 10 minutes (00:00 to 23:50). Already filled in; don't change it." },
          { header: "Daily Budget Cap ($)", width: 20, numFmt: money, note: `The daily budget cap for that 10-minute slot, 0 to ${MAX_SLOT_AMOUNT}. Blank = that slot keeps its current value.` },
        ],
        prefill: CANONICAL_SLOTS.map((slot) => [country || null, slot, null]),
        rules: [
          ["Blank budget", "That slot is left as it is. Only slots with a number are changed."],
          ["Several marketplaces", "Copy the rows and change the Marketplace code, or download a template from each marketplace's card."],
          ["Times", "A time between slots is moved to the nearest 10-minute slot."],
          ["Keep it to this sheet", "Every sheet in the file is read, so don't add other tabs."],
        ],
        steps: [
          "Type the budget caps in the third column. Keep the header row as it is.",
          "On Market Ops → Automations & Tools → PPC Top Up, click Upload Excel on the marketplace's card and choose this file.",
          "Check the proposed changes, then apply them.",
        ],
        example: [
          [country || "US", "00:00", 50],
          [country || "US", "00:10", null],
          [country || "US", "09:00", 120],
        ],
      };
    },
  },
};

function countryParam(p: URLSearchParams): string {
  const c = (p.get("country") ?? "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(c) ? c : "";
}

export function isImportTemplateKind(kind: string): kind is ImportTemplateKind {
  return (IMPORT_TEMPLATE_KINDS as readonly string[]).includes(kind);
}

export function importTemplateEntry(kind: ImportTemplateKind) {
  const e = ENTRIES[kind];
  return {
    section: e.section,
    item: e.item,
    filename: e.filename,
    build: (params: URLSearchParams) => buildImportTemplate(e.spec(params)),
  };
}

/** A page's template spec, for its Export (lib/xlsx/exports.ts) to reuse the same columns. */
export function importTemplateSpec(kind: ImportTemplateKind, params = new URLSearchParams()): TemplateSpec {
  return ENTRIES[kind].spec(params);
}
