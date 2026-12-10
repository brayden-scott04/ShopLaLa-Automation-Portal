"use client";

import { useState } from "react";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { saveQuote, saveSupplier } from "@/lib/actions/sourcing";
import {
  MAX_FILE_BYTES,
  QUOTE_FIELDS,
  QUOTE_STATUSES,
  SUPPLIER_GROUPS,
  emptyQuoteFields,
  emptySupplierFields,
  type QuoteFields,
  type SourcingQuote,
  type SourcingSupplier,
  type SupplierFields,
} from "@/lib/sourcing-constants";
import { FormError, inputClass, statusLabel, uploadSourcingFile } from "./shared";

// ── 新增工厂 / 编辑工厂 ──────────────────────────────────────────────────────

export function FactoryDialog({
  open,
  productId,
  supplier,
  onClose,
  onSaved,
  onDelete,
}: {
  open: boolean;
  productId: string;
  /** null = new factory. */
  supplier: SourcingSupplier | null;
  onClose: () => void;
  onSaved: (id: string) => void;
  onDelete: (s: SourcingSupplier) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-4xl">
        <FactoryForm productId={productId} supplier={supplier} onClose={onClose} onSaved={onSaved} onDelete={onDelete} />
      </DialogContent>
    </Dialog>
  );
}

function FactoryForm({
  productId,
  supplier,
  onClose,
  onSaved,
  onDelete,
}: {
  productId: string;
  supplier: SourcingSupplier | null;
  onClose: () => void;
  onSaved: (id: string) => void;
  onDelete: (s: SourcingSupplier) => void;
}) {
  const t = useT();
  const [values, setValues] = useState<SupplierFields>(() => {
    const blank = emptySupplierFields();
    if (!supplier) return blank;
    for (const k of Object.keys(blank) as (keyof SupplierFields)[]) blank[k] = supplier[k];
    return blank;
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!values.company.trim()) return setError(t("sourcing.form.companyRequired"));
    setBusy(true);
    const res = await saveSupplier(productId, supplier?.id ?? null, values);
    setBusy(false);
    if (res.error || !res.data) return setError(res.error);
    onSaved(res.data.id);
  }

  return (
    <form onSubmit={save} className="contents">
      <DialogHeader>
        <DialogTitle>{supplier ? t("sourcing.form.editFactory") : t("sourcing.form.newFactory")}</DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          {SUPPLIER_GROUPS.map((group) => (
            <fieldset key={group.key} className="min-w-0 space-y-3 rounded-lg border p-3">
              <legend className="px-1 text-sm font-semibold">{t(`sourcing.supplierGroups.${group.key}`)}</legend>
              {group.fields.map((f) => (
                <label key={f} className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>
                    {t(`sourcing.supplierFields.${f}`)}
                    {f === "company" && <span className="ml-0.5 text-destructive">*</span>}
                  </span>
                  <input
                    className={inputClass}
                    value={values[f]}
                    required={f === "company"}
                    autoFocus={f === "company"}
                    onChange={(e) => setValues({ ...values, [f]: e.target.value })}
                  />
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <FormError>{error}</FormError>
      </DialogBody>
      <DialogFooter>
        {supplier && (
          <Button type="button" variant="destructive" className="sm:mr-auto" onClick={() => onDelete(supplier)} disabled={busy}>
            {t("sourcing.form.deleteFactory")}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? t("common.saving") : t("common.save")}
        </Button>
      </DialogFooter>
    </form>
  );
}

// ── 新增报价 / 编辑报价 ──────────────────────────────────────────────────────

const WIDE_FIELDS = new Set(["material", "remarks"]);

export function QuoteDialog({
  open,
  supplierId,
  quote,
  onClose,
  onSaved,
  onDelete,
}: {
  open: boolean;
  supplierId: string | null;
  /** null = new quote line. */
  quote: SourcingQuote | null;
  onClose: () => void;
  onSaved: (message: string | null) => void;
  onDelete: (q: SourcingQuote) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-6xl">
        {supplierId && <QuoteForm supplierId={supplierId} quote={quote} onClose={onClose} onSaved={onSaved} onDelete={onDelete} />}
      </DialogContent>
    </Dialog>
  );
}

function QuoteForm({
  supplierId,
  quote,
  onClose,
  onSaved,
  onDelete,
}: {
  supplierId: string;
  quote: SourcingQuote | null;
  onClose: () => void;
  onSaved: (message: string | null) => void;
  onDelete: (q: SourcingQuote) => void;
}) {
  const t = useT();
  const [values, setValues] = useState<QuoteFields>(() => {
    const blank = emptyQuoteFields();
    if (!quote) return blank;
    for (const f of QUOTE_FIELDS) blank[f] = quote[f];
    return blank;
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasPhoto = Boolean(quote?.imageId || quote?.imageUrl);
  const statusChoices = [...new Set<string>([...QUOTE_STATUSES, values.status])];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (photo && photo.size > MAX_FILE_BYTES) return setError(t("sourcing.form.photoTooLarge", { mb: MAX_FILE_BYTES / 1024 / 1024 }));
    setBusy(true);
    setError(null);
    const res = await saveQuote(supplierId, quote?.id ?? null, values);
    if (res.error || !res.data) {
      setBusy(false);
      return setError(res.error);
    }
    if (photo) {
      const up = await uploadSourcingFile(t, "quote_image", res.data.id, photo);
      if (up.error) {
        setBusy(false);
        return onSaved(t("sourcing.form.photoFailed", { error: up.error }));
      }
    }
    setBusy(false);
    onSaved(null);
  }

  const th = "border-b bg-muted/50 px-2 py-2 text-left text-xs font-medium whitespace-nowrap text-muted-foreground";
  return (
    <form onSubmit={save} className="contents">
      <DialogHeader>
        <DialogTitle>{quote ? t("sourcing.form.editQuote") : t("sourcing.form.newQuote")}</DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-3">
        <p className="text-sm text-muted-foreground">{t("sourcing.form.quoteHint")}</p>
        <div className="overflow-x-auto rounded-md border" role="region" tabIndex={0} aria-label={t("sourcing.form.quoteTable")}>
          <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th id="quote-field-image" className={th}>
                  {t("sourcing.quoteCols.image")}
                </th>
                {QUOTE_FIELDS.map((f) => (
                  <th key={f} id={`quote-field-${f}`} className={th}>
                    {t(`sourcing.quoteCols.${f}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="[&>td]:px-1.5 [&>td]:py-2 [&>td]:align-top">
                <td className="min-w-48">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    aria-labelledby="quote-field-image"
                    className={`${inputClass} file:mr-2 file:rounded file:border-0 file:bg-muted file:px-2 file:text-xs`}
                    onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                  />
                  {hasPhoto && !photo && <span className="mt-1 block text-xs text-muted-foreground">{t("sourcing.form.hasPhoto")}</span>}
                </td>
                {QUOTE_FIELDS.map((f) => (
                  <td key={f} className={cn(WIDE_FIELDS.has(f) ? "min-w-52" : "min-w-28")}>
                    {f === "status" ? (
                      <select
                        className={inputClass}
                        aria-labelledby="quote-field-status"
                        value={values.status}
                        onChange={(e) => setValues({ ...values, status: e.target.value })}
                      >
                        {statusChoices.map((s) => (
                          <option key={s} value={s}>
                            {statusLabel(t, s)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className={inputClass}
                        aria-labelledby={`quote-field-${f}`}
                        value={values[f]}
                        onChange={(e) => setValues({ ...values, [f]: e.target.value })}
                      />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <FormError>{error}</FormError>
      </DialogBody>
      <DialogFooter>
        {quote && (
          <Button type="button" variant="destructive" className="sm:mr-auto" onClick={() => onDelete(quote)} disabled={busy}>
            {t("sourcing.form.deleteQuote")}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? t("common.saving") : t("common.save")}
        </Button>
      </DialogFooter>
    </form>
  );
}
