"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FormError, inputClass } from "@/components/sourcing/shared";
import { useT } from "@/lib/i18n/client";
import { createLaunchProduct, listLaunchFactories, updateLaunchProduct } from "@/lib/actions/launch-checklist";
import { FACTORY_MAX, PIC_MAX, SKU_MAX, todaySgt, type LaunchProduct } from "@/lib/launch-checklist";

type Factory = { name: string; picSc: string; picMo: string };

/** Add a SKU (starts its checklist) or edit one's basic information. */
export function LaunchProductDialog({
  open,
  product,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** null = new SKU. */
  product: LaunchProduct | null;
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-xl">
        {/* The popup unmounts when closed, so the form starts fresh from `product` each time. */}
        <ProductForm product={product} busy={busy} setBusy={setBusy} onClose={onClose} onSaved={onSaved} />
      </DialogContent>
    </Dialog>
  );
}

function ProductForm({
  product,
  busy,
  setBusy,
  onClose,
  onSaved,
}: {
  product: LaunchProduct | null;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const t = useT();
  const [factories, setFactories] = useState<Factory[]>([]);
  const [sku, setSku] = useState(product?.sku ?? "");
  const [factory, setFactory] = useState(product?.factory ?? "");
  const [startedOn, setStartedOn] = useState(product?.startedOn ?? todaySgt());
  // null = not ticked by hand yet: guessed from whether the factory is in Partners.
  const [newSupplierChoice, setNewSupplierChoice] = useState<boolean | null>(product ? product.newSupplier : null);
  const [picSc, setPicSc] = useState(product?.picScOverride ?? "");
  const [picMo, setPicMo] = useState(product?.picMoOverride ?? "");
  const [picVisual, setPicVisual] = useState(product?.picVisual ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listLaunchFactories().then(({ data }) => setFactories(data ?? []));
  }, []);

  const match = factories.find((f) => f.name.toLowerCase() === factory.trim().toLowerCase());

  const newSupplier = newSupplierChoice ?? (factory.trim() !== "" && !match);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!sku.trim()) return setError(t("launchChecklist.errors.skuRequired"));
    setBusy(true);
    setError(null);
    const input = { sku, factory, startedOn, newSupplier, picSc, picMo, picVisual };
    if (product) {
      const res = await updateLaunchProduct(product.id, input);
      setBusy(false);
      if (res.error) return setError(res.error);
      onSaved(product.id);
    } else {
      const res = await createLaunchProduct(input);
      setBusy(false);
      if (!res.data) return setError(res.error);
      onSaved(res.data.id);
    }
  }

  return (
    <form onSubmit={save} className="contents">
      <DialogHeader>
        <DialogTitle>
          {product ? t("launchChecklist.form.editTitle", { sku: product.sku }) : t("launchChecklist.form.addTitle")}
        </DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("launchChecklist.form.sku")} required>
            <input className={inputClass} value={sku} onChange={(e) => setSku(e.target.value)} maxLength={SKU_MAX} autoFocus required />
          </Field>
          <Field label={t("launchChecklist.form.factory")}>
            <input
              className={inputClass}
              value={factory}
              onChange={(e) => setFactory(e.target.value)}
              maxLength={FACTORY_MAX}
              list="launch-factories"
            />
            <datalist id="launch-factories">
              {factories.map((f) => (
                <option key={f.name} value={f.name} />
              ))}
            </datalist>
          </Field>
          <Field label={t("launchChecklist.form.startedOn")}>
            <input type="date" className={inputClass} value={startedOn} onChange={(e) => setStartedOn(e.target.value)} required />
            <span className="font-normal">{t("launchChecklist.form.startedHint")}</span>
          </Field>
          <label className="flex items-center gap-2 self-center text-sm">
            <Checkbox
              checked={newSupplier}
              onCheckedChange={(v) => setNewSupplierChoice(Boolean(v))}
            />
            {t("launchChecklist.form.newSupplier")}
          </label>
          <Field label={t("launchChecklist.form.picSc")}>
            <input
              className={inputClass}
              value={picSc}
              onChange={(e) => setPicSc(e.target.value)}
              maxLength={PIC_MAX}
              placeholder={match?.picSc ? t("launchChecklist.form.fromPartners", { name: match.picSc }) : ""}
            />
          </Field>
          <Field label={t("launchChecklist.form.picMo")}>
            <input
              className={inputClass}
              value={picMo}
              onChange={(e) => setPicMo(e.target.value)}
              maxLength={PIC_MAX}
              placeholder={match?.picMo ? t("launchChecklist.form.fromPartners", { name: match.picMo }) : ""}
            />
          </Field>
          <Field label={t("launchChecklist.form.picVisual")}>
            <input className={inputClass} value={picVisual} onChange={(e) => setPicVisual(e.target.value)} maxLength={PIC_MAX} />
          </Field>
        </div>
        <p className="text-xs text-muted-foreground">{t("launchChecklist.form.picBlank")}</p>
        <FormError>{error}</FormError>
      </DialogBody>
      <DialogFooter>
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
