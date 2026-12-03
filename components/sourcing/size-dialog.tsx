"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  MAX_PACKS,
  PACK_STRUCTURES,
  PACK_STRUCTURE_LABELS,
  emptyPack,
  type PackStructure,
  type QuotePack,
  type QuoteSize,
} from "@/lib/sourcing-constants";
import { Field, inputClass } from "./shared";

/**
 * One size of a quote: its name, detailed dimensions, and a price + carton details per pack
 * quantity ("2-pack", "4-pack"…). Edits stay local until Done, which saves the quote's whole
 * size list. `sizeName` null = adding a new size.
 */
interface SizeProps {
  sizes: QuoteSize[];
  sizeName: string | null;
  readOnly: boolean;
  onSave: (sizes: QuoteSize[]) => Promise<string | null>;
  onClose: () => void;
}

export function SizeDialog({ open, ...props }: SizeProps & { open: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && props.onClose()}>
      <DialogContent className="sm:max-w-2xl">
        {/* The popup unmounts when closed, so the form starts fresh each time it opens. */}
        <SizeForm {...props} busy={busy} setBusy={setBusy} />
      </DialogContent>
    </Dialog>
  );
}

function initialDraft(sizes: QuoteSize[], sizeName: string | null): QuoteSize {
  const existing = sizeName !== null ? sizes.find((s) => s.name === sizeName) : undefined;
  return existing ? structuredClone(existing) : { name: "", dimensions: "", packs: [emptyPack("2")] };
}

function SizeForm({
  sizes,
  sizeName,
  readOnly,
  onSave,
  onClose,
  busy,
  setBusy,
}: SizeProps & { busy: boolean; setBusy: (busy: boolean) => void }) {
  const [draft, setDraft] = useState<QuoteSize>(() => initialDraft(sizes, sizeName));
  const [selected, setSelected] = useState<string | null>(() => draft.packs[0]?.qty ?? null);
  const [newQty, setNewQty] = useState("");
  const [error, setError] = useState<string | null>(null);

  const pack = draft.packs.find((p) => p.qty === selected) ?? null;

  function setPack(patch: Partial<QuotePack>) {
    setDraft((d) => ({ ...d, packs: d.packs.map((p) => (p.qty === selected ? { ...p, ...patch } : p)) }));
  }

  function addPack() {
    const n = Number(newQty);
    if (!Number.isInteger(n) || n < 1 || n > 99999) {
      setError("Enter a whole number of pieces, e.g. 4.");
      return;
    }
    const qty = String(n);
    if (!draft.packs.some((p) => p.qty === qty)) {
      if (draft.packs.length >= MAX_PACKS) {
        setError(`A size can have at most ${MAX_PACKS} pack quantities.`);
        return;
      }
      setDraft((d) => ({ ...d, packs: [...d.packs, emptyPack(qty)] }));
    }
    setSelected(qty);
    setNewQty("");
    setError(null);
  }

  function removePack(qty: string) {
    const rest = draft.packs.filter((p) => p.qty !== qty);
    setDraft((d) => ({ ...d, packs: rest }));
    if (selected === qty) setSelected(rest[0]?.qty ?? null);
  }

  async function commit(next: QuoteSize[]) {
    setBusy(true);
    const err = await onSave(next);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  }

  function done() {
    const name = draft.name.trim();
    if (!name) {
      setError("Enter a size name, e.g. 9 in or 25 cm.");
      return;
    }
    if (sizes.some((s) => s.name === name && s.name !== sizeName)) {
      setError(`This quote already has a size called "${name}".`);
      return;
    }
    const clean = { ...draft, name };
    commit(sizeName === null ? [...sizes, clean] : sizes.map((s) => (s.name === sizeName ? clean : s)));
  }

  const ro = readOnly;
  const title = sizeName === null ? "Add size" : `${sizeName}${pack ? ` · ${pack.qty}-pack` : ""}`;

  return (
    <>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Price and carton details for each pack quantity of this size. Check the price unit and pieces per set.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Size name" required>
              <input className={inputClass} value={draft.name} readOnly={ro} maxLength={40} autoFocus={sizeName === null} placeholder="e.g. 9 in, 10 in or 25 cm" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label="Detailed product dimensions">
              <input className={inputClass} value={draft.dimensions} readOnly={ro} placeholder="Top / base diameter, height + unit" onChange={(e) => setDraft({ ...draft, dimensions: e.target.value })} />
            </Field>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Pack quantity</p>
            <div className="flex flex-wrap items-center gap-2">
              {draft.packs.map((p) => (
                <span key={p.qty} className="inline-flex">
                  <button
                    type="button"
                    onClick={() => setSelected(p.qty)}
                    className={cn(
                      "h-8 border px-3 text-sm",
                      ro ? "rounded-md" : "rounded-l-md",
                      selected === p.qty ? "border-primary/50 bg-primary/10 font-medium text-foreground" : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    {p.qty}-pack
                    {!p.price && <span className="ml-1 text-xs text-muted-foreground">· no price</span>}
                  </button>
                  {!ro && (
                    <button type="button" aria-label={`Remove ${p.qty}-pack`} onClick={() => removePack(p.qty)} className="h-8 rounded-r-md border border-l-0 border-border px-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                      <X className="size-3.5" />
                    </button>
                  )}
                </span>
              ))}
              {!ro && (
                <span className="inline-flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addPack())}
                    placeholder="Pieces"
                    className={cn(inputClass, "h-8 w-24")}
                  />
                  <Button variant="outline" size="sm" onClick={addPack}>
                    <Plus /> Add
                  </Button>
                </span>
              )}
            </div>
          </div>

          {pack ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`Price · ${pack.qty}-pack`} required>
                <span className="relative block">
                  <input className={cn(inputClass, "pr-8")} value={pack.price} readOnly={ro} placeholder="e.g. 20/set" onChange={(e) => setPack({ price: e.target.value })} />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm">¥</span>
                </span>
              </Field>
              <Field label="Tax & shipping terms">
                <input className={inputClass} value={pack.costTerms} readOnly={ro} placeholder="e.g. tax included, shipping extra" onChange={(e) => setPack({ costTerms: e.target.value })} />
              </Field>
              <Field label="Packaging structure">
                <select className={inputClass} value={pack.structure} disabled={ro} onChange={(e) => setPack({ structure: e.target.value as PackStructure })}>
                  {PACK_STRUCTURES.map((s) => (
                    <option key={s} value={s}>
                      {PACK_STRUCTURE_LABELS[s]}
                    </option>
                  ))}
                </select>
              </Field>
              {pack.structure === "inner_outer" && (
                <Field label="Inner carton (cm)">
                  <input className={inputClass} value={pack.inner} readOnly={ro} placeholder="L × W × H" onChange={(e) => setPack({ inner: e.target.value })} />
                </Field>
              )}
              <Field label={pack.structure === "single" ? "Box size (cm)" : "Outer carton (cm)"}>
                <input className={inputClass} value={pack.outer} readOnly={ro} placeholder="L × W × H" onChange={(e) => setPack({ outer: e.target.value })} />
              </Field>
              <Field label="Sets per carton">
                <input className={inputClass} value={pack.perCarton} readOnly={ro} placeholder="e.g. 12 sets / carton" onChange={(e) => setPack({ perCarton: e.target.value })} />
              </Field>
              <Field label="Gross weight per carton (kg)">
                <input className={inputClass} value={pack.weight} readOnly={ro} placeholder="Weight" onChange={(e) => setPack({ weight: e.target.value })} />
              </Field>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No pack quantities yet{ro ? "." : ". Enter the pieces per set above and click Add."}</p>
          )}

          {error && (
            <p role="alert" className="border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
              {error}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          {!ro && sizeName !== null && (
            <Button variant="destructive" className="sm:mr-auto" disabled={busy} onClick={() => commit(sizes.filter((s) => s.name !== sizeName))}>
              Delete size
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {ro ? "Close" : "Cancel"}
          </Button>
          {!ro && (
            <Button onClick={done} disabled={busy}>
              {busy ? "Saving…" : "Done"}
            </Button>
          )}
        </DialogFooter>
    </>
  );
}
