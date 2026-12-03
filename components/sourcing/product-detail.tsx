"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, Download, ExternalLink, FileSpreadsheet, Lock, Plus, X } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  addQuote,
  addSupplier,
  archiveSourcing,
  completeSourcing,
  deleteQuotes,
  deleteSupplier,
  getSourcingProduct,
  renameSupplier,
  saveQuoteSizes,
  saveSupplier,
  updateQuoteField,
  updateSupplierField,
} from "@/lib/actions/sourcing";
import {
  QUOTE_STATUSES,
  QUOTE_STATUS_LABELS,
  completionIssues,
  displayPrice,
  isHttpUrl,
  type QuoteField,
  type QuoteSize,
  type SourcingProduct,
  type SourcingQuote,
  type SourcingStage,
  type SourcingSupplier,
  type SupplierField,
} from "@/lib/sourcing-constants";
import { ConfirmDialog, Field, RequiredMark, SaveField, SourcingImg, fileUrl, inputClass, uploadSourcingFile } from "./shared";
import { SizeDialog } from "./size-dialog";

export function ProductDetail({
  productId,
  canEdit,
  onBack,
  onStageChange,
  onChanged,
  setStatus,
}: {
  productId: string;
  canEdit: boolean;
  onBack: (message?: string) => void;
  onStageChange: (stage: SourcingStage, message: string) => void;
  /** Something the list shows changed (supplier count, workbook). */
  onChanged: () => void;
  setStatus: (message: string | null) => void;
}) {
  const [product, setProduct] = useState<SourcingProduct | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [selectedQuotes, setSelectedQuotes] = useState<Set<string>>(new Set());
  const [renaming, setRenaming] = useState<SourcingSupplier | null>(null);
  const [toDeleteSupplier, setToDeleteSupplier] = useState<SourcingSupplier | null>(null);
  const [confirmQuotes, setConfirmQuotes] = useState(false);
  const [sizeEdit, setSizeEdit] = useState<{ quoteId: string; sizeName: string | null } | null>(null);
  const [preview, setPreview] = useState<{ id: string; alt: string } | null>(null);
  const [issues, setIssues] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const workbookInput = useRef<HTMLInputElement>(null);

  const refresh = useCallback(
    () =>
      getSourcingProduct(productId).then((res) => {
        if (res.data) {
          setProduct(res.data);
          setLoadError(null);
        } else setLoadError(res.error ?? "Couldn't load this request");
        return res.data;
      }),
    [productId]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  /** Quote selection is per supplier, like the prototype. */
  function selectSupplier(id: string | null) {
    setSupplierId(id);
    setSelectedQuotes(new Set());
  }

  if (loadError) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <p className="font-medium">{loadError}</p>
        <Button variant="link" onClick={() => onBack()}>
          <ArrowLeft /> Back to list
        </Button>
      </div>
    );
  }
  if (!product) return <Skeleton className="h-96 w-full rounded-xl" />;

  const readOnly = !canEdit || product.stage === "history";
  const supplier = product.suppliers.find((s) => s.id === supplierId) ?? product.suppliers[0] ?? null;

  function fail(error: string | null) {
    if (error) {
      setStatus(error);
      refresh();
    }
    return Boolean(error);
  }

  function patchSupplier(id: string, patch: Partial<SourcingSupplier>) {
    setProduct((p) => p && { ...p, suppliers: p.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  }

  function patchQuote(id: string, patch: Partial<SourcingQuote>) {
    setProduct(
      (p) =>
        p && {
          ...p,
          suppliers: p.suppliers.map((s) => ({ ...s, quotes: s.quotes.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),
        }
    );
  }

  async function saveSupplierField(s: SourcingSupplier, field: SupplierField, value: string) {
    patchSupplier(s.id, field === "company" && value ? { company: value, name: value } : { [field]: value });
    const { error } = await updateSupplierField(s.id, field, value);
    fail(error);
  }

  async function saveQuoteField(q: SourcingQuote, field: QuoteField, value: string) {
    patchQuote(q.id, { [field]: value } as Partial<SourcingQuote>);
    const { error } = await updateQuoteField(q.id, field, value);
    fail(error);
  }

  async function handleAddSupplier() {
    setBusy(true);
    const res = await addSupplier(productId);
    setBusy(false);
    if (fail(res.error)) return;
    await refresh();
    selectSupplier(res.data!.id);
    onChanged();
  }

  async function handleAddQuote() {
    if (!supplier) return;
    setBusy(true);
    const res = await addQuote(supplier.id);
    setBusy(false);
    if (!fail(res.error)) refresh();
  }

  async function handleDeleteSupplier() {
    if (!toDeleteSupplier) return;
    setBusy(true);
    const { error } = await deleteSupplier(toDeleteSupplier.id);
    setBusy(false);
    setToDeleteSupplier(null);
    if (fail(error)) return;
    const index = product!.suppliers.findIndex((s) => s.id === toDeleteSupplier.id);
    const p = await refresh();
    if (supplier?.id === toDeleteSupplier.id) {
      selectSupplier(p?.suppliers[Math.max(0, Math.min(index, (p?.suppliers.length ?? 1) - 1))]?.id ?? null);
    }
    onChanged();
  }

  async function handleDeleteQuotes() {
    setBusy(true);
    const { error } = await deleteQuotes([...selectedQuotes]);
    setBusy(false);
    setConfirmQuotes(false);
    if (fail(error)) return;
    setSelectedQuotes(new Set());
    refresh();
  }

  async function handleRename(name: string) {
    if (!renaming) return;
    const { error } = await renameSupplier(renaming.id, name);
    if (fail(error)) return;
    patchSupplier(renaming.id, { name: name.trim(), company: name.trim() });
    setRenaming(null);
  }

  async function handleUpload(kind: "workbook" | "quote_image", targetId: string, file: File) {
    setStatus(kind === "workbook" ? "Uploading the Excel form…" : "Uploading the photo…");
    const { error } = await uploadSourcingFile(kind, targetId, file);
    if (error) {
      setStatus(error);
      return;
    }
    setStatus(kind === "workbook" ? "Excel form saved." : null);
    await refresh();
    if (kind === "workbook") onChanged();
  }

  async function handleComplete() {
    const local = completionIssues(product!);
    if (local.length) {
      setIssues(local);
      return;
    }
    setBusy(true);
    const res = await completeSourcing(productId);
    setBusy(false);
    if (fail(res.error)) return;
    if (res.data!.issues.length) setIssues(res.data!.issues);
    else onStageChange("found", `"${product!.name}" moved to Sourced.`);
  }

  async function handleArchive() {
    setBusy(true);
    const { error } = await archiveSourcing(productId);
    setBusy(false);
    if (!fail(error)) onStageChange("history", `"${product!.name}" archived to History.`);
  }

  async function handleSaveSupplier() {
    if (!supplier) return;
    setBusy(true);
    const { error } = await saveSupplier(supplier.id);
    setBusy(false);
    if (!fail(error)) onBack("Saved.");
  }

  const sizeQuote = sizeEdit ? supplier?.quotes.find((q) => q.id === sizeEdit.quoteId) : undefined;
  const toggleSection = (key: string, open: boolean) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (open) next.add(key);
      else next.delete(key);
      return next;
    });

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-5 py-4">
        <div className="min-w-0">
          <button onClick={() => onBack()} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
            <ArrowLeft className="size-3.5" /> Back to list
          </button>
          <h3 className="mt-1 text-xl font-semibold break-words">{product.name}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {product.workbook && (
            <a href={fileUrl(product.workbook.id, true)} className="inline-flex max-w-48 items-center gap-1 truncate text-sm text-primary hover:underline" title={`Download ${product.workbook.fileName}`}>
              <Download className="size-3.5 shrink-0" />
              <span className="truncate">{product.workbook.fileName}</span>
            </a>
          )}
          {!readOnly && (
            <>
              <Button variant="outline" size="sm" onClick={() => workbookInput.current?.click()}>
                <FileSpreadsheet /> {product.workbook ? "Replace" : "Add"} Excel form
              </Button>
              <input
                ref={workbookInput}
                type="file"
                accept=".xlsx,.xls"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) handleUpload("workbook", product.id, f);
                }}
              />
            </>
          )}
          {canEdit && product.stage === "pending" && (
            <Button onClick={handleComplete} disabled={busy}>
              Complete sourcing
            </Button>
          )}
          {canEdit && product.stage === "found" && (
            <Button variant="outline" onClick={handleArchive} disabled={busy}>
              Close & archive
            </Button>
          )}
        </div>
      </div>

      {/* Supplier tabs */}
      <section className="border-b px-5 pt-4 pb-3.5">
        <h4 className="mb-2 text-sm font-medium text-muted-foreground">
          Suppliers <span className="text-xs">({product.suppliers.length})</span>
        </h4>
        <div className="flex flex-wrap items-center gap-2">
          {product.suppliers.map((s) => {
            const chosen = s.id === supplier?.id;
            return (
              <span key={s.id} className="inline-flex max-w-full">
                <button
                  onClick={() => selectSupplier(s.id)}
                  onDoubleClick={() => !readOnly && setRenaming(s)}
                  aria-pressed={chosen}
                  title={readOnly ? undefined : "Click to switch, double-click to rename"}
                  className={cn(
                    "h-9 min-w-0 truncate border px-3 text-left text-sm",
                    readOnly ? "rounded-md" : "rounded-l-md",
                    chosen ? "border-primary/40 bg-primary/10 font-medium" : "border-border bg-background hover:bg-muted"
                  )}
                >
                  {s.name || "New supplier"}
                </button>
                {!readOnly && (
                  <button
                    onClick={() => setToDeleteSupplier(s)}
                    aria-label={`Delete supplier ${s.name}`}
                    title="Delete supplier"
                    className="h-9 rounded-r-md border border-l-0 border-border px-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </span>
            );
          })}
          {!readOnly && (
            <Button variant="outline" onClick={handleAddSupplier} disabled={busy} className="h-9">
              <Plus /> Add supplier
            </Button>
          )}
        </div>
      </section>

      {!supplier ? (
        <div className="px-6 py-14 text-center">
          <p className="font-semibold">No suppliers yet</p>
          <p className="text-sm text-muted-foreground">
            {readOnly ? "Nothing was recorded for this request." : "Add a supplier to start filling in quotes and delivery details."}
          </p>
        </div>
      ) : (
        <div className="px-5 pt-5">
          {/* Finder + Drive */}
          <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(160px,220px)_minmax(0,1fr)]">
            <Field
              label={
                <span className="inline-flex items-center gap-1">
                  Finder {supplier.finderLocked ? <Lock className="size-3" /> : "· fixed after the first save"}
                </span>
              }
              required
            >
              <SaveField
                value={supplier.finder}
                readOnly={readOnly || supplier.finderLocked}
                placeholder="Who found this supplier"
                onSave={(v) => saveSupplierField(supplier, "finder", v)}
              />
            </Field>
            {product.stage !== "pending" && (
              <Field label="Detailed files · Google Drive">
                <div className="flex items-center gap-2">
                  <SaveField
                    className="flex-1"
                    value={supplier.driveUrl}
                    readOnly={readOnly}
                    placeholder="Paste the detailed Excel or folder link"
                    onSave={(v) => saveSupplierField(supplier, "driveUrl", v)}
                  />
                  {isHttpUrl(supplier.driveUrl) && (
                    <a href={supplier.driveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-sm text-primary hover:underline">
                      Open <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </Field>
            )}
          </div>

          {/* Quote table */}
          <section className="-mx-5" aria-labelledby="quotes-title">
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5">
              <div>
                <h3 id="quotes-title" className="font-semibold">
                  Product quotes
                </h3>
                <p className="text-xs text-muted-foreground">
                  <span className="text-destructive">*</span> needed to complete sourcing: at least one supplier with one fully
                  filled quote
                </p>
              </div>
              {!readOnly && (
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" disabled={!selectedQuotes.size} onClick={() => setConfirmQuotes(true)}>
                    Delete selected
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleAddQuote} disabled={busy}>
                    <Plus /> Add quote
                  </Button>
                </div>
              )}
            </div>
            <div className="overflow-x-auto" role="region" aria-label="Product quotes, scroll sideways for every column" tabIndex={0}>
              <table className="w-full min-w-[1180px] border-separate border-spacing-0 text-sm">
                <thead>
                  <tr className="[&>th]:border-b [&>th]:bg-muted/50 [&>th]:px-2 [&>th]:py-2 [&>th]:text-left [&>th]:text-xs [&>th]:font-medium [&>th]:whitespace-nowrap [&>th]:text-muted-foreground">
                    {!readOnly && (
                      <th className="w-10 pl-5!">
                        <input
                          type="checkbox"
                          aria-label="Select all quotes"
                          className="size-4 accent-primary"
                          checked={supplier.quotes.length > 0 && supplier.quotes.every((q) => selectedQuotes.has(q.id))}
                          onChange={(e) => setSelectedQuotes(e.target.checked ? new Set(supplier.quotes.map((q) => q.id)) : new Set())}
                        />
                      </th>
                    )}
                    <th className={cn(readOnly && "pl-5!")}>Photo *</th>
                    <th>Style / spec</th>
                    <th>Sizes *</th>
                    <th className="w-60">Price *</th>
                    <th>Colour</th>
                    <th>Material</th>
                    <th>Accessories</th>
                    <th>MOQ *</th>
                    <th>Packaging</th>
                    <th className="pr-5!">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {supplier.quotes.length === 0 && (
                    <tr>
                      <td colSpan={11} className="border-b px-5 py-8 text-center text-sm text-muted-foreground">
                        No quotes yet{readOnly ? "." : ". Click Add quote."}
                      </td>
                    </tr>
                  )}
                  {supplier.quotes.map((q, i) => (
                    <QuoteRow
                      key={q.id}
                      quote={q}
                      index={i}
                      readOnly={readOnly}
                      selected={selectedQuotes.has(q.id)}
                      onSelect={(on) =>
                        setSelectedQuotes((prev) => {
                          const next = new Set(prev);
                          if (on) next.add(q.id);
                          else next.delete(q.id);
                          return next;
                        })
                      }
                      onField={(field, value) => saveQuoteField(q, field, value)}
                      onUpload={(f) => handleUpload("quote_image", q.id, f)}
                      onPreview={() => setPreview({ id: q.imageId!, alt: q.style || `Quote ${i + 1}` })}
                      onSize={(sizeName) => setSizeEdit({ quoteId: q.id, sizeName })}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Collapsible detail sections */}
            <div className="px-5">
              <InfoSection title="Supplier details" open={openSections.has("supplier")} onToggle={(o) => toggleSection("supplier", o)}>
                <Field label="Company name" required>
                  <SaveField value={supplier.company} readOnly={readOnly} placeholder="Full company name" onSave={(v) => saveSupplierField(supplier, "company", v)} />
                </Field>
                <Field label="Contact">
                  <SaveField value={supplier.contact} readOnly={readOnly} placeholder="Contact person" onSave={(v) => saveSupplierField(supplier, "contact", v)} />
                </Field>
                <Field label="Phone / WeChat / email">
                  <SaveField value={supplier.phone} readOnly={readOnly} placeholder="Phone, WeChat or email" onSave={(v) => saveSupplierField(supplier, "phone", v)} />
                </Field>
                <Field label="Address">
                  <SaveField value={supplier.address} readOnly={readOnly} placeholder="Address" onSave={(v) => saveSupplierField(supplier, "address", v)} />
                </Field>
                <Field label="Company type">
                  <SaveField value={supplier.companyType} readOnly={readOnly} placeholder="Manufacturer / trading company" onSave={(v) => saveSupplierField(supplier, "companyType", v)} />
                </Field>
                <Field label="Amazon experience">
                  <SaveField value={supplier.amazonExperience} readOnly={readOnly} placeholder="Yes / no / to confirm" onSave={(v) => saveSupplierField(supplier, "amazonExperience", v)} />
                </Field>
                <Field label="Shop link" wide>
                  <LinkField value={supplier.shopUrl} readOnly={readOnly} placeholder="Shop URL" onSave={(v) => saveSupplierField(supplier, "shopUrl", v)} />
                </Field>
                {supplier.quotes.map((q, i) => (
                  <Field key={q.id} label={`${quoteLabel(q, i)} · product link`} wide>
                    <LinkField value={q.productLink} readOnly={readOnly} placeholder="Product URL" onSave={(v) => saveQuoteField(q, "productLink", v)} />
                  </Field>
                ))}
              </InfoSection>
              <InfoSection title="Samples & delivery" open={openSections.has("delivery")} onToggle={(o) => toggleSection("delivery", o)}>
                {supplier.quotes.map((q, i) => (
                  <Field key={q.id} label={`${quoteLabel(q, i)} · sample / order status`}>
                    <select className={inputClass} value={q.status} disabled={readOnly} onChange={(e) => saveQuoteField(q, "status", e.target.value)}>
                      {QUOTE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {QUOTE_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </Field>
                ))}
                <Field label="Sample fee">
                  <SaveField value={supplier.sampleFee} readOnly={readOnly} placeholder="Amount and shipping" onSave={(v) => saveSupplierField(supplier, "sampleFee", v)} />
                </Field>
                <Field label="Sample lead time">
                  <SaveField value={supplier.sampleTime} readOnly={readOnly} placeholder="Days after confirmation" onSave={(v) => saveSupplierField(supplier, "sampleTime", v)} />
                </Field>
                <Field label="Bulk lead time">
                  <SaveField value={supplier.leadTime} readOnly={readOnly} placeholder="Days and order quantity" onSave={(v) => saveSupplierField(supplier, "leadTime", v)} />
                </Field>
                <Field label="Can apply labels">
                  <SaveField value={supplier.labeling} readOnly={readOnly} placeholder="Yes / no / to confirm" onSave={(v) => saveSupplierField(supplier, "labeling", v)} />
                </Field>
                <Field label="Customisation terms" wide>
                  <SaveField value={supplier.customization} readOnly={readOnly} multiline placeholder="Colour, size, moulds…" onSave={(v) => saveSupplierField(supplier, "customization", v)} />
                </Field>
              </InfoSection>
            </div>
          </section>

          <div className="-mx-5 flex flex-wrap items-center gap-3 border-t bg-muted/40 px-5 py-3.5">
            {!readOnly ? (
              <>
                <Button onClick={handleSaveSupplier} disabled={busy}>
                  Save supplier
                </Button>
                <span className="text-xs text-muted-foreground">
                  Each field saves when you leave it. Save supplier fixes the finder and returns to the list.
                </span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">
                {canEdit ? "Archived requests are read-only. Use Edit on the list to move it back." : "You have view-only access to this page."}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Dialogs */}
      <RenameDialog supplier={renaming} onClose={() => setRenaming(null)} onSave={handleRename} onDelete={(s) => (setRenaming(null), setToDeleteSupplier(s))} />
      <ConfirmDialog
        open={toDeleteSupplier !== null}
        title="Delete supplier"
        description={`Delete "${toDeleteSupplier?.name || "this supplier"}" and its ${toDeleteSupplier?.quotes.length ?? 0} quote(s)? This can't be undone.`}
        busy={busy}
        onConfirm={handleDeleteSupplier}
        onClose={() => setToDeleteSupplier(null)}
      />
      <ConfirmDialog
        open={confirmQuotes}
        title="Delete selected quotes"
        description={`Delete the ${selectedQuotes.size} selected quote(s)? This can't be undone.`}
        busy={busy}
        onConfirm={handleDeleteQuotes}
        onClose={() => setConfirmQuotes(false)}
      />
      <SizeDialog
        open={Boolean(sizeEdit && sizeQuote)}
        sizes={sizeQuote?.sizes ?? EMPTY_SIZES}
        sizeName={sizeEdit?.sizeName ?? null}
        readOnly={readOnly}
        onClose={() => setSizeEdit(null)}
        onSave={async (sizes: QuoteSize[]) => {
          if (!sizeQuote) return "Quote not found";
          const res = await saveQuoteSizes(sizeQuote.id, sizes);
          if (res.error) return res.error;
          patchQuote(sizeQuote.id, { sizes: res.data! });
          return null;
        }}
      />
      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{preview?.alt}</DialogTitle>
          </DialogHeader>
          <DialogBody>{preview && <SourcingImg id={preview.id} alt={preview.alt} className="mx-auto max-h-[69vh] max-w-full" />}</DialogBody>
        </DialogContent>
      </Dialog>
      <Dialog open={issues !== null} onOpenChange={(o) => !o && setIssues(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Some details are still missing</DialogTitle>
            <DialogDescription>
              To complete sourcing, fill in the items below. With several suppliers, one supplier and one of its quotes being complete is enough.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
              {issues?.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => setIssues(null)}>Got it</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const EMPTY_SIZES: QuoteSize[] = [];

function quoteLabel(q: SourcingQuote, i: number) {
  return `${q.style || `Quote ${i + 1}`}${q.color ? ` · ${q.color}` : ""}`;
}

function QuoteRow({
  quote: q,
  index,
  readOnly,
  selected,
  onSelect,
  onField,
  onUpload,
  onPreview,
  onSize,
}: {
  quote: SourcingQuote;
  index: number;
  readOnly: boolean;
  selected: boolean;
  onSelect: (on: boolean) => void;
  onField: (field: QuoteField, value: string) => void;
  onUpload: (file: File) => void;
  onPreview: () => void;
  onSize: (sizeName: string | null) => void;
}) {
  const priced = q.sizes.flatMap((s) => s.packs.filter((p) => p.price.trim()).map((p) => ({ label: `${s.name} · ${p.qty}-pack`, price: p.price })));
  const cell = "border-b px-2 py-2 align-top";
  const text = (field: QuoteField, placeholder: string, required = false) => (
    <td className={cn(cell, "min-w-28")}>
      <SaveField value={String(q[field as keyof SourcingQuote] ?? "")} readOnly={readOnly} multiline placeholder={placeholder} required={required} ariaLabel={`${placeholder}, quote ${index + 1}`} onSave={(v) => onField(field, v)} />
    </td>
  );

  return (
    <tr className={cn(selected && "[&>td]:bg-primary/5")}>
      {!readOnly && (
        <td className={cn(cell, "pl-5")}>
          <input type="checkbox" className="mt-1 size-4 accent-primary" checked={selected} onChange={(e) => onSelect(e.target.checked)} aria-label={`Select quote ${index + 1}: ${q.style || "untitled"}`} />
        </td>
      )}
      <td className={cn(cell, "min-w-24", readOnly && "pl-5")}>
        {q.imageId ? (
          <button type="button" onClick={onPreview} className="block cursor-zoom-in" aria-label="View photo">
            <SourcingImg id={q.imageId} alt={`Quote ${index + 1}`} className="size-16 rounded-md border bg-muted/30" />
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">No photo</span>
        )}
        {!readOnly && (
          <label className="mt-1.5 block w-max cursor-pointer text-xs text-primary hover:underline focus-within:ring-2 focus-within:ring-ring">
            {q.imageId ? "Change photo" : "Upload photo"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) onUpload(f);
              }}
            />
          </label>
        )}
      </td>
      {text("style", "Style")}
      <td className={cn(cell, "relative")}>
        <div className="flex max-w-44 min-w-24 flex-wrap gap-1">
          {q.sizes.map((s) => (
            <Button key={s.name} variant="outline" size="xs" onClick={() => onSize(s.name)}>
              {s.name}
            </Button>
          ))}
          {!readOnly && (
            <Button variant="outline" size="xs" onClick={() => onSize(null)} aria-label="Add size">
              <Plus />
            </Button>
          )}
          {readOnly && !q.sizes.length && <span className="text-xs text-muted-foreground">—</span>}
        </div>
        {!readOnly && <RequiredMark className="top-1.5 right-1" />}
      </td>
      <td className={cn(cell, "relative min-w-52 px-2.5")}>
        {priced.length ? (
          priced.map((p, i) => (
            <div key={p.label} className={cn("flex items-baseline justify-between gap-3 py-1", i > 0 && "border-t border-muted")}>
              <span className="break-words">{p.label}</span>
              <span className="whitespace-nowrap tabular-nums">{displayPrice(p.price)}</span>
            </div>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">{readOnly ? "—" : "Click a size to add prices"}</span>
        )}
        {!readOnly && <RequiredMark className="top-1.5 right-1" />}
      </td>
      {text("color", "Colour")}
      {text("material", "Material")}
      {text("accessories", "Accessories")}
      {text("moq", "Qty + scope", !readOnly)}
      {text("packaging", "Packaging")}
      <td className={cn(cell, "min-w-28 pr-5")}>
        <SaveField value={q.remarks} readOnly={readOnly} multiline placeholder="Remarks" onSave={(v) => onField("remarks", v)} />
      </td>
    </tr>
  );
}

function InfoSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <details open={open} onToggle={(e) => onToggle((e.target as HTMLDetailsElement).open)} className="group border-t first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid gap-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </details>
  );
}

function LinkField({ value, readOnly, placeholder, onSave }: { value: string; readOnly: boolean; placeholder: string; onSave: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <SaveField className="flex-1" value={value} readOnly={readOnly} placeholder={placeholder} onSave={onSave} />
      {isHttpUrl(value) && (
        <a href={value} target="_blank" rel="noopener noreferrer" className="shrink-0 text-primary hover:underline" aria-label="Open link">
          <ExternalLink className="size-4" />
        </a>
      )}
    </div>
  );
}

function RenameDialog({
  supplier,
  onClose,
  onSave,
  onDelete,
}: {
  supplier: SourcingSupplier | null;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
  onDelete: (s: SourcingSupplier) => void;
}) {
  return (
    <Dialog open={supplier !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        {supplier && <RenameForm key={supplier.id} supplier={supplier} onClose={onClose} onSave={onSave} onDelete={onDelete} />}
      </DialogContent>
    </Dialog>
  );
}

function RenameForm({
  supplier,
  onClose,
  onSave,
  onDelete,
}: {
  supplier: SourcingSupplier;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
  onDelete: (s: SourcingSupplier) => void;
}) {
  const [name, setName] = useState(supplier.name);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setBusy(true);
    await onSave(name);
    setBusy(false);
  }

  return (
    <>
        <DialogHeader>
          <DialogTitle>Rename supplier</DialogTitle>
          <DialogDescription>The company name changes with it.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Field label="Supplier name">
            <input className={inputClass} value={name} autoFocus maxLength={120} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="destructive" className="sm:mr-auto" onClick={() => onDelete(supplier)}>
            Delete supplier
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={busy || !name.trim()}>
            Save
          </Button>
        </DialogFooter>
    </>
  );
}
