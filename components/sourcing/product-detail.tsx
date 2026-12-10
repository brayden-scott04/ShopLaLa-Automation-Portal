"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import type { Translator } from "@/lib/i18n/translate";
import {
  archiveSourcing,
  deleteQuote,
  deleteSupplier,
  getSourcingProduct,
  importSourcingWorkbook,
  restoreSourcing,
  setQuoteStatus,
} from "@/lib/actions/sourcing";
import {
  MAX_FILE_BYTES,
  QUOTE_FIELDS,
  QUOTE_STATUSES,
  SUPPLIER_GROUPS,
  comparisonGroups,
  isHttpUrl,
  isMissing,
  type MergeKey,
  type QuoteField,
  type SourcingProduct,
  type SourcingQuote,
  type SourcingSupplier,
  type SupplierField,
} from "@/lib/sourcing-constants";
import { readFactoryQuotes, readSourcingWorkbook } from "@/lib/sourcing-workbook";
import { ConfirmDialog, SourcingImg, fileUrl, quotePhotoSrc, statusLabel, uploadSourcingFile } from "./shared";
import { FactoryDialog, QuoteDialog } from "./editors";
import { ExcelViewer } from "./excel-viewer";

const MAX_SHOWN_ISSUES = 30;

export function ProductDetail({
  productId,
  canEdit,
  onChanged,
  onMoved,
  setStatus,
}: {
  productId: string;
  canEdit: boolean;
  /** Something the list shows changed (supplier count, thumbnail, stage badge). */
  onChanged: () => void;
  /** Archived or restored: the list closes this row and shows the message. */
  onMoved: (message: string) => void;
  setStatus: (message: string | null, isError?: boolean) => void;
}) {
  const t = useT();
  const [product, setProduct] = useState<SourcingProduct | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openFactory, setOpenFactory] = useState<string | null>(null);
  const [factoryEdit, setFactoryEdit] = useState<SourcingSupplier | "new" | null>(null);
  const [quoteEdit, setQuoteEdit] = useState<{ supplierId: string; quote: SourcingQuote | null } | null>(null);
  const [toDeleteFactory, setToDeleteFactory] = useState<SourcingSupplier | null>(null);
  const [toDeleteQuote, setToDeleteQuote] = useState<SourcingQuote | null>(null);
  const [preview, setPreview] = useState<{ src: string; title: string; alt: string } | null>(null);
  const [issues, setIssues] = useState<string[] | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [viewExcel, setViewExcel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const workbookInput = useRef<HTMLInputElement>(null);

  const refresh = useCallback(
    () =>
      getSourcingProduct(productId).then((res) => {
        if (res.data) {
          setProduct(res.data);
          setLoadError(null);
        } else setLoadError(res.error ?? t("sourcing.detail.loadFailed"));
        return res.data;
      }),
    [productId, t]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (loadError) return <p className="px-5 py-8 text-center text-sm text-destructive">{loadError}</p>;
  if (!product) return <Skeleton className="m-4 h-48 rounded-lg" />;

  const readOnly = !canEdit || product.stage === "history";
  const imported = Boolean(product.importedAt);
  const showConfig = imported || product.suppliers.some((s) => s.quotes.some((q) => !isMissing(q.config)));

  function fail(error: string | null) {
    if (error) {
      setStatus(error, true);
      refresh();
    }
    return Boolean(error);
  }

  async function afterSave(message: string | null) {
    setStatus(message ?? t("sourcing.saved"), Boolean(message));
    await refresh();
    onChanged();
  }

  async function changeStatus(q: SourcingQuote, value: string) {
    setProduct((p) => p && { ...p, suppliers: p.suppliers.map((s) => ({ ...s, quotes: s.quotes.map((x) => (x.id === q.id ? { ...x, status: value } : x)) })) });
    fail((await setQuoteStatus(q.id, value)).error);
  }

  async function handleDeleteFactory() {
    if (!toDeleteFactory) return;
    setBusy(true);
    const { error } = await deleteSupplier(toDeleteFactory.id);
    setBusy(false);
    setToDeleteFactory(null);
    setFactoryEdit(null);
    if (fail(error)) return;
    afterSave(t("sourcing.deleted"));
  }

  async function handleDeleteQuote() {
    if (!toDeleteQuote) return;
    setBusy(true);
    const { error } = await deleteQuote(toDeleteQuote.id);
    setBusy(false);
    setToDeleteQuote(null);
    setQuoteEdit(null);
    if (fail(error)) return;
    afterSave(t("sourcing.deleted"));
  }

  async function handleMove(archive: boolean) {
    setBusy(true);
    const { error } = archive ? await archiveSourcing(productId) : await restoreSourcing(productId);
    setBusy(false);
    if (fail(error)) return;
    onMoved(t(archive ? "sourcing.detail.archived" : "sourcing.detail.restored", { name: product!.name }));
  }

  /** 上传 Excel: parse in the browser, validate, replace factories + quotes, then send photos. */
  async function handleWorkbook(file: File) {
    setUploading(true);
    setStatus(t("sourcing.detail.checkingExcel"));
    try {
      const book = await readSourcingWorkbook(file, t);
      const result = readFactoryQuotes(book, t);
      if (result.issues.length) {
        setIssues(result.issues);
        setStatus(t("sourcing.detail.excelInvalid"), true);
        return;
      }
      const res = await importSourcingWorkbook(
        productId,
        result.suppliers.map(({ quotes, ...s }) => ({ ...s, quotes: quotes.map(({ imageRef: _ref, ...q }) => (void _ref, q)) }))
      );
      if (res.error || !res.data) {
        setStatus(res.error ?? t("sourcing.detail.excelUploadFailed"), true);
        return;
      }

      // One upload per picture; merged photo cells share it across their lines.
      const byPicture = new Map<string, string[]>();
      result.suppliers.forEach((s, i) =>
        s.quotes.forEach((q, j) => {
          const id = res.data!.quoteIds[i]?.[j];
          if (q.imageRef && id) byPicture.set(q.imageRef, [...(byPicture.get(q.imageRef) ?? []), id]);
        })
      );
      let photoFailures = 0;
      for (const [picture, ids] of byPicture) {
        const blob = book.images[picture];
        const name = picture.split("/").pop() ?? "photo";
        const up = blob ? await uploadSourcingFile(t, "quote_image", ids[0], blob, { fileName: name, alsoQuoteIds: ids.slice(1) }) : null;
        if (!up || up.error) photoFailures++;
      }

      let note = "";
      if (file.size > MAX_FILE_BYTES) note = t("sourcing.detail.workbookNotKept", { mb: MAX_FILE_BYTES / 1024 / 1024 });
      else {
        const up = await uploadSourcingFile(t, "workbook", productId, file);
        if (up.error) note = t("sourcing.detail.workbookFailed", { error: up.error });
      }
      if (photoFailures) note += t("sourcing.detail.photosFailed", { count: photoFailures });

      const quoteCount = result.suppliers.reduce((n, s) => n + s.quotes.length, 0);
      setStatus(t("sourcing.detail.imported", { suppliers: result.suppliers.length, quotes: quoteCount }) + note, Boolean(note));
      const fresh = await refresh();
      setOpenFactory(fresh?.suppliers[0]?.id ?? null);
      onChanged();
    } catch (error) {
      setStatus(error instanceof Error && error.message ? error.message : t("sourcing.detail.excelUploadFailed"), true);
    } finally {
      setUploading(false);
    }
  }

  const visibleRefs = product.refs.filter((r) => r.url);
  const hasSku = product.sku && product.sku !== "/";

  return (
    <section className="space-y-4 border-t bg-muted/20 px-4 py-4 sm:px-5" aria-label={product.name}>
      {/* Reference summary */}
      {(visibleRefs.length > 0 || product.referenceImage || hasSku || product.description) && (
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-sm">
          {visibleRefs.map((r, i) =>
            isHttpUrl(r.url) ? (
              <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" title={r.url} className="max-w-72 truncate text-primary hover:underline">
                {r.note || r.url}
              </a>
            ) : (
              <span key={i} className="max-w-72 truncate text-muted-foreground">
                {r.url}
              </span>
            )
          )}
          {product.referenceImage && (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() =>
                setPreview({ src: fileUrl(product.referenceImage!.id), title: t("sourcing.form.referenceImage"), alt: t("sourcing.detail.referenceAlt") })
              }
            >
              {t("sourcing.detail.referenceImage")}
            </button>
          )}
          {hasSku && <span className="text-muted-foreground">{t("sourcing.detail.referenceSku", { sku: product.sku })}</span>}
          {product.description && <span className="whitespace-pre-line text-muted-foreground">{product.description}</span>}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">
          {t("sourcing.detail.suppliers")} <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">{product.suppliers.length}</span>
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {product.workbook && (
            <Button variant="outline" size="sm" onClick={() => setViewExcel(true)}>
              {t("sourcing.detail.viewExcel")}
            </Button>
          )}
          {canEdit && product.stage === "history" && (
            <Button variant="outline" size="sm" onClick={() => handleMove(false)} disabled={busy}>
              {t("sourcing.detail.restore")}
            </Button>
          )}
          {!readOnly && (
            <>
              <Button
                variant="secondary"
                size="sm"
                disabled={uploading}
                onClick={() => (product.suppliers.length ? setConfirmReplace(true) : workbookInput.current?.click())}
              >
                {product.workbook || imported ? t("sourcing.detail.replaceExcel") : t("sourcing.detail.uploadExcel")}
              </Button>
              <input
                ref={workbookInput}
                type="file"
                accept=".xlsx"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) handleWorkbook(f);
                }}
              />
              <Button variant="outline" size="sm" onClick={() => setFactoryEdit("new")}>
                <Plus /> {t("sourcing.detail.addFactory")}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleMove(true)} disabled={busy}>
                {t("sourcing.detail.archive")}
              </Button>
            </>
          )}
        </div>
      </div>
      {product.workbook && <p className="-mt-2 truncate text-xs text-muted-foreground">{product.workbook.fileName}</p>}
      {canEdit && product.stage === "history" && <p className="-mt-2 text-xs text-muted-foreground">{t("sourcing.detail.readOnlyArchived")}</p>}

      {/* Factories */}
      {product.suppliers.length ? (
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,1fr)_1.5rem] gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-medium text-muted-foreground md:grid">
            <span>{t("sourcing.detail.headSupplier")}</span>
            <span>{t("sourcing.detail.headQuotes")}</span>
            <span>{t("sourcing.detail.headSample")}</span>
            <span />
          </div>
          {product.suppliers.map((s, i) => (
            <FactoryCard
              key={s.id}
              t={t}
              supplier={s}
              index={i}
              open={openFactory === s.id}
              onToggle={() => setOpenFactory(openFactory === s.id ? null : s.id)}
              readOnly={readOnly}
              imported={imported}
              showConfig={showConfig}
              onEditFactory={() => setFactoryEdit(s)}
              onAddQuote={() => setQuoteEdit({ supplierId: s.id, quote: null })}
              onEditQuote={(q) => setQuoteEdit({ supplierId: s.id, quote: q })}
              onStatus={changeStatus}
              onPhoto={(src) => setPreview({ src, title: t("sourcing.detail.photoTitle"), alt: t("sourcing.detail.photoAlt") })}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">
          {readOnly ? t("sourcing.detail.emptyView") : t("sourcing.detail.emptyEdit")}
        </p>
      )}

      {/* Dialogs */}
      <FactoryDialog
        open={factoryEdit !== null}
        productId={productId}
        supplier={factoryEdit === "new" ? null : factoryEdit}
        onClose={() => setFactoryEdit(null)}
        onSaved={(id) => {
          setFactoryEdit(null);
          setOpenFactory(id);
          afterSave(null);
        }}
        onDelete={(s) => setToDeleteFactory(s)}
      />
      <QuoteDialog
        open={quoteEdit !== null}
        supplierId={quoteEdit?.supplierId ?? null}
        quote={quoteEdit?.quote ?? null}
        onClose={() => setQuoteEdit(null)}
        onSaved={(message) => {
          setQuoteEdit(null);
          afterSave(message);
        }}
        onDelete={(q) => setToDeleteQuote(q)}
      />
      <ConfirmDialog
        open={toDeleteFactory !== null}
        title={t("sourcing.detail.deleteFactoryTitle")}
        description={t("sourcing.detail.deleteFactoryBody", { name: toDeleteFactory?.name || toDeleteFactory?.company || "" })}
        busy={busy}
        onConfirm={handleDeleteFactory}
        onClose={() => setToDeleteFactory(null)}
      />
      <ConfirmDialog
        open={toDeleteQuote !== null}
        title={t("sourcing.detail.deleteQuoteTitle")}
        description={t("sourcing.detail.deleteQuoteBody")}
        busy={busy}
        onConfirm={handleDeleteQuote}
        onClose={() => setToDeleteQuote(null)}
      />
      <ConfirmDialog
        open={confirmReplace}
        title={t("sourcing.detail.replaceTitle")}
        description={t("sourcing.detail.replaceBody", { count: product.suppliers.length })}
        confirmLabel={t("sourcing.detail.replaceConfirm")}
        onConfirm={() => {
          setConfirmReplace(false);
          workbookInput.current?.click();
        }}
        onClose={() => setConfirmReplace(false)}
      />
      <ExcelViewer workbook={viewExcel ? product.workbook : null} onClose={() => setViewExcel(false)} />
      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
          </DialogHeader>
          <DialogBody>{preview && <SourcingImg src={preview.src} alt={preview.alt} className="mx-auto max-h-[69vh] max-w-full" />}</DialogBody>
        </DialogContent>
      </Dialog>
      <Dialog open={issues !== null} onOpenChange={(o) => !o && setIssues(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("sourcing.detail.excelFixTitle")}</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-3 text-sm">
            <p>{t("sourcing.detail.excelFixIntro")}</p>
            <ul className="list-disc space-y-1 pl-5 text-destructive">
              {issues?.slice(0, MAX_SHOWN_ISSUES).map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
            {issues && issues.length > MAX_SHOWN_ISSUES && (
              <p className="text-muted-foreground">{t("sourcing.detail.excelMoreIssues", { count: issues.length - MAX_SHOWN_ISSUES })}</p>
            )}
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => setIssues(null)}>{t("sourcing.detail.gotIt")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

// ── One factory: summary row + (when open) its quote table and details ─────────

function supplierStats(t: Translator, s: SourcingSupplier) {
  const priced = s.quotes.filter((q) => !isMissing(q.price));
  const prices = [...new Set(priced.map((q) => [q.size, isMissing(q.config) ? "" : q.config, q.price].filter(Boolean).join(" · ")))];
  const statuses = [...new Set(s.quotes.map((q) => q.status || "to_confirm"))];
  const count = new Set(priced.map((q) => q.config).filter((c) => !isMissing(c))).size > 1 ? 3 : 2;
  return {
    prices: prices.slice(0, count),
    more: Math.max(0, prices.length - count),
    sample: statuses.length > 1 ? t("sourcing.detail.bySpec") : statusLabel(t, statuses[0] ?? "to_confirm"),
  };
}

function FactoryCard({
  t,
  supplier: s,
  index,
  open,
  onToggle,
  readOnly,
  imported,
  showConfig,
  onEditFactory,
  onAddQuote,
  onEditQuote,
  onStatus,
  onPhoto,
}: {
  t: Translator;
  supplier: SourcingSupplier;
  index: number;
  open: boolean;
  onToggle: () => void;
  readOnly: boolean;
  imported: boolean;
  showConfig: boolean;
  onEditFactory: () => void;
  onAddQuote: () => void;
  onEditQuote: (q: SourcingQuote) => void;
  onStatus: (q: SourcingQuote, value: string) => void;
  onPhoto: (src: string) => void;
}) {
  const stats = supplierStats(t, s);
  const about = [s.companyType, s.amazonExperience && t("sourcing.detail.amazonExperience", { value: s.amazonExperience })].filter(Boolean).join(" · ");
  const contentId = `factory-${s.id}`;

  return (
    <section className={cn("border-b last:border-b-0", open && "bg-muted/10")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={contentId}
        className="grid w-full grid-cols-[minmax(0,1fr)_1.5rem] gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-muted/40 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,1fr)_1.5rem] md:items-center"
      >
        <span className="min-w-0">
          <strong className="block truncate">{s.name || s.company || t("sourcing.detail.supplierN", { n: index + 1 })}</strong>
          {about && <small className="block truncate text-xs text-muted-foreground">{about}</small>}
        </span>
        <ChevronDown className={cn("size-4 self-center text-muted-foreground transition-transform md:order-last", open && "rotate-180")} aria-hidden />
        <span className="col-span-2 flex min-w-0 flex-col text-sm md:col-span-1">
          {stats.prices.length ? (
            stats.prices.map((p) => (
              <span key={p} className="truncate tabular-nums">
                {p}
              </span>
            ))
          ) : (
            <span className="text-muted-foreground">{t("sourcing.detail.noQuotes")}</span>
          )}
          {stats.more > 0 && <small className="text-xs text-muted-foreground">{t("sourcing.detail.moreSpecs", { count: stats.more })}</small>}
        </span>
        <span className="col-span-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 md:col-span-1 md:flex-col md:items-start">
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs">{stats.sample}</span>
          {s.sampleTime && <small className="text-xs text-muted-foreground">{t("sourcing.detail.sampleTime", { value: s.sampleTime })}</small>}
        </span>
      </button>

      {open && (
        <div id={contentId} className="space-y-3 px-4 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">{t("sourcing.detail.productQuotes")}</h4>
            {!readOnly && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onEditFactory}>
                  {t("sourcing.detail.editFactory")}
                </Button>
                <Button variant="outline" size="sm" onClick={onAddQuote}>
                  <Plus /> {t("sourcing.detail.addQuote")}
                </Button>
              </div>
            )}
          </div>
          <QuoteTable t={t} quotes={s.quotes} imported={imported} showConfig={showConfig} readOnly={readOnly} onEdit={onEditQuote} onStatus={onStatus} onPhoto={onPhoto} />
          <details className="group rounded-md border bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
              {t("sourcing.detail.supplierInfo")}
              <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-4 border-t px-3 py-3 md:grid-cols-3">
              {SUPPLIER_GROUPS.map((group) => {
                const filled = group.fields.filter((f) => s[f]);
                return (
                  <section key={group.key} className="min-w-0">
                    <h5 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground">{t(`sourcing.supplierGroups.${group.key}`)}</h5>
                    <dl className="space-y-1.5 text-sm">
                      {filled.map((f) => (
                        <InfoRow key={f} t={t} field={f} value={s[f]} />
                      ))}
                      {group.key === "company" && s.overview && (
                        <div>
                          <dt className="text-xs text-muted-foreground">{t("sourcing.detail.overview")}</dt>
                          <dd className="break-words whitespace-pre-line">{s.overview}</dd>
                        </div>
                      )}
                      {!filled.length && !(group.key === "company" && s.overview) && <div className="text-muted-foreground">{t("sourcing.detail.toFill")}</div>}
                    </dl>
                  </section>
                );
              })}
            </div>
          </details>
        </div>
      )}
    </section>
  );
}

function InfoRow({ t, field, value }: { t: Translator; field: SupplierField; value: string }) {
  const link = (field === "productLink" || field === "shopUrl") && isHttpUrl(value);
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{t(`sourcing.supplierFields.${field}`)}</dt>
      <dd className="break-words whitespace-pre-line">
        {link ? (
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            {t("sourcing.detail.openLink")}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

// ── Quote table ──────────────────────────────────────────────────────────────

type Column = "image" | QuoteField;

/** Rows a merged Excel cell spans, starting at `row`; 0 = covered by the row above. */
function importedSpan(rows: SourcingQuote[], row: number, key: MergeKey): number {
  const quote = rows[row];
  const merge = quote.merged?.[key];
  if (!merge) return 1;
  const same = (q: SourcingQuote | undefined) =>
    q?.merged?.[key] === merge && (key === "image" ? q.imageId === quote.imageId && q.imageUrl === quote.imageUrl : q[key] === quote[key]);
  if (same(rows[row - 1])) return 0;
  let end = row + 1;
  while (same(rows[end])) end++;
  return end - row;
}

function QuoteTable({
  t,
  quotes,
  imported,
  showConfig,
  readOnly,
  onEdit,
  onStatus,
  onPhoto,
}: {
  t: Translator;
  quotes: SourcingQuote[];
  imported: boolean;
  showConfig: boolean;
  readOnly: boolean;
  onEdit: (q: SourcingQuote) => void;
  onStatus: (q: SourcingQuote, value: string) => void;
  onPhoto: (src: string) => void;
}) {
  if (!quotes.length) return <p className="rounded-md border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">{t("sourcing.detail.noQuotes")}</p>;

  const columns: Column[] = ["image", ...QUOTE_FIELDS.filter((f) => f !== "config" || showConfig)];
  const groups = imported ? [quotes] : comparisonGroups(quotes);
  const numbers = new Map(quotes.map((q, i) => [q.id, i + 1]));

  return (
    <div className="overflow-x-auto rounded-md border bg-card" role="region" tabIndex={0} aria-label={t("sourcing.detail.quotesTable")}>
      <table className="w-full min-w-[1280px] border-separate border-spacing-0 text-sm">
        <thead>
          <tr className="[&>th]:border-b [&>th]:bg-muted/50 [&>th]:px-2 [&>th]:py-2 [&>th]:text-left [&>th]:text-xs [&>th]:font-medium [&>th]:whitespace-nowrap [&>th]:text-muted-foreground">
            {columns.map((c) => (
              <th key={c} scope="col">
                {t(`sourcing.quoteCols.${c}`)}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group, g) => (
          <tbody key={g}>
            {group.map((q, row) => (
              <tr key={q.id} className="[&>td]:border-b [&>td]:px-2 [&>td]:py-2 [&>td]:align-top">
                {columns.map((c) => {
                  let span = 1;
                  if (!imported && group.length > 1 && (c === "color" || c === "size")) span = row === 0 ? group.length : 0;
                  else if (imported && (c === "image" || c === "color" || c === "config")) span = importedSpan(group, row, c);
                  if (!span) return null;
                  const shared = span > 1 ? "border-r bg-muted/20 align-middle!" : "";

                  if (c === "image") {
                    const src = quotePhotoSrc(q);
                    return (
                      <td key={c} rowSpan={span} className={cn("w-20", shared)}>
                        {src ? (
                          <button type="button" onClick={() => onPhoto(src)} className="block cursor-zoom-in" aria-label={t("sourcing.detail.viewPhoto")}>
                            <SourcingImg src={src} alt="" className="size-14 rounded-md border bg-muted/30" />
                          </button>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    );
                  }
                  if (c === "status") {
                    const choices = [...new Set<string>([...QUOTE_STATUSES, q.status])];
                    return (
                      <td key={c}>
                        {readOnly ? (
                          <span className="whitespace-nowrap">{statusLabel(t, q.status)}</span>
                        ) : (
                          <select
                            value={q.status}
                            onChange={(e) => onStatus(q, e.target.value)}
                            aria-label={t("sourcing.detail.statusOf", { size: q.size || t("sourcing.detail.thisLine") })}
                            className="rounded-md border border-input bg-background px-1.5 py-1 text-sm"
                          >
                            {choices.map((s) => (
                              <option key={s} value={s}>
                                {statusLabel(t, s)}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    );
                  }
                  const text = q[c] || "—";
                  return (
                    <td key={c} rowSpan={span} className={cn(shared, c === "price" && "whitespace-nowrap")}>
                      {c === "material" || c === "remarks" ? (
                        <div className="line-clamp-3 max-w-56 break-words whitespace-pre-line" title={text}>
                          {text}
                        </div>
                      ) : (
                        <span className="break-words">{text}</span>
                      )}
                      {c === "price" && !readOnly && (
                        <Fragment>
                          <button
                            type="button"
                            onClick={() => onEdit(q)}
                            className="mt-1 block text-xs text-primary hover:underline"
                            aria-label={t("sourcing.detail.editQuoteN", { n: numbers.get(q.id) ?? 0 })}
                          >
                            {t("sourcing.detail.editQuote")}
                          </button>
                        </Fragment>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
