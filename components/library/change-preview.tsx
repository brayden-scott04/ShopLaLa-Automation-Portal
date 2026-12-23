"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ExternalLink, Info, OctagonX } from "lucide-react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatNumber } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { CHANGESET_ROW_CAP, type CellValue, type ChangeSet, type RowChange, type RowIssue } from "@/lib/library/changeset";
import { LIBRARY_TARGETS, type TargetKey } from "@/lib/library/targets";

type Tab = "added" | "updated" | "deleted" | "skipped";

/** Which page an upload affects and what that means, shown above every preview. */
export function TargetBanner({ target }: { target: TargetKey }) {
  const t = useT();
  const info = LIBRARY_TARGETS[target];
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
      <p className="font-medium text-foreground">
        {t("library.preview.affects")}{" "}
        <Link href={info.href} className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline" target="_blank">
          {t.dynamic(`library.targets.${target}.name`, target)}
          <ExternalLink className="size-3" />
        </Link>
      </p>
      <p className="mt-1 text-muted-foreground">{t.dynamic(`library.targets.${target}.updates`, "")}</p>
    </div>
  );
}

function Value({ value }: { value: CellValue }) {
  const t = useT();
  if (value === null || value === "") return <span className="text-muted-foreground italic">{t("library.preview.empty")}</span>;
  if (typeof value === "boolean") return <>{value ? t("library.preview.yes") : t("library.preview.no")}</>;
  return <>{String(value)}</>;
}

function RowLine({ row, kind }: { row: RowChange; kind: "added" | "updated" | "deleted" }) {
  const t = useT();
  return (
    <li className={cn("rounded-md border px-3 py-2 text-sm", kind === "deleted" && "border-destructive/30 bg-destructive/5")}>
      <div className="flex flex-wrap items-baseline gap-x-2">
        {kind === "deleted" && <span className="font-medium text-destructive">{t("library.preview.willDelete")}</span>}
        <span className="font-mono font-medium text-foreground">{row.key}</span>
        {row.label && <span className="text-xs text-muted-foreground">{row.label}</span>}
      </div>
      {row.fields.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-xs">
          {row.fields.map((f, i) => (
            <li key={i} className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground">{f.field}:</span>
              {kind === "updated" || kind === "deleted" ? (
                <>
                  <span className={cn(kind === "updated" && "line-through decoration-muted-foreground/60")}>
                    <Value value={f.before} />
                  </span>
                  {kind === "updated" && (
                    <>
                      <ArrowRight className="size-3 text-muted-foreground" />
                      <span className="font-medium text-foreground">
                        <Value value={f.after} />
                      </span>
                    </>
                  )}
                </>
              ) : (
                <span className="font-medium text-foreground">
                  <Value value={f.after} />
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function IssueLine({ issue }: { issue: RowIssue }) {
  const t = useT();
  return (
    <li className="rounded-md border border-amber-300/50 bg-amber-50/50 px-3 py-2 text-sm dark:bg-amber-950/20">
      {issue.line !== undefined && <span className="mr-2 text-xs text-muted-foreground">{t("library.preview.row", { line: issue.line })}</span>}
      {issue.key && <span className="mr-2 font-mono font-medium">{issue.key}</span>}
      <span>{issue.message}</span>
    </li>
  );
}

/**
 * The row-by-row preview of an upload: summary counts, notes on how the file is read, blocking
 * problems, warnings, then Added / Changed / Deleted / Skipped lists.
 */
export function ChangePreview({ changeSet, target }: { changeSet: ChangeSet; target?: TargetKey | null }) {
  const t = useT();
  const locale = useLocale();
  const s = changeSet.summary;
  const first: Tab = s.deleted ? "deleted" : s.updated ? "updated" : s.added ? "added" : "skipped";
  const [tab, setTab] = useState<Tab>(first);

  const counts: Record<Tab, number> = { added: s.added, updated: s.updated, deleted: s.deleted, skipped: s.skipped };
  const nothing = s.added + s.updated + s.deleted === 0;

  return (
    <div className="space-y-3">
      {target && <TargetBanner target={target} />}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {(
          [
            ["added", s.added, "text-emerald-600 dark:text-emerald-400"],
            ["updated", s.updated, "text-sky-600 dark:text-sky-400"],
            ["deleted", s.deleted, "text-destructive"],
            ["unchanged", s.unchanged, "text-muted-foreground"],
            ["skipped", s.skipped, "text-amber-600 dark:text-amber-400"],
          ] as const
        ).map(([key, n, color]) => (
          <div key={key} className="rounded-lg border bg-card px-3 py-2">
            <p className={cn("text-lg font-semibold tabular-nums", color)}>{formatNumber(locale, n)}</p>
            <p className="text-xs text-muted-foreground">{t(`library.preview.count.${key}`)}</p>
          </div>
        ))}
      </div>

      {changeSet.blocking.length > 0 && (
        <div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <OctagonX className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">{t("library.preview.blocking")}</p>
            <ul className="mt-1 list-disc pl-4">
              {changeSet.blocking.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {changeSet.notes.length > 0 && (
        <div className="flex gap-2 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          <ul className="space-y-1">
            {changeSet.notes.map((n) => (
              <li key={n}>{t.dynamic(`library.notes.${n}`, n)}</li>
            ))}
          </ul>
        </div>
      )}

      {changeSet.warnings.length > 0 && (
        <div className="flex gap-2 rounded-lg border border-amber-300/60 bg-amber-50/60 p-3 text-sm text-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <ul className="max-h-32 space-y-1 overflow-y-auto">
            {changeSet.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {nothing && s.skipped === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{t("library.preview.nothing")}</p>
      ) : (
        <>
          <SegmentedControl
            value={tab}
            onValueChange={setTab}
            options={(["deleted", "updated", "added", "skipped"] as Tab[]).map((k) => ({
              value: k,
              label: `${t(`library.preview.tab.${k}`)} (${formatNumber(locale, counts[k])})`,
              disabled: counts[k] === 0,
            }))}
          />
          <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
            {tab === "added" && changeSet.added.map((r, i) => <RowLine key={i} row={r} kind="added" />)}
            {tab === "updated" && changeSet.updated.map((r, i) => <RowLine key={i} row={r} kind="updated" />)}
            {tab === "deleted" && changeSet.deleted.map((r, i) => <RowLine key={i} row={r} kind="deleted" />)}
            {tab === "skipped" && changeSet.skipped.map((r, i) => <IssueLine key={i} issue={r} />)}
          </ul>
          {changeSet.truncated && (
            <p className="text-xs text-muted-foreground">{t("library.preview.truncated", { max: CHANGESET_ROW_CAP })}</p>
          )}
        </>
      )}
    </div>
  );
}
