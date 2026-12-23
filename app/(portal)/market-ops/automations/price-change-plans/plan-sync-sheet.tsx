"use client";

import { useRef, useState, useTransition } from "react";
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
import { formatMoney } from "@/lib/amazon/marketplaces";
import { previewPlanSync, type PlanSyncPreview } from "@/lib/actions/price-plan-sync";
import { SubmitForApprovalDialog } from "@/components/library/submit-for-approval";

const TYPE_LABEL = { your_price: "Your Price", sale_price: "Sale Price" } as const;

/**
 * Upload an edited Export of this page: changed targets and steps are saved, new rows start
 * plans, and plans left out of the file stay as they are. Preview first, then apply.
 */
export function PlanSyncSheet({
  open,
  onOpenChange,
  onApplied,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplied: (message: string) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PlanSyncPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<{ sku: string; error: string }[] | null>(null);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setDragging(false);
    setFile(null);
    setPreview(null);
    setError(null);
    setSkipped(null);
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
      const res = await previewPlanSync(fd);
      if (res.error) setError(res.error);
      else setPreview(res.data);
    });
  }

  const [submitOpen, setSubmitOpen] = useState(false);

  // File imports go through the Central Library (approval + backup); what was applied, and any
  // skipped SKUs, show on the request there.
  function apply() {
    if (!file) return;
    setSubmitOpen(true);
  }

  const changes = (preview?.updates.length ?? 0) + (preview?.creates.length ?? 0);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Import plan changes</SheetTitle>
          <SheetDescription>
            Upload a file from Export after editing it. Changed Target Price and Step values are saved, a new row starts a
            plan from Amazon&apos;s current price, and plans you leave out of the file stay as they are. Nothing is
            cancelled.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4">
          {!preview && !skipped && (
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
              <p className="text-muted-foreground">Drag the edited export here, or</p>
              <Button type="button" size="sm" onClick={() => inputRef.current?.click()} disabled={pending}>
                Browse
              </Button>
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                  e.target.value = "";
                }}
              />
              {pending && <p className="text-xs text-muted-foreground">Reading file…</p>}
            </div>
          )}

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {skipped && (
            <div className="max-h-[50vh] space-y-1 overflow-y-auto rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
              <p className="font-medium">These rows weren&apos;t applied:</p>
              {skipped.map((s, i) => (
                <p key={i}>
                  <span className="font-mono">{s.sku}</span>: {s.error}
                </p>
              ))}
            </div>
          )}

          {preview && (
            <>
              {file && <p className="truncate text-xs text-muted-foreground">{file.name}</p>}
              <dl className="grid grid-cols-4 gap-2">
                {[
                  { label: "Update", value: preview.updates.length },
                  { label: "New plans", value: preview.creates.length },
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
              {preview.notInFile > 0 && (
                <p className="text-xs text-muted-foreground">
                  {preview.notInFile} active plan{preview.notInFile === 1 ? " isn't" : "s aren't"} in the file and{" "}
                  {preview.notInFile === 1 ? "stays" : "stay"} as {preview.notInFile === 1 ? "it is" : "they are"}.
                </p>
              )}

              {preview.errors.length > 0 && (
                <div className="max-h-40 space-y-1 overflow-y-auto rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs">
                  <p className="font-medium text-destructive">These rows won&apos;t be imported:</p>
                  {preview.errors.map((e, i) => (
                    <p key={i}>
                      <span className="text-muted-foreground">Row {e.line}</span>
                      {e.sku && <span className="font-mono"> {e.sku}</span>}: {e.message}
                    </p>
                  ))}
                </div>
              )}

              {changes > 0 && (
                <div className="max-h-[45vh] overflow-auto rounded-md border border-border">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-muted text-left text-xs text-muted-foreground">
                      <tr>
                        <th className="px-3 py-1.5 font-medium">SKU</th>
                        <th className="px-3 py-1.5 font-medium">Plan</th>
                        <th className="px-3 py-1.5 text-right font-medium">Target</th>
                        <th className="px-3 py-1.5 text-right font-medium">Step</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.updates.map((u) => (
                        <tr key={u.id} className="border-t border-border">
                          <td className="px-3 py-1 font-mono text-xs">{u.sku}</td>
                          <td className="px-3 py-1 text-xs">
                            {u.marketplace} · {TYPE_LABEL[u.priceType]}
                          </td>
                          <td className="px-3 py-1 text-right text-xs tabular-nums">
                            {u.fromTarget !== u.targetPrice && (
                              <span className="text-muted-foreground line-through">{formatMoney(u.fromTarget, u.marketplace)} </span>
                            )}
                            {formatMoney(u.targetPrice, u.marketplace)}
                          </td>
                          <td className="px-3 py-1 text-right text-xs tabular-nums">
                            {u.fromStep !== u.step && (
                              <span className="text-muted-foreground line-through">{formatMoney(u.fromStep, u.marketplace)} </span>
                            )}
                            {formatMoney(u.step, u.marketplace)}
                          </td>
                        </tr>
                      ))}
                      {preview.creates.map((c) => (
                        <tr key={c.line} className="border-t border-border">
                          <td className="px-3 py-1 font-mono text-xs">{c.sku}</td>
                          <td className="px-3 py-1 text-xs">
                            {c.marketplace} · {TYPE_LABEL[c.priceType]}{" "}
                            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary">New</span>
                          </td>
                          <td className="px-3 py-1 text-right text-xs tabular-nums">{formatMoney(c.targetPrice, c.marketplace)}</td>
                          <td className="px-3 py-1 text-right text-xs tabular-nums">{formatMoney(c.step, c.marketplace)}</td>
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
          {(preview || skipped) && (
            <Button variant="outline" onClick={reset} disabled={pending}>
              Start over
            </Button>
          )}
          {!skipped && (
            <Button onClick={apply} disabled={!preview || changes === 0 || pending}>
              {preview && changes === 0 ? "Nothing to change" : `Submit ${changes} change${changes === 1 ? "" : "s"} for approval…`}
            </Button>
          )}
        </SheetFooter>
        <SubmitForApprovalDialog
          open={submitOpen}
          onOpenChange={setSubmitOpen}
          target="price-change-plans"
          file={file}
          summary={preview ? `${preview.updates.length} plan(s) updated, ${preview.creates.length} new plan(s), ${preview.errors.length} skipped` : undefined}
          onDone={(status) => {
            handleOpenChange(false);
            onApplied(status === "approved" ? "Plan changes applied through the Central Library." : "Plan changes submitted to the Central Library for approval.");
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
