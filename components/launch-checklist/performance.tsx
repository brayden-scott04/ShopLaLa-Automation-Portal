"use client";

import { useT } from "@/lib/i18n/client";
import {
  LAUNCH_STEPS,
  stepDuration,
  supplyChainCycle,
  timeToAmazon,
  type LaunchProduct,
} from "@/lib/launch-checklist";

const average = (values: (number | null)[]) => {
  const nums = values.filter((v): v is number => v !== null);
  return nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10 : null;
};

/**
 * Days each step took per SKU (sheet row 14), for performance reviews. Kept off the checklist
 * itself, as Dobie asked, but visible to everyone who can open the page.
 */
export function LaunchPerformance({ products, onOpen }: { products: LaunchProduct[]; onOpen: (id: string) => void }) {
  const t = useT();
  if (!products.length) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        {t("launchChecklist.performance.empty")}
      </p>
    );
  }

  const rows = products.map((p) => ({
    product: p,
    steps: LAUNCH_STEPS.map((s) => stepDuration(p, s.key)),
    cycle: supplyChainCycle(p),
    toAmazon: timeToAmazon(p),
  }));
  const cell = (v: number | null) => (v === null ? <span className="text-muted-foreground/50">·</span> : v);

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{t("launchChecklist.performance.intro")}</p>
      <div className="overflow-x-auto rounded-lg border">
        <table className="text-sm">
          <thead className="bg-muted/50 align-bottom text-xs text-muted-foreground">
            <tr>
              <th className="sticky left-0 z-10 bg-muted px-3 py-2 text-left font-medium">{t("launchChecklist.list.sku")}</th>
              <th className="px-3 py-2 text-left font-medium">
                <div className="text-foreground">{t("launchChecklist.performance.cycle")}</div>
                <div className="font-normal">{t("launchChecklist.performance.cycleHint")}</div>
              </th>
              <th className="border-r px-3 py-2 text-left font-medium">
                <div className="text-foreground">{t("launchChecklist.performance.toAmazon")}</div>
                <div className="font-normal">{t("launchChecklist.performance.toAmazonHint")}</div>
              </th>
              {LAUNCH_STEPS.map((s) => (
                <th key={s.key} className="min-w-24 px-3 py-2 text-left font-medium">
                  <div className="text-foreground">{t(`launchChecklist.steps.${s.key}.short`)}</div>
                  <div className="font-normal">
                    {s.from === "start"
                      ? t("launchChecklist.performance.fromStart")
                      : t("launchChecklist.performance.from", { step: t(`launchChecklist.steps.${s.from}.short`) })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            <tr className="border-t bg-muted/30 font-medium">
              <td className="sticky left-0 z-10 bg-muted px-3 py-2">{t("launchChecklist.performance.average")}</td>
              <td className="px-3 py-2">{cell(average(rows.map((r) => r.cycle)))}</td>
              <td className="border-r px-3 py-2">{cell(average(rows.map((r) => r.toAmazon)))}</td>
              {LAUNCH_STEPS.map((s, i) => (
                <td key={s.key} className="px-3 py-2">
                  {cell(average(rows.map((r) => r.steps[i])))}
                </td>
              ))}
            </tr>
            {rows.map((r) => (
              <tr key={r.product.id} className="border-t">
                <td className="sticky left-0 z-10 bg-background px-3 py-2">
                  <button type="button" className="font-medium hover:underline" onClick={() => onOpen(r.product.id)}>
                    {r.product.sku}
                  </button>
                </td>
                <td className="px-3 py-2">{cell(r.cycle)}</td>
                <td className="border-r px-3 py-2">{cell(r.toAmazon)}</td>
                {r.steps.map((d, i) => (
                  <td key={LAUNCH_STEPS[i].key} className="px-3 py-2">
                    {cell(d)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
