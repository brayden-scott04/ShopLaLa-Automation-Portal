import "server-only";
import { bulkUpdateTrueDims } from "@/lib/actions/fba-fee-tracker";
import { ChangeSetBuilder, field } from "@/lib/library/changeset";
import { exportSnapshot, formDataFor, type LibraryAdapter } from "./shared";

// Market Ops → FBA Fee Tracker → true dimensions (fba_fee_true_dims), through the page's own
// bulkUpdateTrueDims (dryRun = the preview). Shown in inches / pounds, as stored.

const round = (v: number | undefined | null, dp: number) => (v === null || v === undefined ? null : Math.round(v * 10 ** dp) / 10 ** dp);

export const fbaTrueDimsAdapter: LibraryAdapter = {
  async plan(file) {
    const { data: p, error } = await bulkUpdateTrueDims(formDataFor(file, { dryRun: "1" }));
    if (!p) return { data: null, error };
    const b = new ChangeSetBuilder();
    for (const c of p.changes ?? []) {
      const fields = [
        field("Length (in)", round(c.before?.length_in, 2), round(c.after.length_in, 2)),
        field("Width (in)", round(c.before?.width_in, 2), round(c.after.width_in, 2)),
        field("Height (in)", round(c.before?.height_in, 2), round(c.after.height_in, 2)),
        field("Weight (lb)", round(c.before?.weight_lb, 3), round(c.after.weight_lb, 3)),
      ];
      if (c.before) b.update(c.sku, fields);
      else b.add(c.sku, fields);
    }
    b.unchanged(p.unchanged);
    for (const s of p.skipped) b.skip({ line: s.row, key: s.sku ?? undefined, message: s.reason });
    b.note("dimsManual");
    return { data: { changeSet: b.build() }, error: null };
  },

  async apply(file) {
    const { data, error } = await bulkUpdateTrueDims(formDataFor(file));
    return data ? { data: { updated: data.updated, added: data.added, skipped: data.skipped.length }, error: null } : { data: null, error };
  },

  snapshot(actor) {
    return exportSnapshot("fba-true-dims", actor);
  },
};
