"use client";

import { useRef, useState, useTransition } from "react";
import { Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { SyncNotice } from "@/components/import-export/sync-notice";
import { addPriceListSku, previewPriceListImport } from "@/lib/actions/price-list";
import { SubmitForApprovalDialog } from "@/components/library/submit-for-approval";
import type { RequestStatus } from "@/lib/library/constants";
import { FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS, usd, type Flexibility } from "@/lib/price-list";
import {
  CLEAR_WORD,
  IMPORT_COLUMNS,
  TEMPLATE_FILENAME,
  type ImportField,
  type PriceListImportPreview,
  type PriceSheetRow,
} from "@/lib/price-list-import";

const inputClass =
  "w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
export const primaryBtn =
  "inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryBtn =
  "inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";
const labelClass = "text-xs font-medium text-muted-foreground";

export const TEMPLATE_URL = "/api/price-list/template";

export function DownloadTemplateLink({ className }: { className?: string }) {
  return (
    <a href={TEMPLATE_URL} download={TEMPLATE_FILENAME} className={cn(secondaryBtn, className)}>
      <Download className="size-4" />
      Download template
    </a>
  );
}

// ── Add one SKU ──────────────────────────────────────────────────────────────────────────

const EMPTY_FORM = { sku: "", low: "", ideal: "", high: "", flexibility: "", pcsPerSet: "", storageUsd: "" };

export function AddSkuDialog({
  open,
  onOpenChange,
  suggestions,
  onAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Listed SKUs that have no range yet, offered as you type. */
  suggestions: string[];
  onAdded: (sku: string) => void;
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [wasOpen, setWasOpen] = useState(open);

  // Fresh form each time it opens (render-time reset, not an effect).
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(EMPTY_FORM);
      setError(null);
    }
  }

  const set = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await addPriceListSku(form);
      if (res.error) {
        setError(res.error);
        return;
      }
      onOpenChange(false);
      onAdded(res.data!.sku);
    });
  }

  const priceFields = [
    { key: "low", label: "Low" },
    { key: "ideal", label: "Ideal" },
    { key: "high", label: "High" },
  ] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Add SKU</DialogTitle>
            <DialogDescription>
              Add a SKU to the price list with its price range. Only the SKU is required; the rest can be filled in later.
            </DialogDescription>
          </DialogHeader>

          <label className="block space-y-1">
            <span className={labelClass}>SKU</span>
            <input
              autoFocus
              list="price-list-sku-suggestions"
              value={form.sku}
              onChange={set("sku")}
              className={cn(inputClass, "font-mono")}
            />
            <datalist id="price-list-sku-suggestions">
              {suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </label>

          <div className="grid grid-cols-3 gap-2">
            {priceFields.map((f) => (
              <label key={f.key} className="space-y-1">
                <span className={labelClass}>{f.label}</span>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                  <input
                    value={form[f.key]}
                    onChange={set(f.key)}
                    inputMode="decimal"
                    placeholder="0.00"
                    className={cn(inputClass, "pl-5 tabular-nums", f.key === "ideal" && "font-semibold")}
                  />
                </div>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className={labelClass}>Flexibility</span>
              <select value={form.flexibility} onChange={set("flexibility")} className={inputClass}>
                <option value="">Not set</option>
                {FLEXIBILITY_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className={labelClass}>Pcs per set</span>
              <input value={form.pcsPerSet} onChange={set("pcsPerSet")} inputMode="numeric" className={cn(inputClass, "tabular-nums")} />
            </label>
            <label className="space-y-1">
              <span className={labelClass}>Storage (USD)</span>
              <input value={form.storageUsd} onChange={set("storageUsd")} inputMode="decimal" className={cn(inputClass, "tabular-nums")} />
            </label>
          </div>

          <FlexibilityHint value={form.flexibility} />

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <button type="submit" disabled={pending || !form.sku.trim()} className={primaryBtn}>
              {pending ? "Adding…" : "Add SKU"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** One line on what the chosen Flexibility means, or the whole list when none is picked yet. */
export function FlexibilityHint({ value, className }: { value: string; className?: string }) {
  const picked = FLEXIBILITY_OPTIONS.find((o) => o === value) as Flexibility | undefined;
  return (
    <div className={cn("rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground", className)}>
      {picked ? (
        <p>
          <span className="font-medium text-foreground">{picked}:</span> {FLEXIBILITY_HELP[picked]}
        </p>
      ) : (
        <>
          <p className="mb-1 font-medium text-foreground">Flexibility: how far the price may move away from Ideal</p>
          <ul className="space-y-0.5">
            {FLEXIBILITY_OPTIONS.map((o) => (
              <li key={o}>
                <span className="font-medium text-foreground">{o}</span>: {FLEXIBILITY_HELP[o]}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// ── Import from Excel ────────────────────────────────────────────────────────────────────

function showValue(row: PriceSheetRow, key: ImportField) {
  const v = row[key];
  if (v === undefined) return <span className="text-muted-foreground/60">keep</span>;
  if (v === null) return <span className="text-amber-700 italic dark:text-amber-400">{CLEAR_WORD}</span>;
  if (key === "low" || key === "ideal" || key === "high") return usd(v as number);
  if (key === "storageUsd") return usd(v as number, 2);
  return String(v);
}

const SHORT_LABEL: Record<ImportField, string> = {
  low: "Low",
  ideal: "Ideal",
  high: "High",
  flexibility: "Flex",
  pcsPerSet: "Pcs",
  storageUsd: "Storage",
};

export function ImportPriceListSheet({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** After the file was submitted to the Central Library ("pending") or applied there ("approved"). */
  onImported: (status: RequestStatus) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PriceListImportPreview | null>(null);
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
      const res = await previewPriceListImport(fd);
      if (res.error) setError(res.error);
      else setPreview(res.data);
    });
  }

  // File imports go through the Central Library (approval + backup); it re-reads the file itself.
  function apply() {
    if (!file || !preview) return;
    setSubmitOpen(true);
  }

  const toDelete = preview?.sync.deletes.length ?? 0;
  const toWrite = preview ? preview.added + preview.updated : 0;
  const changes = toWrite + toDelete;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Import price list</SheetTitle>
          <SheetDescription>
            Upload the filled-in template. New SKUs are added and existing ones are updated. A blank cell keeps the current
            value, and typing &ldquo;{CLEAR_WORD}&rdquo; empties it. Nothing is deleted. A file from Export is the new
            truth instead: blank cells empty the value, and SKUs you deleted from it lose their range.
          </SheetDescription>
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
                <p className="text-muted-foreground">Drag an Excel file here, or</p>
                <button type="button" onClick={() => inputRef.current?.click()} disabled={pending} className={primaryBtn}>
                  Browse
                </button>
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
                {pending && <p className="text-xs text-muted-foreground">Reading file…</p>}
              </div>

              <div className="rounded-md border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                <p className="mb-2">
                  Don&apos;t have the file yet? Download the template, fill in one SKU per row and upload it here.
                </p>
                <DownloadTemplateLink />
                <p className="mt-3">Columns: {IMPORT_COLUMNS.map((c) => c.header).join(" · ")}. Only SKU is required.</p>
              </div>
            </>
          )}

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {preview && (
            <>
              {file && <p className="truncate text-xs text-muted-foreground">{file.name}</p>}
              <dl className="grid grid-cols-5 gap-2">
                {[
                  { label: "New", value: preview.added },
                  { label: "Updated", value: preview.updated },
                  { label: "Deleted", value: toDelete, bad: toDelete > 0 },
                  { label: "Unchanged", value: preview.unchanged },
                  { label: "Skipped", value: preview.errors.length, bad: preview.errors.length > 0 },
                ].map((s) => (
                  <div
                    key={s.label}
                    className={cn(
                      "rounded-lg border px-3 py-2",
                      s.bad ? "border-destructive/30 bg-destructive/5" : "border-border bg-muted/30"
                    )}
                  >
                    <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{s.label}</dt>
                    <dd className={cn("text-lg font-semibold tabular-nums", s.bad && "text-destructive")}>{s.value}</dd>
                  </div>
                ))}
              </dl>

              <SyncNotice sync={preview.sync} />

              {preview.errors.length > 0 && (
                <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs">
                  <p className="font-medium text-destructive">These rows won&apos;t be imported. Fix them and upload again:</p>
                  {preview.errors.map((e, i) => (
                    <p key={i}>
                      <span className="text-muted-foreground">Row {e.line}</span>
                      {e.sku && <span className="font-mono"> {e.sku}</span>}: {e.message}
                    </p>
                  ))}
                </div>
              )}

              {preview.warnings.length > 0 && (
                <div className="max-h-32 space-y-1 overflow-y-auto rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-400">
                  {preview.warnings.map((w, i) => (
                    <p key={i}>
                      Row {w.line}
                      {w.sku && <span className="font-mono"> {w.sku}</span>}: {w.message}
                    </p>
                  ))}
                </div>
              )}

              {preview.rows.length > 0 && (
                <div className="max-h-[45vh] overflow-auto rounded-md border border-border">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-muted text-left text-xs text-muted-foreground">
                      <tr>
                        <th className="px-3 py-1.5 font-medium">SKU</th>
                        {preview.columns.map((c) => (
                          <th key={c} className="px-3 py-1.5 text-right font-medium">
                            {SHORT_LABEL[c]}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((r) => (
                        <tr key={r.sku} className="border-t border-border">
                          <td className="px-3 py-1 font-mono text-xs">{r.sku}</td>
                          {preview.columns.map((c) => (
                            <td key={c} className="px-3 py-1 text-right text-xs tabular-nums">
                              {showValue(r, c)}
                            </td>
                          ))}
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
            <button type="button" onClick={reset} disabled={pending} className={secondaryBtn}>
              Start over
            </button>
          )}
          <button type="button" onClick={apply} disabled={!preview || changes === 0 || pending} className={primaryBtn}>
            {preview && changes === 0
              ? "Nothing to change"
              : toDelete > 0
                ? `Submit ${toWrite} SKU${toWrite === 1 ? "" : "s"}, delete ${toDelete}…`
                : `Submit ${toWrite} SKU${toWrite === 1 ? "" : "s"} for approval…`}
          </button>
        </SheetFooter>
        <SubmitForApprovalDialog
          open={submitOpen}
          onOpenChange={setSubmitOpen}
          target="price-list"
          file={file}
          summary={preview ? `${preview.added} new, ${preview.updated} updated, ${toDelete} deleted, ${preview.errors.length} skipped` : undefined}
          onDone={(status) => {
            handleOpenChange(false);
            onImported(status);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
