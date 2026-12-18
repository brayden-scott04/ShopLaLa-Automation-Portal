import type { Section } from "@/lib/roles";
import type { ExportKind } from "@/lib/import-sync";
import type { ExportMarker } from "@/lib/xlsx/export-marker";
import { buildImportTemplate, type TemplateColumn, type TemplateSpec } from "@/lib/xlsx/import-template";
import { importTemplateSpec } from "@/lib/xlsx/import-templates";
import { buildPriceListTemplate } from "@/lib/xlsx/price-list-template";
import { buildSourcingTemplate } from "@/lib/xlsx/sourcing-template";
import { listProductPrices } from "@/lib/actions/product-prices";
import { getPriceList } from "@/lib/actions/price-list";
import { listSkus } from "@/lib/actions/sku-list";
import { listSourcingProducts } from "@/lib/actions/sourcing";
import { getFbaFeeOverview } from "@/lib/actions/fba-fee-tracker";
import { listPricePlans } from "@/lib/actions/price-change-plans";
import { UNASSIGNED_FACTORY } from "@/lib/product-prices";
import { REGION_CELL_OPTIONS, regionsCell } from "@/lib/sku-regions";
import { linkCells } from "@/lib/sourcing-import";
import { MARKETPLACE_CODES } from "@/lib/amazon/marketplaces";

/**
 * The "Export" download of each page with an Excel import, served by GET /api/exports/<kind>:
 * the page's current data in the same layout as its "Download template" file, plus the export
 * marker (lib/xlsx/export-marker.ts). Staff edit it and upload it through the page's usual
 * import, which then treats it as the new truth. Each loader is the page's own read action, so
 * it applies the same access checks.
 *
 * Products, Price List, Master List and Sourcing delete rows removed from the file. FBA Fee
 * Tracker and Price Change Plans only add and update (their rows come from Amazon, or move real
 * prices), so their imports ignore the marker.
 */

interface ExportEntry {
  /** Page the export belongs to: view access to it is needed to download. */
  section: Section;
  item: string;
  filename: string;
  build: (marker: Omit<ExportMarker, "keys">) => Promise<{ data: ArrayBuffer | null; error: string | null }>;
}

type Cell = string | number | null;

/** A template spec turned into an export: current rows filled in, export rules, no Example sheet. */
function exportSpec(
  base: TemplateSpec,
  o: {
    intro: string;
    rules: [string, string][];
    steps: string[];
    rows: Cell[][];
    marker: ExportMarker;
    columns?: TemplateColumn[];
    singleSheet?: boolean;
  }
): TemplateSpec {
  return {
    ...base,
    title: `${base.title.split(":")[0]}: exported data`,
    columns: o.columns ?? base.columns,
    intro: o.intro,
    rules: o.rules,
    steps: o.steps,
    example: [],
    prefill: o.rows,
    marker: o.marker,
    singleSheet: o.singleSheet ?? base.singleSheet,
  };
}

const ok = (data: ArrayBuffer) => ({ data, error: null });
const fail = (error: string | null) => ({ data: null, error: error ?? "Couldn't load the page's data" });

const TRUTH_INTRO = "This is the page's current data. Edit, add or delete rows, then import this file on the page to apply your changes.";
const UPDATE_INTRO = "This is the page's current data. Edit or add rows, then import this file on the page to apply your changes.";

const ENTRIES: Record<ExportKind, ExportEntry> = {
  products: {
    section: "marketOps",
    item: "products",
    filename: "products",
    build: async (m) => {
      const { data, error } = await listProductPrices();
      if (!data) return fail(error);
      const factory = new Map(data.factories.map((f) => [f.id, f.short_name]));
      const prices = [...data.prices].sort((a, b) => a.position - b.position);
      const rows = prices.map((p) => [
        (p.partner_id && factory.get(p.partner_id)) || UNASSIGNED_FACTORY,
        p.sku,
        p.price_rmb,
        p.tier,
        p.term,
        p.material,
        p.local_delivery_rmb,
        p.shipping_fee_rmb,
        // As text ("3%"), which the parser reads back exactly; a number in a % cell is easy to mistype.
        p.commission_rate === null ? null : `${+(p.commission_rate * 100).toFixed(4)}%`,
        p.price_updated,
      ]);
      const spec = exportSpec(importTemplateSpec("products"), {
        intro: TRUTH_INTRO,
        rows,
        marker: { ...m, keys: prices.map((p) => p.sku) },
        rules: [
          ["This file is the truth", "Importing it makes Products match the file: changed rows are saved, new rows are added, deleted rows are deleted."],
          ["Deleted row", "Deletes that SKU's factory price."],
          ["Added since export", "SKUs added on the page after this file was exported are kept, even though they aren't in the file."],
          ["Factory", `"${UNASSIGNED_FACTORY}" means no factory. A blank Factory cell uses the factory from the row above. A new name is created in Partners.`],
          ["Blank cell", "Clears that value."],
          ["Duplicates", "If a SKU is listed twice, the last row is used."],
        ],
        steps: [
          "Edit the first sheet. Keep the header row as it is.",
          "On Market Ops → Products, click Import from Excel and upload this file.",
          "Check the preview (new / updated / deleted), then confirm.",
        ],
      });
      return ok(await buildImportTemplate(spec));
    },
  },

  "price-list": {
    section: "marketOps",
    item: "price-list",
    filename: "price-list",
    build: async (m) => {
      const { data, error } = await getPriceList();
      if (!data) return fail(error);
      const rows = data.rows.map((r) => [
        r.sku,
        r.low,
        r.ideal,
        r.high,
        r.flexibility,
        r.pcsPerSet,
        r.storageUsd,
        r.productName,
        r.currentPrice,
      ]);
      return ok(await buildPriceListTemplate({ rows, marker: { ...m, keys: data.rows.map((r) => r.sku) } }));
    },
  },

  "master-list": {
    section: "marketOps",
    item: "master-list",
    filename: "master-list",
    build: async (m) => {
      const { data, error } = await listSkus();
      if (!data) return fail(error);
      const base = importTemplateSpec("master-list");
      const spec = exportSpec(base, {
        intro: `${TRUTH_INTRO} The list follows the order of the rows.`,
        columns: [
          base.columns[0],
          {
            header: "Regions",
            width: 14,
            list: REGION_CELL_OPTIONS,
            note: "US/CA/MX, AU/EU/UK, Both, or blank for Uncategorised.",
          },
        ],
        rows: data.map((s) => [s.sku, regionsCell(s.regions)]),
        marker: { ...m, keys: data.map((s) => s.sku) },
        rules: [
          ["This file is the truth", "Importing it makes the Master List match the file: its order, its regions, new rows added, deleted rows removed."],
          ["Deleted row", "Removes that SKU from the Master List."],
          ["Added since export", "SKUs added on the page after this file was exported are kept, at the end of the list."],
          ["Regions", "US/CA/MX, AU/EU/UK, Both, or blank for Uncategorised."],
          ["Duplicates", "A SKU listed twice is used once, at its first row."],
          ["Keep it to this sheet", "Don't add other tabs with SKUs on them."],
        ],
        steps: [
          "Edit the table on the left: reorder, change regions, add or delete rows. Keep the header row as it is.",
          "On Market Ops → Master List, click Import from Excel and upload this file.",
          "Check the preview (new / region changes / deleted), then apply.",
        ],
      });
      return ok(await buildImportTemplate(spec));
    },
  },

  sourcing: {
    section: "supplyChain",
    item: "sourcing",
    filename: "sourcing",
    build: async (m) => {
      const { data, error } = await listSourcingProducts();
      if (!data) return fail(error);
      // The New products view, in its default order: priority, then oldest first.
      const products = data
        .filter((p) => p.stage === "pending" || p.stage === "found")
        .sort((a, b) => a.priority - b.priority || a.createdAt.localeCompare(b.createdAt));
      const rows = products.map((p) => {
        const [link1, link2, link3] = linkCells(p.refs);
        return {
          name: p.name,
          description: p.description,
          link1,
          link2,
          link3,
          sku: p.sku,
          priority: p.priority,
          stage: p.stage === "found" ? "Sourced" : "To source",
          id: p.id,
        };
      });
      return ok(await buildSourcingTemplate({ rows, marker: { ...m, keys: products.map((p) => p.id) } }));
    },
  },

  "fba-true-dims": {
    section: "marketOps",
    item: "fba-fee-tracker",
    filename: "fba-true-dimensions",
    build: async (m) => {
      const { data, error } = await getFbaFeeOverview();
      if (!data) return fail(error);
      const base = importTemplateSpec("fba-true-dims");
      // Stored in inches and pounds; written in cm and kg at full precision (shown rounded), so
      // an untouched cell converts back to exactly the stored value.
      const cm = (inches: number | null) => (inches === null ? null : Number(inches) * 2.54);
      const kg = (lb: number | null) => (lb === null ? null : Number(lb) / 2.20462);
      const rows = [...data.latest]
        .sort((a, b) => a.sku.localeCompare(b.sku))
        .map((s) => {
          const d = data.trueDims[s.sku];
          return [
            s.sku,
            cm(d?.length_in ?? null),
            cm(d?.width_in ?? null),
            cm(d?.height_in ?? null),
            kg(d?.weight_lb ?? null),
            s.asin,
            s.product_name,
            d ? (d.source === "manual" ? "Manual" : "Amazon (first seen)") : null,
          ];
        });
      const spec = exportSpec(base, {
        intro: UPDATE_INTRO,
        columns: [
          ...base.columns.map((c) => ({ ...c, required: false })),
          { header: "ASIN", width: 14, readOnly: true, note: "For reference only." },
          { header: "Product", width: 40, readOnly: true, note: "For reference only." },
          { header: "Source", width: 18, readOnly: true, note: "Where the current true dimensions came from. For reference only." },
        ],
        rows,
        marker: { ...m, keys: [] },
        rules: [
          ["Changed rows", "Replace that SKU's true dimensions and mark them Manual."],
          ["Unchanged rows", "Are left alone, so their Source stays as it is."],
          ["Blank measurements", "The SKU has no true dimensions yet. Fill in all four to add them, or leave the row blank."],
          ["Deleted rows", "Nothing happens: a SKU's true dimensions are never removed by an upload."],
          ["Grey columns", "ASIN, Product and Source are for reference only."],
          ["Units", "Centimetres and kilograms, converted to inches and pounds when saved."],
        ],
        steps: [
          "Edit the first sheet. Keep the header row as it is.",
          "On Market Ops → Automations & Tools → FBA Fee Tracker, click Upload true dimensions and choose this file.",
          "Check the preview, then apply.",
        ],
      });
      return ok(await buildImportTemplate(spec));
    },
  },

  "price-change-plans": {
    section: "marketOps",
    item: "price-change-plans",
    filename: "price-change-plans",
    build: async (m) => {
      const { data, error } = await listPricePlans();
      if (!data) return fail(error);
      const active = data.filter((p) => p.status === "active").sort((a, b) => a.sku.localeCompare(b.sku));
      const money = "#,##0.00";
      const spec = exportSpec(importTemplateSpec("price-change-plans"), {
        intro: `${UPDATE_INTRO} Each row is one active plan.`,
        singleSheet: true,
        columns: [
          { header: "SKU", required: true, width: 24, numFmt: "@", note: "The Amazon seller SKU." },
          { header: "Marketplace", required: true, width: 13, list: MARKETPLACE_CODES, note: "Marketplace code, e.g. US." },
          { header: "Price Type", required: true, width: 12, list: ["Your Price", "Sale Price"], note: "Your Price or Sale Price." },
          { header: "Target Price", required: true, width: 13, numFmt: money, note: "The price the plan ends at, in the marketplace's currency." },
          { header: "Step", required: true, width: 10, numFmt: money, note: "How much the price moves each step." },
          { header: "Current Price", width: 13, numFmt: money, readOnly: true, note: "Where the plan is now. For reference only." },
          { header: "Start Price", width: 12, numFmt: money, readOnly: true, note: "For reference only." },
          { header: "Direction", width: 11, readOnly: true, note: "For reference only." },
          { header: "Created By", width: 13, readOnly: true, note: "For reference only." },
          { header: "Created", width: 12, readOnly: true, note: "For reference only." },
        ],
        rows: active.map((p) => [
          p.sku,
          p.marketplace,
          p.price_type === "sale_price" ? "Sale Price" : "Your Price",
          Number(p.target_price),
          Number(p.increment),
          Number(p.current_price),
          Number(p.start_price),
          p.direction === "increase" ? "Increase" : "Decrease",
          p.created_by,
          p.created_at.slice(0, 10),
        ]),
        marker: { ...m, keys: [] },
        rules: [
          ["Changed rows", "A new Target Price or Step is saved to that plan."],
          ["New rows", "Start a plan from Amazon's current price, like + Bulk Plan."],
          ["Deleted rows", "Nothing happens. Cancel a plan from the page."],
          ["Grey columns", "Current Price, Start Price, Direction, Created By and Created are for reference only."],
          ["Keep it to this sheet", "Don't add other tabs."],
        ],
        steps: [
          "Edit the table on the left. Keep the header row as it is.",
          "On Market Ops → Automations & Tools → Price Change Plans, click Import changes and upload this file.",
          "Check the preview, then apply.",
        ],
      });
      return ok(await buildImportTemplate(spec));
    },
  },
};

export function exportEntry(kind: ExportKind) {
  const e = ENTRIES[kind];
  return {
    section: e.section,
    item: e.item,
    filename: `${e.filename}-export-${new Date().toISOString().slice(0, 10)}.xlsx`,
    build: (exportedBy: string) => e.build({ kind, exportedBy, exportedAt: new Date().toISOString() }),
  };
}
