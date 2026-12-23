import "server-only";
import { importProductPrices, parsePriceExcel } from "@/lib/actions/product-prices";
import { ChangeSetBuilder, field, type FieldChange } from "@/lib/library/changeset";
import { UNASSIGNED_FACTORY, type ProductDetails } from "@/lib/product-prices";
import { exportSnapshot, formDataFor, num, selectAll, type LibraryAdapter } from "./shared";

// Market Ops → Products (factory prices, product_prices). Plan/apply go through the page's own
// parsePriceExcel / importProductPrices; this adds the row-by-row diff.

const DETAIL_LABELS: Record<keyof ProductDetails, string> = {
  tier: "Tier",
  term: "Term",
  material: "Type",
  local_delivery_rmb: "Local delivery (RMB)",
  shipping_fee_rmb: "Shipping fee (RMB)",
  commission_rate: "Commission",
  price_updated: "Up date",
};

interface StoredPrice extends ProductDetails {
  sku: string;
  partner_id: string | null;
  price_rmb: number | null;
}

export const productsAdapter: LibraryAdapter = {
  async plan(file) {
    const { data: preview, error } = await parsePriceExcel(formDataFor(file));
    if (!preview) return { data: null, error };

    const [pricesRes, factoriesRes] = await Promise.all([
      selectAll<StoredPrice>(
        "product_prices",
        "sku, partner_id, price_rmb, tier, term, material, local_delivery_rmb, shipping_fee_rmb, commission_rate, price_updated",
        "sku"
      ),
      selectAll<{ id: string; short_name: string }>("supply_partners", "id, short_name", "short_name"),
    ]);
    if (!pricesRes.data) return { data: null, error: pricesRes.error };
    if (!factoriesRes.data) return { data: null, error: factoriesRes.error };

    const factoryName = new Map(factoriesRes.data.map((f) => [f.id, f.short_name]));
    const current = new Map(pricesRes.data.map((p) => [p.sku, p]));
    const b = new ChangeSetBuilder();

    // Duplicated SKUs: the import writes the last row, so diff the last one.
    const lastBySku = new Map(preview.rows.map((r) => [r.sku.trim(), r]));
    for (const [sku, row] of lastBySku) {
      const stored = current.get(sku);
      const fileFactory = row.factory.trim() || UNASSIGNED_FACTORY;
      const details = Object.entries(row.details ?? {}) as [keyof ProductDetails, ProductDetails[keyof ProductDetails]][];
      if (!stored) {
        const fields: FieldChange[] = [field("Factory", null, fileFactory), field("Price (RMB)", null, row.price)];
        for (const [k, v] of details) if (v !== null && v !== undefined) fields.push(field(DETAIL_LABELS[k], null, v));
        b.add(sku, fields);
        continue;
      }
      const storedFactory = (stored.partner_id && factoryName.get(stored.partner_id)) || UNASSIGNED_FACTORY;
      const fields: FieldChange[] = [
        storedFactory.toLowerCase() === fileFactory.toLowerCase()
          ? field("Factory", storedFactory, storedFactory)
          : field("Factory", storedFactory, fileFactory),
        field("Price (RMB)", num(stored.price_rmb), row.price),
      ];
      for (const [k, v] of details) {
        const before = typeof v === "number" ? num(stored[k]) : stored[k];
        fields.push(field(DETAIL_LABELS[k], before, v));
      }
      b.update(sku, fields, storedFactory);
    }

    for (const d of preview.sync.deletes) {
      const stored = current.get(d.key);
      const label = stored ? (stored.partner_id && factoryName.get(stored.partner_id)) || UNASSIGNED_FACTORY : undefined;
      b.remove(d.key, label, stored ? [field("Price (RMB)", num(stored.price_rmb), null)] : []);
    }

    if (preview.sync.fromExport) b.note("export");
    else b.note("noDeletes");
    if (preview.newFactories.length) b.warn(`New factories will be created in Partners: ${preview.newFactories.join(", ")}`);
    for (const w of preview.warnings) b.warn(w);
    if (lastBySku.size === 0 && preview.sync.deletes.length === 0) b.block("The file has no Factory / SKU / Price rows.");
    return { data: { changeSet: b.build() }, error: null };
  },

  async apply(file) {
    const { data, error } = await importProductPrices(formDataFor(file));
    return data ? { data: { ...data }, error: null } : { data: null, error };
  },

  snapshot(actor) {
    return exportSnapshot("products", actor);
  },
};
