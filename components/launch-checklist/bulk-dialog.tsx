"use client";

import { useState } from "react";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { FormError, inputClass } from "@/components/sourcing/shared";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { bulkSaveLaunchSteps, type LaunchBulkAction, type LaunchBulkResult } from "@/lib/actions/launch-checklist";
import {
  LAUNCH_PHASES,
  LAUNCH_STEPS,
  stepStatus,
  todaySgt,
  type LaunchProduct,
  type LaunchStepKey,
} from "@/lib/launch-checklist";

/** Ticks (or marks N/A, or clears) the chosen steps for every selected SKU at once. */
export function LaunchBulkDialog({
  open,
  products,
  onClose,
  onDone,
}: {
  open: boolean;
  /** The selected SKUs. */
  products: LaunchProduct[];
  onClose: () => void;
  onDone: (result: LaunchBulkResult) => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        {/* Unmounts when closed, so every opening starts with nothing ticked. */}
        <BulkForm products={products} busy={busy} setBusy={setBusy} onClose={onClose} onDone={onDone} />
      </DialogContent>
    </Dialog>
  );
}

function BulkForm({
  products,
  busy,
  setBusy,
  onClose,
  onDone,
}: {
  products: LaunchProduct[];
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onClose: () => void;
  onDone: (result: LaunchBulkResult) => void;
}) {
  const t = useT();
  const [action, setAction] = useState<LaunchBulkAction>("done");
  const [date, setDate] = useState(todaySgt());
  const [overwrite, setOverwrite] = useState(false);
  const [keys, setKeys] = useState<Set<LaunchStepKey>>(new Set());
  const [error, setError] = useState<string | null>(null);

  // N/A only exists for optional steps, so the other steps can't be picked in that mode.
  const selectable = (key: LaunchStepKey) => action !== "na" || Boolean(LAUNCH_STEPS.find((s) => s.key === key)?.optional);
  const chosen = [...keys].filter(selectable);

  /** How many of the selected SKUs already have this step finished (done or N/A). */
  const finishedCount = (key: LaunchStepKey) => products.filter((p) => stepStatus(p, key).kind !== "open").length;

  function toggle(key: LaunchStepKey, on: boolean) {
    setKeys((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  function togglePhase(phaseKeys: LaunchStepKey[], on: boolean) {
    setKeys((prev) => {
      const next = new Set(prev);
      for (const k of phaseKeys) {
        if (on) next.add(k);
        else next.delete(k);
      }
      return next;
    });
  }

  async function apply() {
    if (!chosen.length) return setError(t("launchChecklist.bulk.noSteps"));
    setBusy(true);
    setError(null);
    const res = await bulkSaveLaunchSteps({
      productIds: products.map((p) => p.id),
      stepKeys: chosen,
      action,
      date: action === "done" ? date : null,
      overwrite,
    });
    setBusy(false);
    if (!res.data) return setError(res.error);
    onDone(res.data);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("launchChecklist.bulk.title", { count: products.length })}</DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-4">
        <p className="line-clamp-2 text-xs text-muted-foreground" title={products.map((p) => p.sku).join(", ")}>
          {products.map((p) => p.sku).join(", ")}
        </p>

        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground">{t("launchChecklist.bulk.action")}</div>
            <SegmentedControl
              value={action}
              onValueChange={(v) => setAction(v)}
              options={[
                { value: "done", label: t("launchChecklist.bulk.markDone") },
                { value: "na", label: t("launchChecklist.bulk.markNa") },
                { value: "clear", label: t("launchChecklist.bulk.clear") },
              ]}
            />
          </div>
          {action === "done" && (
            <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              {t("launchChecklist.step.date")}
              <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
          )}
        </div>

        {action !== "clear" && (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={overwrite} onCheckedChange={(v) => setOverwrite(Boolean(v))} />
            {t("launchChecklist.bulk.overwrite")}
          </label>
        )}
        <p className="text-xs text-muted-foreground">
          {action === "clear" ? t("launchChecklist.bulk.clearHint") : t("launchChecklist.bulk.notesKept")}
        </p>

        <div className="max-h-[45vh] space-y-3 overflow-y-auto rounded-md border p-3">
          {LAUNCH_PHASES.map((phase, i) => {
            const phaseKeys = LAUNCH_STEPS.filter((s) => s.phase === phase && selectable(s.key)).map((s) => s.key);
            if (!phaseKeys.length) return null;
            const ticked = phaseKeys.filter((k) => keys.has(k)).length;
            return (
              <div key={phase} className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <Checkbox
                    checked={ticked === phaseKeys.length}
                    indeterminate={ticked > 0 && ticked < phaseKeys.length}
                    onCheckedChange={(v) => togglePhase(phaseKeys, Boolean(v))}
                  />
                  {i + 1}. {t(`launchChecklist.phases.${phase}`)}
                </label>
                <ul className="ml-6 space-y-1">
                  {phaseKeys.map((key) => {
                    const finished = finishedCount(key);
                    return (
                      <li key={key}>
                        <label className="flex items-center gap-2 text-sm">
                          <Checkbox checked={keys.has(key)} onCheckedChange={(v) => toggle(key, Boolean(v))} />
                          <span className="flex-1">{t(`launchChecklist.steps.${key}.title`)}</span>
                          <span
                            className={cn(
                              "text-xs tabular-nums",
                              finished === products.length ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"
                            )}
                          >
                            {t("launchChecklist.bulk.finishedOf", { done: finished, total: products.length })}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        <FormError>{error}</FormError>
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
          {t("common.cancel")}
        </Button>
        <Button type="button" onClick={apply} disabled={busy || !chosen.length}>
          {busy ? t("common.saving") : t("launchChecklist.bulk.apply", { count: chosen.length })}
        </Button>
      </DialogFooter>
    </>
  );
}
