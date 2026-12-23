import "server-only";
import { importSourcingRequests, previewSourcingImport } from "@/lib/actions/sourcing";
import { ChangeSetBuilder, field } from "@/lib/library/changeset";
import { createServiceClient } from "@/lib/supabase/service";
import { exportSnapshot, formDataFor, type LibraryAdapter } from "./shared";

// Supply Chain → Sourcing, the bulk new-product list (previewSourcingImport /
// importSourcingRequests). Rows without a Portal ID are new requests, rows with one update that
// product, and products removed from an exported file are deleted. History is never touched.

interface StoredProduct {
  id: string;
  name: string;
  description: string | null;
  refs: unknown;
  sku: string | null;
  priority: number;
}

const linksOf = (refs: unknown): string =>
  Array.isArray(refs)
    ? refs
        .map((r) => (r && typeof r === "object" && "url" in r ? String((r as { url: unknown }).url) : String(r)))
        .filter(Boolean)
        .join(" ")
    : "";

export const sourcingProductsAdapter: LibraryAdapter = {
  async plan(file) {
    const { data: p, error } = await previewSourcingImport(formDataFor(file));
    if (!p) return { data: null, error };

    const ids = [...p.updates.map((u) => u.id!).filter(Boolean), ...p.sync.deletes.map((d) => d.key)];
    const stored = new Map<string, StoredProduct>();
    if (ids.length) {
      const { data, error: dbError } = await createServiceClient()
        .from("sourcing_products")
        .select("id, name, description, refs, sku, priority")
        .in("id", ids);
      if (dbError) return { data: null, error: dbError.message };
      for (const r of (data ?? []) as StoredProduct[]) stored.set(r.id, r);
    }

    const b = new ChangeSetBuilder();
    for (const r of p.rows) {
      b.add(r.name, [field("Requirements", null, r.description), field("Links", null, linksOf(r.refs)), field("SKU", null, r.sku), field("Priority", null, r.priority)]);
    }
    for (const r of p.updates) {
      const s = r.id ? stored.get(r.id) : undefined;
      b.update(r.name, [
        field("Name", s?.name ?? null, r.name),
        field("Requirements", s?.description ?? null, r.description),
        field("Links", s ? linksOf(s.refs) : null, linksOf(r.refs)),
        field("SKU", s?.sku ?? null, r.sku),
        field("Priority", s?.priority ?? null, r.priority),
      ]);
    }
    b.unchanged(p.unchanged);
    for (const d of p.sync.deletes) b.remove(d.label ?? d.key, undefined, [field("Includes", "factories, quotes and photos", null)]);
    for (const e of [...p.errors, ...p.duplicates]) b.skip({ line: e.line, key: e.name ?? undefined, message: e.message });
    for (const w of p.warnings) b.warn(`Row ${w.line}${w.name ? ` (${w.name})` : ""}: ${w.message}`);
    b.note(p.sync.fromExport ? "export" : "noDeletes");
    return { data: { changeSet: b.build() }, error: null };
  },

  async apply(file) {
    const { data, error } = await importSourcingRequests(formDataFor(file));
    return data ? { data: { ...data }, error: null } : { data: null, error };
  },

  snapshot(actor) {
    return exportSnapshot("sourcing", actor);
  },
};
