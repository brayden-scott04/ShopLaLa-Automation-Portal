import "server-only";
import { applyPlanSync, previewPlanSync } from "@/lib/actions/price-plan-sync";
import { ChangeSetBuilder, field } from "@/lib/library/changeset";
import { exportSnapshot, formDataFor, type LibraryAdapter } from "./shared";

// Market Ops → Price Change Plans, through the page's export round trip (previewPlanSync /
// applyPlanSync): changed rows update an active plan's target and step, new rows start a plan
// from Amazon's current price. Plans left out of the file are never cancelled.

const priceTypeLabel = (t: string) => (t === "sale_price" ? "Sale Price" : "Your Price");

export const priceChangePlansAdapter: LibraryAdapter = {
  async plan(file) {
    const { data: p, error } = await previewPlanSync(formDataFor(file));
    if (!p) return { data: null, error };
    const b = new ChangeSetBuilder();
    for (const c of p.creates) {
      b.add(c.sku, [field("Marketplace", null, c.marketplace), field("Price type", null, priceTypeLabel(c.priceType)), field("Target price", null, c.targetPrice), field("Step", null, c.step)], `${c.marketplace} · ${priceTypeLabel(c.priceType)}`);
    }
    for (const u of p.updates) {
      b.update(u.sku, [field("Target price", u.fromTarget, u.targetPrice), field("Step", u.fromStep, u.step)], `${u.marketplace} · ${priceTypeLabel(u.priceType)}`);
    }
    b.unchanged(p.unchanged);
    for (const e of p.errors) b.skip({ line: e.line, key: e.sku ?? undefined, message: e.message });
    if (p.creates.length) b.warn(`${p.creates.length} new plan(s) will start from Amazon's current price, which can change real prices.`);
    if (p.notInFile) b.warn(`${p.notInFile} active plan(s) aren't in the file and are left as they are.`);
    b.note("plansNeverCancel");
    return { data: { changeSet: b.build() }, error: null };
  },

  async apply(file) {
    const { data, error } = await applyPlanSync(formDataFor(file));
    return data ? { data: { ...data }, error: null } : { data: null, error };
  },

  snapshot(actor) {
    return exportSnapshot("price-change-plans", actor);
  },
};
