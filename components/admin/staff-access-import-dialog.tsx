"use client";

import { useRef, useState, useTransition } from "react";
import { Upload } from "lucide-react";
import {
  applyStaffAccessImport,
  previewStaffAccessImport,
  type AccessImportPreview,
} from "@/lib/actions/staff-access-import";
import type { ParseIssue } from "@/lib/xlsx/staff-access";
import type { AccessLevel } from "@/lib/roles";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

const LEVEL_CLASS: Record<AccessLevel, string> = {
  none: "bg-muted text-muted-foreground",
  view: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  edit: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
};

/**
 * Manage Users → Import access: upload an edited "Export access" file, review what changes and
 * who gets deleted (choosing who takes over their calendar events), then apply.
 */
export function StaffAccessImportDialog({
  currentUsername,
  onClose,
  onApplied,
}: {
  currentUsername: string | null;
  onClose: () => void;
  onApplied: (message: string) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<AccessImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [eventsTo, setEventsTo] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  function choose(next: File | null) {
    setFile(next);
    setPreview(null);
    setError(null);
    if (!next) return;
    const fd = new FormData();
    fd.append("file", next);
    startTransition(async () => {
      const res = await previewStaffAccessImport(fd);
      if (res.error || !res.data) {
        setError(res.error ?? t("admin.importUnreadable"));
        return;
      }
      setPreview(res.data);
      // Default: the person importing takes over deleted users' calendar events.
      const me = currentUsername && res.data.transferCandidates.includes(currentUsername) ? currentUsername : "";
      setEventsTo(me || res.data.transferCandidates[0] || "");
    });
  }

  function apply() {
    if (!file || !preview) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("eventsTo", eventsTo);
    fd.append("confirmDeletes", JSON.stringify(preview.deletes.map((d) => d.username)));
    setError(null);
    startTransition(async () => {
      const res = await applyStaffAccessImport(fd);
      if (res.error || !res.data) {
        setError(res.error ?? "");
        return;
      }
      onApplied(t("admin.importDone", { updated: res.data.updated, deleted: res.data.deleted }));
    });
  }

  const hasEvents = (preview?.deletes ?? []).some((d) => d.createdEvents > 0);
  const nothingToDo = preview !== null && preview.changed.length === 0 && preview.deletes.length === 0;
  const levelLabel = (level: AccessLevel) => t(`access.level.${level}`);

  function issueText(issue: ParseIssue): string {
    switch (issue.kind) {
      case "unknownColumn":
        return t("admin.issueUnknownColumn", { header: issue.header });
      case "missingColumn":
        return t("admin.issueMissingColumn", { header: issue.header });
      case "badCell":
        return t("admin.issueBadCell", { line: issue.line, name: issue.username, header: issue.header, value: issue.value });
      case "viewAsEdit":
        return t("admin.issueViewAsEdit", { line: issue.line, name: issue.username, header: issue.header });
      case "duplicate":
        return t("admin.issueDuplicate", { line: issue.line, name: issue.username });
    }
  }

  const adminProtected = preview?.protectedRemoved.filter((p) => p.reason === "admin").map((p) => p.username) ?? [];
  const selfProtected = preview?.protectedRemoved.some((p) => p.reason === "self") ?? false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-border bg-card p-6 shadow-lg">
        <h2 className="mb-1 text-lg font-semibold">{t("admin.importTitle")}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{t("admin.importIntro")}</p>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => {
            choose(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
        <button
          onClick={() => inputRef.current?.click()}
          disabled={isPending}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-input px-4 py-4 text-sm font-medium hover:bg-accent disabled:opacity-50"
        >
          <Upload className="size-4" />
          {file ? `${file.name} · ${t("admin.importChooseAnother")}` : t("admin.importAccess")}
        </button>

        {isPending && !preview && file && (
          <p className="mb-3 text-sm text-muted-foreground">{t("admin.importReading")}</p>
        )}

        {preview && (
          <div className="mb-4 min-h-0 space-y-3 overflow-y-auto text-sm">
            <p
              className={cn(
                "rounded-md border px-4 py-3 text-xs",
                preview.fromExport ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30 text-muted-foreground"
              )}
            >
              {preview.fromExport
                ? t("admin.importFromExport", {
                    date: preview.exportedAt
                      ? formatDate(locale, preview.exportedAt, { dateStyle: "medium", timeStyle: "short" })
                      : t("common.dash"),
                    user: preview.exportedBy || t("common.dash"),
                  })
                : t("admin.importNotExport")}
            </p>

            {/* Deletions */}
            {preview.fromExport &&
              (preview.deletes.length > 0 ? (
                <div className="space-y-2 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs">
                  <p className="font-medium text-destructive">
                    {t("admin.importWillDelete", { count: preview.deletes.length })}
                  </p>
                  <ul className="space-y-0.5">
                    {preview.deletes.map((d) => (
                      <li key={d.username}>
                        <span className="font-medium">{d.username}</span>
                        {d.createdEvents > 0 && (
                          <span className="text-muted-foreground">
                            {" · "}
                            {t("admin.importEventCount", { count: d.createdEvents })}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {hasEvents && (
                    <label className="flex flex-wrap items-center gap-2 pt-1 font-medium">
                      {t("admin.importEventsTo")}
                      <select
                        value={eventsTo}
                        onChange={(e) => setEventsTo(e.target.value)}
                        className="rounded-md border border-input bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        {preview.transferCandidates.map((u) => (
                          <option key={u} value={u}>
                            {t("admin.importEventsTransfer", { name: u })}
                          </option>
                        ))}
                        <option value="">{t("admin.importEventsDelete")}</option>
                      </select>
                    </label>
                  )}
                </div>
              ) : (
                <p className="px-1 text-xs text-muted-foreground">{t("admin.importNothingDeleted")}</p>
              ))}
            {adminProtected.length > 0 && (
              <p className="px-1 text-xs text-muted-foreground">
                {t("admin.importProtectedAdmin", { names: adminProtected.join(", ") })}
              </p>
            )}
            {selfProtected && <p className="px-1 text-xs text-muted-foreground">{t("admin.importProtectedSelf")}</p>}

            {/* Access changes */}
            {preview.changed.length > 0 ? (
              <div className="space-y-2">
                <p className="font-medium">{t("admin.importChanges", { count: preview.changed.length })}</p>
                <div className="rounded-md border border-border">
                  {preview.changed.map((user) => (
                    <div key={user.username} className="border-b border-border px-3 py-2 last:border-0">
                      <p className="mb-1 text-xs font-semibold">
                        {user.username}{" "}
                        <span className="font-normal text-muted-foreground">· {t(`roles.${user.role}`)}</span>
                      </p>
                      <ul className="space-y-0.5 text-xs">
                        {user.changes.map((c) => (
                          <li key={c.page} className="flex flex-wrap items-center gap-1.5">
                            <span className="text-muted-foreground">{c.page}</span>
                            <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", LEVEL_CLASS[c.from])}>
                              {levelLabel(c.from)}
                            </span>
                            <span aria-hidden>→</span>
                            <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", LEVEL_CLASS[c.to])}>
                              {levelLabel(c.to)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="px-1 text-xs text-muted-foreground">{t("admin.importNoChanges")}</p>
            )}
            {preview.unchangedCount > 0 && (
              <p className="px-1 text-xs text-muted-foreground">
                {t("admin.importUnchanged", { count: preview.unchangedCount })}
              </p>
            )}

            {/* Skipped rows and notes */}
            {(preview.adminRows.length > 0 || preview.notFound.length > 0 || preview.issues.length > 0) && (
              <div className="space-y-1 rounded-md border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <p className="font-medium">{t("admin.importIssues")}</p>
                {preview.notFound.length > 0 && (
                  <p>{t("admin.importNotFound", { names: preview.notFound.map((n) => n.username).join(", ") })}</p>
                )}
                {preview.adminRows.length > 0 && (
                  <p>{t("admin.importAdminRows", { names: preview.adminRows.join(", ") })}</p>
                )}
                {preview.issues.map((issue, i) => (
                  <p key={i}>{issueText(issue)}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {error && <p className="mb-3 text-sm text-destructive">{error}</p>}

        <div className="mt-auto flex justify-end gap-3">
          <button onClick={onClose} className="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent">
            {t("common.cancel")}
          </button>
          <button
            onClick={apply}
            disabled={isPending || !preview || nothingToDo}
            className={cn(
              "rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50",
              preview && preview.deletes.length > 0
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {isPending && preview
              ? t("admin.importApplying")
              : nothingToDo
                ? t("admin.importNothingToDo")
                : t("admin.importApply")}
          </button>
        </div>
      </div>
    </div>
  );
}
