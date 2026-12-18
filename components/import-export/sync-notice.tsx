"use client";

import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import type { SyncInfo } from "@/lib/import-sync";

const LISTED = 50;

/**
 * Says whether an uploaded file was exported from this page and, if so, what importing it will
 * delete. Shown in the import preview of every page whose import can delete rows.
 */
export function SyncNotice({ sync, className }: { sync: SyncInfo; className?: string }) {
  const t = useT();
  const locale = useLocale();

  if (!sync.fromExport) {
    return (
      <p className={cn("rounded-md border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground", className)}>
        {t("importExport.notExport")}
      </p>
    );
  }

  const date = sync.exportedAt
    ? formatDate(locale, sync.exportedAt, { dateStyle: "medium", timeStyle: "short" })
    : t("common.dash");
  const shown = sync.deletes.slice(0, LISTED);

  return (
    <div className={cn("space-y-2", className)}>
      <p className="rounded-md border border-primary/30 bg-primary/5 px-4 py-3 text-xs">
        {t("importExport.fromExport", { date, user: sync.exportedBy || t("common.dash") })}
      </p>
      {sync.deletes.length > 0 ? (
        <div className="max-h-44 space-y-1 overflow-y-auto rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs">
          <p className="font-medium text-destructive">{t("importExport.willDelete", { count: sync.deletes.length })}</p>
          <p className="break-words">
            {shown.map((d, i) => (
              <span key={d.key}>
                {i > 0 && ", "}
                <span className={d.label ? undefined : "font-mono"}>{d.label ?? d.key}</span>
              </span>
            ))}
          </p>
          {sync.deletes.length > LISTED && (
            <p className="text-muted-foreground">{t("importExport.more", { count: sync.deletes.length - LISTED })}</p>
          )}
        </div>
      ) : (
        <p className="px-1 text-xs text-muted-foreground">{t("importExport.nothingDeleted")}</p>
      )}
    </div>
  );
}
