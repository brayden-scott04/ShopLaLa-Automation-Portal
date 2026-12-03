"use client";

import { useState } from "react";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { saveSourcingProduct } from "@/lib/actions/sourcing";
import {
  STAGE_LABELS,
  formatRefs,
  parseRefs,
  type SourcingProductSummary,
  type SourcingStage,
} from "@/lib/sourcing-constants";
import { Field, inputClass, uploadSourcingFile } from "./shared";

/** "Move to" choices offered when editing a request that is already past To source. */
const MOVE_OPTIONS: Partial<Record<SourcingStage, SourcingStage[]>> = {
  found: ["pending", "history"],
  history: ["pending", "found"],
};

type SavedHandler = (id: string, movedTo: SourcingStage | null, message: string) => void;

export function ProductDialog({
  open,
  product,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** null = new request. */
  product: SourcingProductSummary | null;
  onClose: () => void;
  onSaved: SavedHandler;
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
  onSaved: SavedHandler;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [priority, setPriority] = useState(String(product?.priority ?? 3));
  const [refs, setRefs] = useState(product ? formatRefs(product.refs) : "");
  const [sku, setSku] = useState(product?.sku ?? "/");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState<File | null>(null);
  const [moveTo, setMoveTo] = useState<"" | SourcingStage>("");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const parsedRefs = parseRefs(refs);
    if (!name.trim() || !description.trim() || (!parsedRefs.length && !image && !product?.referenceImage)) {
      setError("Fill in the product name and requirements, and give a reference link or a reference image.");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await saveSourcingProduct({
      id: product?.id,
      name,
      refs: parsedRefs,
      sku,
      description,
      priority: Number(priority),
      moveTo: moveTo || null,
      hasPendingImage: Boolean(image),
    });
    if (!res.data) {
      setBusy(false);
      setError(res.error ?? "Save failed");
      return;
    }
    if (image) {
      const up = await uploadSourcingFile("reference_image", res.data.id, image);
      if (up.error) {
        setBusy(false);
        // The request itself is saved; only the image failed.
        onSaved(res.data.id, moveTo || null, `Saved, but the reference image didn't upload: ${up.error}`);
        return;
      }
    }
    setBusy(false);
    onSaved(res.data.id, moveTo || null, product ? `Saved "${name.trim()}".` : `Added "${name.trim()}" to To source.`);
  }

  const moveOptions = product ? MOVE_OPTIONS[product.stage] : undefined;
  const title = !product ? "New product request" : product.stage === "history" ? "Edit archived request" : "Edit product request";

  return (
    <>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Give at least one reference: an Amazon link or a reference image.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" required>
              <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Sub-category name" maxLength={120} autoFocus />
            </Field>
            <Field label="Priority (1 highest, 5 lowest)" required>
              <select className={inputClass} value={priority} onChange={(e) => setPriority(e.target.value)}>
                {["1", "2", "3", "4", "5"].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Amazon links (one per line, an optional note after a space)">
                <textarea
                  className={`${inputClass} min-h-20 resize-y`}
                  value={refs}
                  onChange={(e) => setRefs(e.target.value)}
                  placeholder="https://www.amazon.com/dp/… similar style, larger size"
                />
              </Field>
            </div>
            <Field label={product?.referenceImage ? "Reference image (choose to replace)" : "Reference image (instead of a link)"}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className={`${inputClass} file:mr-2 file:rounded file:border-0 file:bg-muted file:px-2 file:text-xs`}
                onChange={(e) => setImage(e.target.files?.[0] ?? null)}
              />
              {product?.referenceImage && !image && (
                <span className="text-xs font-normal">Current: {product.referenceImage.fileName}</span>
              )}
            </Field>
            <Field label="Reference SKU">
              <input className={inputClass} value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Separate several with commas; / if none" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Requirements" required>
                <textarea
                  className={`${inputClass} min-h-24 resize-y`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What to find: colours, sizes, pieces per set…"
                />
              </Field>
            </div>
            {moveOptions && product && (
              <Field label="Move to">
                <select className={inputClass} value={moveTo} onChange={(e) => setMoveTo(e.target.value as SourcingStage | "")}>
                  <option value="">Keep in {STAGE_LABELS[product.stage]}</option>
                  {moveOptions.map((s) => (
                    <option key={s} value={s}>
                      {STAGE_LABELS[s]}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-normal">Takes effect when you save. Suppliers and quotes are kept.</span>
              </Field>
            )}
          </div>
          {error && (
            <p role="alert" className="border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
              {error}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={save} disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
    </>
  );
}
