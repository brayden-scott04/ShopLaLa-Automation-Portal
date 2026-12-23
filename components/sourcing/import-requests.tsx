"use client";

import { useRef, useState, useTransition } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { SyncNotice } from "@/components/import-export/sync-notice";
import { previewSourcingImport } from "@/lib/actions/sourcing";
import { SubmitForApprovalDialog } from "@/components/library/submit-for-approval";
import type { RequestStatus } from "@/lib/library/constants";
import {
  SOURCING_IMPORT_COLUMNS,
  SOURCING_TEMPLATE_FILENAME,
  type SourcingImportPreview,
  type SourcingSheetIssue,
} from "@/lib/sourcing-import";

export const SOURCING_TEMPLATE_URL = "/api/sourcing/template";

export function DownloadSourcingTemplate({ className }: { className?: string }) {
  const t = useT();
  return (
    <Button
      variant="outline"
      className={className}
      nativeButton={false}
      render={<a href={SOURCING_TEMPLATE_URL} download={SOURCING_TEMPLATE_FILENAME} />}
    >
      <Download /> {t("sourcing.import.downloadTemplate")}
    </Button>
  );
}

function IssueList({ title, issues, tone }: { title: string; issues: SourcingSheetIssue[]; tone: "error" | "warn" | "muted" }) {
  const t = useT();
  if (!issues.length) return null;
  return (
    <div
      className={cn(
        "max-h-44 space-y-1 overflow-y-auto rounded-md border px-4 py-3 text-xs",
        tone === "error" && "border-destructive/30 bg-destructive/5",
        tone === "warn" && "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
        tone === "muted" && "border-border bg-muted/30"
      )}
    >
      <p className={cn("font-medium", tone === "error" && "text-destructive")}>{title}</p>
      {issues.map((e, i) => (
        <p key={i}>
          <span className="text-muted-foreground">{t("sourcing.import.row", { line: e.line })}</span>
          {e.name && <span className="font-medium"> {e.name}</span>}: {e.message}
        </p>
      ))}
    </div>
  );
}

export function ImportRequestsSheet({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** After the file was submitted to the Central Library ("pending") or applied there ("approved"). */
  onImported: (status: RequestStatus) => void;
}) {
  const t = useT();
  const [dragging, setDragging] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<SourcingImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setDragging(false);
    setFile(null);
    setPreview(null);
    setError(null);
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset();
    onOpenChange(next);
  }

  function handleFile(f: File) {
    reset();
    setFile(f);
    const fd = new FormData();
    fd.set("file", f);
    start(async () => {
      const res = await previewSourcingImport(fd);
      if (res.error) setError(res.error);
      else setPreview(res.data);
    });
  }

  // File imports go through the Central Library (approval + backup); it re-reads the file itself.
  function apply() {
    if (!file || !preview) return;
    setSubmitOpen(true);
  }

  const toAdd = preview?.rows.length ?? 0;
  const toUpdate = preview?.updates.length ?? 0;
  const toDelete = preview?.sync.deletes.length ?? 0;
  const changes = toAdd + toUpdate + toDelete;
  const changedRows = preview
    ? [...preview.rows.map((r) => ({ ...r, isNew: true })), ...preview.updates.map((r) => ({ ...r, isNew: false }))].sort(
        (a, b) => a.line - b.line
      )
    : [];

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{t("sourcing.import.title")}</SheetTitle>
          <SheetDescription>{t("sourcing.import.description")}</SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4">
          {!preview && (
            <>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const f = e.dataTransfer.files[0];
                  if (f) handleFile(f);
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-8 text-center text-sm transition-colors",
                  dragging ? "border-primary bg-primary/5" : "border-input"
                )}
              >
                <p className="text-muted-foreground">{t("sourcing.import.drag")}</p>
                <Button type="button" onClick={() => inputRef.current?.click()} disabled={pending}>
                  {t("sourcing.import.browse")}
                </Button>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                    e.target.value = "";
                  }}
                />
                {pending && <p className="text-xs text-muted-foreground">{t("sourcing.import.reading")}</p>}
              </div>

              <div className="space-y-3 rounded-md border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                <p>{t("sourcing.import.help")}</p>
                <DownloadSourcingTemplate />
                <ul className="space-y-1">
                  {SOURCING_IMPORT_COLUMNS.map((c) => (
                    <li key={c.key}>
                      <span className="font-medium text-foreground">
                        {c.header}
                        {c.required && <span className="text-destructive"> *</span>}
                      </span>
                      : {c.note}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
          )}

          {preview && (
            <>
              {file && <p className="truncate text-xs text-muted-foreground">{file.name}</p>}
              <dl className="grid grid-cols-3 gap-2">
                {[
                  { label: t("sourcing.import.toAdd"), value: toAdd },
                  { label: t("sourcing.import.toUpdate"), value: toUpdate },
                  { label: t("sourcing.import.toDelete"), value: toDelete, bad: toDelete > 0 },
                  { label: t("sourcing.import.unchanged"), value: preview.unchanged },
                  { label: t("sourcing.import.duplicates"), value: preview.duplicates.length },
                  { label: t("sourcing.import.skipped"), value: preview.errors.length, bad: preview.errors.length > 0 },
                ].map((s) => (
                  <div
                    key={s.label}
                    className={cn("rounded-lg border px-3 py-2", s.bad ? "border-destructive/30 bg-destructive/5" : "border-border bg-muted/30")}
                  >
                    <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{s.label}</dt>
                    <dd className={cn("text-lg font-semibold tabular-nums", s.bad && "text-destructive")}>{s.value}</dd>
                  </div>
                ))}
              </dl>

              <SyncNotice sync={preview.sync} />

              <IssueList title={t("sourcing.import.errorsTitle")} issues={preview.errors} tone="error" />
              <IssueList title={t("sourcing.import.duplicatesTitle")} issues={preview.duplicates} tone="muted" />
              <IssueList title={t("sourcing.import.warningsTitle")} issues={preview.warnings} tone="warn" />

              {changedRows.length > 0 && (
                <div className="max-h-[45vh] overflow-auto rounded-md border border-border">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-muted text-left text-xs text-muted-foreground">
                      <tr>
                        <th className="px-3 py-1.5 font-medium">{t("sourcing.import.colRow")}</th>
                        <th className="px-3 py-1.5 font-medium">{t("sourcing.import.colChange")}</th>
                        <th className="px-3 py-1.5 font-medium">{t("sourcing.import.colProduct")}</th>
                        <th className="px-3 py-1.5 font-medium">{t("sourcing.import.colRequirements")}</th>
                        <th className="px-3 py-1.5 font-medium">{t("sourcing.import.colLinks")}</th>
                        <th className="px-3 py-1.5 font-medium">{t("sourcing.import.colSku")}</th>
                        <th className="px-3 py-1.5 text-right font-medium">{t("sourcing.import.colPriority")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {changedRows.map((r) => (
                        <tr key={r.line} className="border-t border-border align-top">
                          <td className="px-3 py-1.5 text-xs text-muted-foreground tabular-nums">{r.line}</td>
                          <td className="px-3 py-1.5 text-xs">
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 font-medium",
                                r.isNew ? "bg-primary/10 text-primary" : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                              )}
                            >
                              {r.isNew ? t("sourcing.import.changeNew") : t("sourcing.import.changeUpdate")}
                            </span>
                          </td>
                          <td className="px-3 py-1.5 font-medium break-words">{r.name}</td>
                          <td className="px-3 py-1.5 text-xs">
                            <p className="line-clamp-3 whitespace-pre-line" title={r.description}>
                              {r.description}
                            </p>
                          </td>
                          <td className="px-3 py-1.5 text-xs tabular-nums" title={r.refs.map((x) => x.url).join("\n")}>
                            {r.refs.length}
                          </td>
                          <td className="px-3 py-1.5 text-xs break-words">{r.sku}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums">{r.priority}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        <SheetFooter className="flex-row flex-wrap justify-end gap-2">
          {preview && (
            <Button variant="outline" onClick={reset} disabled={pending}>
              {t("sourcing.import.startOver")}
            </Button>
          )}
          <Button onClick={apply} disabled={!preview || changes === 0 || pending}>
            {preview && changes === 0 ? t("sourcing.import.nothingToAdd") : t("library.submit.title")}
          </Button>
        </SheetFooter>
        <SubmitForApprovalDialog
          open={submitOpen}
          onOpenChange={setSubmitOpen}
          target="sourcing-products"
          file={file}
          summary={preview ? t("library.changeSummary", { added: toAdd, updated: toUpdate, deleted: toDelete }) : undefined}
          onDone={(status) => {
            handleOpenChange(false);
            onImported(status);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
