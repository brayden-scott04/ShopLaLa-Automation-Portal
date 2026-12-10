"use client";

import { useState } from "react";
import { Check, Minus, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCanEdit } from "@/components/item-access";
import { ConfirmDialog, FormError, inputClass } from "@/components/sourcing/shared";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import {
  deleteLaunchProduct,
  saveLaunchStep,
  setLaunchCompleted,
  setLaunchPhaseNa,
  type LaunchStepInput,
} from "@/lib/actions/launch-checklist";
import {
  LAUNCH_PHASES,
  LAUNCH_STEPS,
  daysBetween,
  launchProgress,
  stepStatus,
  todaySgt,
  type LaunchPhase,
  type LaunchProduct,
  type LaunchStepDef,
} from "@/lib/launch-checklist";
import { LaunchProductDialog } from "./product-dialog";
import { PicLine, ProgressBar } from "./shared";

interface Props {
  product: LaunchProduct;
  onChanged: () => Promise<unknown>;
  onStatus: (text: string | null, error?: boolean) => void;
  onDeleted: () => void;
  onClose: () => void;
}

/** One SKU's checklist: a header, then every step grouped by phase. */
export function LaunchChecklist({ product: p, onChanged, onStatus, onDeleted, onClose }: Props) {
  const t = useT();
  const locale = useLocale();
  const canEdit = useCanEdit();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const prog = launchProgress(p);

  async function run(action: () => Promise<{ error: string | null }>) {
    setBusy(true);
    const { error } = await action();
    setBusy(false);
    onStatus(error ?? t("launchChecklist.saved"), Boolean(error));
    await onChanged();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border bg-background p-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-lg font-semibold">{p.sku}</h2>
            {p.factory && <span className="text-sm text-muted-foreground">{p.factory}</span>}
            {p.newSupplier && (
              <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-300">
                {t("launchChecklist.detail.newSupplier")}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span>
              <span className="text-muted-foreground">{t("launchChecklist.detail.asin")}: </span>
              {p.asin ?? <span className="text-muted-foreground">{t("launchChecklist.detail.noAsin")}</span>}
            </span>
            <span className="text-muted-foreground">
              {t("launchChecklist.detail.started", { date: formatDate(locale, p.startedOn) })} ·{" "}
              {t("launchChecklist.detail.day", { days: daysBetween(p.startedOn, todaySgt()) })}
            </span>
          </div>
          <div className="text-sm">
            <PicLine product={p} />
          </div>
          <div className="max-w-xs pt-1">
            <ProgressBar finished={prog.finished} total={prog.total} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canEdit && (
            <>
              <Button size="sm" variant="outline" onClick={() => setEditing(true)} disabled={busy}>
                {t("launchChecklist.detail.edit")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => run(() => setLaunchCompleted(p.id, !p.completedAt))}
              >
                {p.completedAt ? t("launchChecklist.detail.reopen") : t("launchChecklist.detail.complete")}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setConfirmDelete(true)} disabled={busy}>
                {t("launchChecklist.detail.delete")}
              </Button>
            </>
          )}
          <Button size="sm" variant="ghost" onClick={onClose} aria-label={t("launchChecklist.detail.close")}>
            <X className="size-4" />
          </Button>
        </div>
      </div>

      {LAUNCH_PHASES.map((phase, i) => (
        <PhaseCard
          key={phase}
          index={i + 1}
          phase={phase}
          product={p}
          busy={busy}
          onPhaseNa={(na) => run(() => setLaunchPhaseNa(p.id, phase, na))}
          onChanged={onChanged}
          onStatus={onStatus}
        />
      ))}

      <LaunchProductDialog
        open={editing}
        product={p}
        onClose={() => setEditing(false)}
        onSaved={() => {
          setEditing(false);
          onStatus(t("launchChecklist.saved"));
          onChanged();
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        title={t("launchChecklist.detail.deleteTitle")}
        description={t("launchChecklist.detail.deleteBody", { sku: p.sku })}
        confirmLabel={t("launchChecklist.detail.delete")}
        busy={busy}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setBusy(true);
          const { error } = await deleteLaunchProduct(p.id);
          setBusy(false);
          setConfirmDelete(false);
          onStatus(error ?? t("launchChecklist.deleted"), Boolean(error));
          if (!error) onDeleted();
        }}
      />
    </div>
  );
}

function PhaseCard({
  index,
  phase,
  product,
  busy,
  onPhaseNa,
  onChanged,
  onStatus,
}: {
  index: number;
  phase: LaunchPhase;
  product: LaunchProduct;
  busy: boolean;
  onPhaseNa: (na: boolean) => void;
  onChanged: () => Promise<unknown>;
  onStatus: (text: string | null, error?: boolean) => void;
}) {
  const t = useT();
  const canEdit = useCanEdit();
  const steps = LAUNCH_STEPS.filter((s) => s.phase === phase);
  const statuses = steps.map((s) => stepStatus(product, s.key));
  const finished = statuses.filter((s) => s.kind !== "open").length;
  // Only Inner box is optional as a whole; the phase button marks all its steps N/A at once.
  const wholePhaseOptional = steps.every((s) => s.optional);
  const allNa = statuses.every((s) => s.kind === "na");

  return (
    <section className="overflow-hidden rounded-lg border bg-background">
      <header className="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-2">
        <h3 className="text-sm font-semibold">
          {index}. {t(`launchChecklist.phases.${phase}`)}
        </h3>
        <div className="flex items-center gap-3">
          {canEdit && wholePhaseOptional && (
            <Button size="xs" variant="outline" disabled={busy} onClick={() => onPhaseNa(!allNa)}>
              {allNa ? t("launchChecklist.phaseNaUndo") : t("launchChecklist.phaseNa")}
            </Button>
          )}
          <span className="text-xs tabular-nums text-muted-foreground">
            {finished}/{steps.length}
          </span>
        </div>
      </header>
      <ul className="divide-y">
        {steps.map((s) => (
          <StepRow key={s.key} def={s} product={product} onChanged={onChanged} onStatus={onStatus} />
        ))}
      </ul>
    </section>
  );
}

function StepRow({
  def,
  product,
  onChanged,
  onStatus,
}: {
  def: LaunchStepDef;
  product: LaunchProduct;
  onChanged: () => Promise<unknown>;
  onStatus: (text: string | null, error?: boolean) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const canEdit = useCanEdit();
  const status = stepStatus(product, def.key);
  const stored = product.steps[def.key];
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save(input: LaunchStepInput) {
    setBusy(true);
    const { data, error } = await saveLaunchStep(product.id, def.key, input);
    setBusy(false);
    if (error) return onStatus(error, true);
    onStatus(data?.taskCreated ? t("launchChecklist.taskCreated") : t("launchChecklist.saved"));
    setEditing(false);
    await onChanged();
  }

  function toggle() {
    if (status.kind === "na") return setEditing(true);
    // A manual date is un-ticked; an open step (or an auto-filled one) is ticked as done today.
    const untick = status.kind === "done" && !status.auto;
    save({ doneOn: untick ? null : todaySgt(), note: status.note, na: false });
  }

  return (
    <li className={cn("px-4 py-2.5", status.kind === "na" && "opacity-60")}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={toggle}
          disabled={!canEdit || busy}
          title={status.kind === "done" && !status.auto ? t("launchChecklist.step.untick") : t("launchChecklist.step.tick")}
          aria-label={status.kind === "done" && !status.auto ? t("launchChecklist.step.untick") : t("launchChecklist.step.tick")}
          className={cn(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors disabled:cursor-default",
            status.kind === "done" && "border-emerald-500 bg-emerald-500 text-white",
            status.kind === "na" && "border-muted-foreground/40 bg-muted text-muted-foreground",
            status.kind === "open" && "border-muted-foreground/40 enabled:hover:border-emerald-500"
          )}
        >
          {status.kind === "done" && <Check className="size-3" strokeWidth={3} />}
          {status.kind === "na" && <Minus className="size-3" strokeWidth={3} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className={cn("text-sm font-medium", status.kind === "na" && "line-through")}>
            {t(`launchChecklist.steps.${def.key}.title`)}
          </div>
          <div className="text-xs text-muted-foreground">{t(`launchChecklist.steps.${def.key}.hint`)}</div>
          {status.note && !editing && (
            <div
              className={cn(
                "mt-1 whitespace-pre-wrap rounded border-l-2 px-2 py-1 text-xs",
                status.kind === "open"
                  ? "border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"
                  : "border-muted-foreground/30 text-muted-foreground"
              )}
            >
              {status.note}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-start gap-1">
          <div className="text-right text-sm">
            {status.kind === "done" && (
              <>
                <div className="whitespace-nowrap tabular-nums">{formatDate(locale, status.date)}</div>
                <div className="text-xs text-muted-foreground">
                  {status.auto
                    ? t("launchChecklist.step.auto")
                    : stored?.updatedBy
                      ? t("launchChecklist.step.by", { name: stored.updatedBy })
                      : null}
                </div>
              </>
            )}
            {status.kind === "na" && <span className="text-xs text-muted-foreground">{t("launchChecklist.step.na")}</span>}
            {status.kind === "open" && status.expected && (
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                {t("launchChecklist.step.expected", { date: formatDate(locale, status.expected) })}
              </span>
            )}
          </div>
          {canEdit && (
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => setEditing((e) => !e)}
              aria-label={t("launchChecklist.step.edit")}
              title={t("launchChecklist.step.edit")}
            >
              <Pencil className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {editing && (
        <StepEditor
          def={def}
          initialDate={status.kind === "done" ? status.date : status.kind === "open" ? (status.expected ?? todaySgt()) : todaySgt()}
          initialNote={status.note}
          isNa={status.kind === "na"}
          busy={busy}
          onSave={save}
          onCancel={() => setEditing(false)}
        />
      )}
    </li>
  );
}

function StepEditor({
  def,
  initialDate,
  initialNote,
  isNa,
  busy,
  onSave,
  onCancel,
}: {
  def: LaunchStepDef;
  initialDate: string;
  initialNote: string;
  isNa: boolean;
  busy: boolean;
  onSave: (input: LaunchStepInput) => void;
  onCancel: () => void;
}) {
  const t = useT();
  const [date, setDate] = useState(isNa ? "" : initialDate);
  const [note, setNote] = useState(initialNote);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="ml-8 mt-2 space-y-2 rounded-md border bg-muted/30 p-3">
      <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {t("launchChecklist.step.date")}
          <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {t("launchChecklist.step.note")}
          <textarea
            className={`${inputClass} min-h-16 resize-y`}
            value={note}
            maxLength={1000}
            placeholder={t("launchChecklist.step.notePlaceholder")}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
      </div>
      <FormError>{error}</FormError>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={busy}
          onClick={() => {
            setError(null);
            onSave({ doneOn: date || null, note, na: false });
          }}
        >
          {t("launchChecklist.step.save")}
        </Button>
        {def.optional && (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onSave({ doneOn: null, note, na: !isNa })}>
            {isNa ? t("launchChecklist.step.undoNa") : t("launchChecklist.step.notApplicable")}
          </Button>
        )}
        <Button size="sm" variant="outline" disabled={busy} onClick={() => onSave({ doneOn: null, note: "", na: false })}>
          {t("launchChecklist.step.clear")}
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={onCancel}>
          {t("common.cancel")}
        </Button>
      </div>
    </div>
  );
}
