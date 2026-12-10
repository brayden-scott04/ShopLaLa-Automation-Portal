"use client";

import { useState } from "react";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { saveSourcingProduct } from "@/lib/actions/sourcing";
import { formatRefs, isHttpUrl, parseRefs, type SourcingProductSummary } from "@/lib/sourcing-constants";
import { Field, FormError, inputClass, uploadSourcingFile } from "./shared";

/** 新增新品 / 编辑新品. Only the name is required, as in the prototype. */
export function ProductDialog({
  open,
  product,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** null = new product. */
  product: SourcingProductSummary | null;
  onClose: () => void;
  onSaved: (id: string, message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-2xl">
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
  product: SourcingProductSummary | null;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onClose: () => void;
  onSaved: (id: string, message: string) => void;
}) {
  const t = useT();
  const [name, setName] = useState(product?.name ?? "");
  const [sku, setSku] = useState(product?.sku ?? "");
  const [priority, setPriority] = useState(String(product?.priority ?? 3));
  const [refs, setRefs] = useState(product ? formatRefs(product.refs) : "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const parsedRefs = parseRefs(refs);
    if (!name.trim()) return setError(t("sourcing.form.nameRequired"));
    if (parsedRefs.some((r) => !isHttpUrl(r.url))) return setError(t("sourcing.form.refsInvalid"));
    setBusy(true);
    setError(null);
    const res = await saveSourcingProduct({ id: product?.id, name, refs: parsedRefs, sku, description, priority: Number(priority) });
    if (!res.data) {
      setBusy(false);
      setError(res.error);
      return;
    }
    if (image) {
      const up = await uploadSourcingFile(t, "reference_image", res.data.id, image);
      if (up.error) {
        setBusy(false);
        // The product itself is saved; only the image failed.
        onSaved(res.data.id, t("sourcing.form.imageFailed", { error: up.error }));
        return;
      }
    }
    setBusy(false);
    onSaved(res.data.id, t("sourcing.saved"));
  }

  return (
    <form onSubmit={save} className="contents">
      <DialogHeader>
        <DialogTitle>{product ? t("sourcing.form.editProduct") : t("sourcing.form.newProduct")}</DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("sourcing.form.name")} required>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoFocus required />
          </Field>
          <Field label={t("sourcing.form.sku")}>
            <input className={inputClass} value={sku} onChange={(e) => setSku(e.target.value)} maxLength={500} />
          </Field>
          <Field label={t("sourcing.form.priority")}>
            <select className={inputClass} value={priority} onChange={(e) => setPriority(e.target.value)}>
              {["1", "2", "3", "4", "5"].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Field>
          <Field label={t("sourcing.form.referenceImage")}>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className={`${inputClass} file:mr-2 file:rounded file:border-0 file:bg-muted file:px-2 file:text-xs`}
              onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            />
            {product?.referenceImage && !image && (
              <span className="truncate text-xs font-normal">{t("sourcing.form.currentImage", { name: product.referenceImage.fileName })}</span>
            )}
          </Field>
          <Field label={t("sourcing.form.refs")} wide>
            <textarea className={`${inputClass} min-h-20 resize-y`} value={refs} onChange={(e) => setRefs(e.target.value)} />
          </Field>
          <Field label={t("sourcing.form.description")} wide>
            <textarea className={`${inputClass} min-h-24 resize-y`} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
        </div>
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
