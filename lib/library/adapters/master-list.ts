import "server-only";
import * as XLSX from "xlsx";
import { addSkus, applyMasterListSync, parseSkuExcel, replaceSkus } from "@/lib/actions/sku-list";
import { ChangeSetBuilder, field } from "@/lib/library/changeset";
import { cleanRegions, parseRegionsCell, regionsCell } from "@/lib/sku-regions";
import { dataSheetNames, readExportMarker } from "@/lib/xlsx/export-marker";
import { exportSnapshot, formDataFor, selectAll, type AdapterOptions, type LibraryAdapter } from "./shared";

// Market Ops → Master List (sku_master_list). Two kinds of file, as on the page:
//  - an Export (has the marker): the file is the new truth (order, regions, adds, deletes),
//    applied by applyMasterListSync;
//  - any other sheet: the SKU column is detected (with AI if needed) and the SKUs are either
//    appended (options.mode "append", the default) or replace the whole list ("overwrite").
//    The detected SKUs are stored in options.skus at submit, so approving applies exactly the
//    list that was previewed instead of running the detection again.

type Mode = "append" | "overwrite";

function modeOf(options: AdapterOptions): Mode {
  return options.mode === "overwrite" ? "overwrite" : "append";
}

function skusOf(options: AdapterOptions): string[] | null {
  return Array.isArray(options.skus) ? options.skus.filter((s): s is string => typeof s === "string" && s.trim() !== "") : null;
}

async function readWorkbook(file: File) {
  try {
    return XLSX.read(Buffer.from(await file.arrayBuffer()), { type: "buffer" });
  } catch {
    return null;
  }
}

interface StoredSku {
  sku: string;
  regions: string[] | null;
  position: number;
}

/** SKU → regions as written in an exported file (first row wins, like the page's parser). */
function exportRegions(wb: XLSX.WorkBook): Map<string, string[] | null> {
  const sheet = wb.Sheets[dataSheetNames(wb)[0]];
  const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: null }) as unknown[][];
  const out = new Map<string, string[] | null>();
  const norm = (v: unknown) => String(v ?? "").trim().toLowerCase();
  let header = -1;
  let skuCol = -1;
  let regionCol = -1;
  for (let i = 0; i < Math.min(matrix.length, 10); i++) {
    const cells = (matrix[i] ?? []).map(norm);
    skuCol = cells.indexOf("sku");
    regionCol = cells.findIndex((c) => c === "regions" || c === "region");
    if (skuCol >= 0) {
      header = i;
      break;
    }
  }
  if (header < 0) return out;
  for (let i = header + 1; i < matrix.length; i++) {
    const sku = String(matrix[i]?.[skuCol] ?? "").trim();
    if (!sku || out.has(sku)) continue;
    out.set(sku, regionCol < 0 ? null : parseRegionsCell(matrix[i]?.[regionCol]));
  }
  return out;
}

export const masterListAdapter: LibraryAdapter = {
  async plan(file, options) {
    const wb = await readWorkbook(file);
    if (!wb) return { data: null, error: "Couldn't read this file — make sure it's a valid Excel spreadsheet" };
    const stored = await selectAll<StoredSku>("sku_master_list", "sku, regions, position", "position");
    if (!stored.data) return { data: null, error: stored.error };
    const current = new Map(stored.data.map((r) => [r.sku, cleanRegions(r.regions)]));
    const b = new ChangeSetBuilder();

    if (readExportMarker(wb, "master-list")) {
      const { data, error } = await parseSkuExcel(formDataFor(file));
      if (!data?.exportPreview) return { data: null, error: error ?? "Couldn't read the exported Master List" };
      const p = data.exportPreview;
      const skipped = new Set(p.errors.map((e) => e.sku));
      for (const [sku, regions] of exportRegions(wb)) {
        if (skipped.has(sku)) continue;
        const before = current.get(sku);
        if (!before) b.add(sku, [field("Regions", null, regions ? regionsCell(regions) || "Uncategorised" : "Uncategorised")]);
        else if (regions) b.update(sku, [field("Regions", regionsCell(before) || "Uncategorised", regionsCell(regions) || "Uncategorised")]);
        else b.unchanged();
      }
      for (const d of p.sync.deletes) b.remove(d.key, regionsCell(current.get(d.key) ?? []) || undefined);
      for (const e of p.errors) b.skip({ line: e.line, key: e.sku, message: e.message });
      for (const w of p.warnings) b.warn(w);
      b.note("export");
      if (p.reordered) b.note("reordered");
      if (p.keptSinceExport) b.warn(`${p.keptSinceExport} SKU(s) added on the page since this file was exported are kept, at the end of the list.`);
      return { data: { changeSet: b.build(), options: {} }, error: null };
    }

    const mode = modeOf(options);
    let skus = skusOf(options);
    if (!skus) {
      const { data, error } = await parseSkuExcel(formDataFor(file));
      if (!data) return { data: null, error };
      skus = data.skus;
      for (const w of data.warnings) b.warn(w);
    }
    const cleaned = [...new Set(skus.map((s) => s.trim()).filter(Boolean))];
    if (cleaned.length === 0) b.block("No SKUs were found in this file.");
    const inFile = new Set(cleaned);
    for (const sku of cleaned) {
      if (current.has(sku)) b.unchanged();
      else b.add(sku, [field("Regions", null, "Uncategorised")]);
    }
    if (mode === "overwrite") {
      for (const r of stored.data) if (!inFile.has(r.sku)) b.remove(r.sku, regionsCell(current.get(r.sku) ?? []) || undefined);
      b.note("overwrite");
    } else b.note("append");
    return { data: { changeSet: b.build(), options: { mode, skus: cleaned } }, error: null };
  },

  async apply(file, options) {
    const wb = await readWorkbook(file);
    if (!wb) return { data: null, error: "Couldn't read this file" };
    if (readExportMarker(wb, "master-list")) {
      const { data, error } = await applyMasterListSync(formDataFor(file));
      return data ? { data: { ...data }, error: null } : { data: null, error };
    }
    const skus = skusOf(options);
    if (!skus?.length) return { data: null, error: "No SKUs to import" };
    if (modeOf(options) === "overwrite") {
      const { error } = await replaceSkus(skus);
      return error ? { data: null, error } : { data: { mode: "overwrite", total: skus.length }, error: null };
    }
    const { data, error } = await addSkus(skus);
    return error ? { data: null, error } : { data: { mode: "append", added: data?.length ?? 0 }, error: null };
  },

  snapshot(actor) {
    return exportSnapshot("master-list", actor);
  },
};
