"use client";

import { useT } from "@/lib/i18n/client";
import type { LaunchProduct } from "@/lib/launch-checklist";

/** "SC Jimmy · MO Fenny · VI Shai", the sheet's short-form PICs. Blank ones are skipped. */
export function PicLine({ product }: { product: LaunchProduct }) {
  const t = useT();
  const pics = [
    [t("launchChecklist.list.picSc"), product.picSc],
    [t("launchChecklist.list.picMo"), product.picMo],
    [t("launchChecklist.list.picVisual"), product.picVisual],
  ].filter(([, name]) => name);
  if (!pics.length) return <span className="text-muted-foreground">{t("common.dash")}</span>;
  return (
    <span className="flex flex-wrap gap-x-2 gap-y-0.5 whitespace-nowrap">
      {pics.map(([label, name]) => (
        <span key={label}>
          <span className="text-xs text-muted-foreground">{label}</span> {name}
        </span>
      ))}
    </span>
  );
}

export function ProgressBar({ finished, total }: { finished: number; total: number }) {
  const pct = total ? Math.round((finished / total) * 100) : 0;
  return (
    <div className="flex min-w-32 items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={pct === 100 ? "h-full bg-emerald-500" : "h-full bg-primary"}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">
        {finished}/{total}
      </span>
    </div>
  );
}
