import "server-only";
import { importPriceList, previewPriceListImport } from "@/lib/actions/price-list";
import { ChangeSetBuilder, field, type FieldChange } from "@/lib/library/changeset";
import type { PriceSheetRow } from "@/lib/price-list-import";
import { createServiceClient } from "@/lib/supabase/service";
import { exportSnapshot, formDataFor, num, type LibraryAdapter } from "./shared";

// Market Ops → Price List (sku_price_ranges). Plan/apply go through the page's own
// previewPriceListImport / importPriceList; this adds the row-by-row diff. A blank cell keeps the
// stored value (undefined in PriceSheetRow), except in an exported file, where the parser already
// turned blanks into null.

interface StoredRange {
  sku: string;
  low_price: number | null;
  ideal_price: number | null;
  high_price: number | null;
  flexibility: string | null;
  pcs_per_set: number | null;
  storage_usd: number | null;
}

const FIELDS: { key: keyof Omit<PriceSheetRow, "line" | "sku">; column: keyof StoredRange; label: string; numeric: boolean }[] = [
  { key: "low", column: "low_price", label: "Low", numeric: true },
  { key: "ideal", column: "ideal_price", label: "Ideal", numeric: true },
  { key: "high", column: "high_price", label: "High", numeric: true },
  { key: "flexibility", column: "flexibility", label: "Flexibility", numeric: false },
  { key: "pcsPerSet", column: "pcs_per_set", label: "Pcs per set", numeric: true },
  { key: "storageUsd", column: "storage_usd", label: "Storage (USD)", numeric: true },
];

async function loadRanges(skus: string[]) {
  const db = createServiceClient();
  const out = new Map<string, StoredRange>();
  for (let i = 0; i < skus.length; i += 200) {
    const { data, error } = await db
      .from("sku_price_ranges")
      .select("sku, low_price, ideal_price, high_price, flexibility, pcs_per_set, storage_usd")
      .in("sku", skus.slice(i, i + 200));
    if (error) return { data: null, error: error.message };
    for (const r of (data ?? []) as StoredRange[]) out.set(r.sku, r);
  }
  return { data: out, error: null };
}

export const priceListAdapter: LibraryAdapter = {
  async plan(file) {
    const { data: preview, error } = await previewPriceListImport(formDataFor(file));
    if (!preview) return { data: null, error };

    const deleteKeys = preview.sync.deletes.map((d) => d.key);
    const stored = await loadRanges([...preview.rows.map((r) => r.sku), ...deleteKeys]);
    if (!stored.data) return { data: null, error: stored.error };

    const b = new ChangeSetBuilder();
    for (const row of preview.rows) {
      const existing = stored.data.get(row.sku);
      const fields: FieldChange[] = [];
      for (const f of FIELDS) {
        const before = existing ? (f.numeric ? num(existing[f.column]) : existing[f.column]) : null;
        const value = row[f.key];
        fields.push(field(f.label, before, value === undefined ? before : value));
      }
      if (!existing) {
        const set = fields.filter((f) => f.after !== null);
        // A new SKU with nothing set writes nothing (an exported Master List SKU with no range yet).
        if (set.length) b.add(row.sku, set);
        else b.unchanged();
      } else b.update(row.sku, fields);
    }
    for (const key of deleteKeys) {
      const existing = stored.data.get(key);
      b.remove(
        key,
        undefined,
        existing ? [field("Low", num(existing.low_price), null), field("Ideal", num(existing.ideal_price), null), field("High", num(existing.high_price), null)] : []
      );
    }
    for (const e of preview.errors) b.skip({ line: e.line, key: e.sku ?? undefined, message: e.message });
    for (const w of preview.warnings) b.warn(`Row ${w.line}${w.sku ? ` (${w.sku})` : ""}: ${w.message}`);
    b.note(preview.sync.fromExport ? "exportBlankClears" : "blankKeeps");
    return { data: { changeSet: b.build() }, error: null };
  },

  async apply(file) {
    const { data, error } = await importPriceList(formDataFor(file));
    return data ? { data: { ...data }, error: null } : { data: null, error };
  },

  snapshot(actor) {
    return exportSnapshot("price-list", actor);
  },
};
