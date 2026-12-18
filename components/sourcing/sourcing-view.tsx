"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Download, FileSpreadsheet, History, ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCanEdit } from "@/components/item-access";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { deleteSourcingProduct, listSourcingProducts, setSourcingPriority } from "@/lib/actions/sourcing";
import type { SourcingProductSummary, SourcingView as View } from "@/lib/sourcing-constants";
import { ConfirmDialog, QUOTE_TEMPLATE_NAME, QUOTE_TEMPLATE_URL, SourcingImg, fileUrl } from "./shared";
import { ProductDialog } from "./product-dialog";
import { ProductDetail } from "./product-detail";
import { ImportRequestsSheet } from "./import-requests";
import { ExportButton } from "@/components/import-export/export-button";

export function SourcingView({ initialView, initialId }: { initialView: View; initialId: string | null }) {
  const t = useT();
  const canEdit = useCanEdit();
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState<View>(initialView);
  const [openId, setOpenId] = useState<string | null>(initialId);
  const [products, setProducts] = useState<SourcingProductSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatusState] = useState<{ text: string; error: boolean } | null>(null);
  const [priorityAsc, setPriorityAsc] = useState(true);
  const [editing, setEditing] = useState<SourcingProductSummary | "new" | null>(null);
  const [toDelete, setToDelete] = useState<SourcingProductSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  // Bumped when the product dialog saves, so an open detail reloads its name/references.
  const [detailVersion, setDetailVersion] = useState(0);

  const setStatus = (text: string | null, error = false) => setStatusState(text ? { text, error } : null);

  function refresh() {
    return listSourcingProducts().then(({ data, error }) => {
      if (error) setLoadError(error);
      else {
        setProducts(data ?? []);
        setLoadError(null);
      }
    });
  }

  useEffect(() => {
    refresh();
  }, []);

  /** Keeps ?view= and ?id= in the URL so a product can be linked to and survives a reload. */
  function navigate(nextView: View, nextId: string | null) {
    setView(nextView);
    setOpenId(nextId);
    const params = new URLSearchParams();
    if (nextView === "history") params.set("view", "history");
    if (nextId) params.set("id", nextId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  async function changePriority(p: SourcingProductSummary, value: number) {
    setProducts((list) => list && list.map((x) => (x.id === p.id ? { ...x, priority: value } : x)));
    const { error } = await setSourcingPriority(p.id, value);
    if (error) {
      setStatus(error, true);
      refresh();
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await deleteSourcingProduct(toDelete.id);
    setDeleting(false);
    if (openId === toDelete.id) navigate(view, null);
    setToDelete(null);
    setStatus(error ?? t("sourcing.deleted"), Boolean(error));
    refresh();
  }

  const inView = (p: SourcingProductSummary) => (p.stage === "history") === (view === "history");
  const list = (products ?? [])
    .filter(inView)
    .sort((a, b) => (priorityAsc ? 1 : -1) * (a.priority - b.priority) || a.createdAt.localeCompare(b.createdAt));

  return (
    <div className="space-y-4 px-6 pb-10 md:px-8">
      {/* Header actions: template + History toggle */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button variant="outline" nativeButton={false} render={<a href={QUOTE_TEMPLATE_URL} download={QUOTE_TEMPLATE_NAME} />}>
          <Download /> {t("sourcing.downloadTemplate")}
        </Button>
        <ExportButton kind="sourcing" />
        <Button
          variant={view === "history" ? "secondary" : "outline"}
          onClick={() => {
            setStatus(null);
            navigate(view === "history" ? "active" : "history", null);
          }}
        >
          <History /> {view === "history" ? t("sourcing.backToNew") : t("sourcing.history")}
        </Button>
      </div>

      {/* View title + New product */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-lg font-semibold">{view === "history" ? t("sourcing.history") : t("sourcing.viewNew")}</h2>
        {view === "active" && canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setImporting(true)}>
              <FileSpreadsheet /> {t("sourcing.importRequests")}
            </Button>
            <Button onClick={() => setEditing("new")}>
              <Plus /> {t("sourcing.newProduct")}
            </Button>
          </div>
        )}
      </div>

      {status && (
        <p
          role="status"
          className={cn(
            "flex items-start justify-between gap-3 border-l-2 px-3 py-2 text-sm",
            status.error ? "border-destructive bg-destructive/10 text-destructive" : "border-primary bg-primary/10"
          )}
        >
          {status.text}
          <button onClick={() => setStatus(null)} className="shrink-0 text-xs text-muted-foreground hover:text-foreground">
            {t("sourcing.dismiss")}
          </button>
        </p>
      )}

      {loadError ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-destructive">{loadError}</div>
      ) : !products ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center text-sm text-muted-foreground">
          {view === "history" ? t("sourcing.list.emptyHistory") : canEdit ? t("sourcing.list.emptyNew") : t("sourcing.list.emptyNewViewOnly")}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="grid grid-cols-[minmax(0,1fr)_5rem_6rem_8rem] items-center gap-3 border-b bg-muted/50 px-4 py-2.5 text-xs font-medium text-muted-foreground">
            <span>{t("sourcing.list.name")}</span>
            <button onClick={() => setPriorityAsc((v) => !v)} className="text-left hover:text-foreground hover:underline" aria-label={t("sourcing.list.sortPriority")}>
              {t("sourcing.list.priority")} {priorityAsc ? "↑" : "↓"}
            </button>
            <span>{t("sourcing.list.status")}</span>
            <span>{t("sourcing.list.actions")}</span>
          </div>
          {list.map((p) => {
            const open = openId === p.id;
            return (
              <article key={p.id} className="border-b last:border-b-0">
                <div className={cn("grid grid-cols-[minmax(0,1fr)_5rem_6rem_8rem] items-center gap-3 px-4 py-2.5", open && "bg-muted/30")}>
                  <button
                    type="button"
                    onClick={() => navigate(view, open ? null : p.id)}
                    aria-expanded={open}
                    aria-controls={`product-${p.id}`}
                    className="flex min-w-0 items-center gap-3 text-left"
                  >
                    {p.thumbnailId ? (
                      <SourcingImg src={fileUrl(p.thumbnailId)} alt="" className="size-11 shrink-0 rounded-md border bg-muted/30" />
                    ) : (
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground" aria-hidden>
                        <ImageIcon className="size-4" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <strong className="block truncate text-[15px]">{p.name}</strong>
                      <small className="text-xs text-muted-foreground">{t("sourcing.list.supplierCount", { count: p.supplierCount })}</small>
                    </span>
                    <ChevronDown className={cn("ml-auto size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
                  </button>
                  <span>
                    {canEdit ? (
                      <select
                        value={p.priority}
                        onChange={(e) => changePriority(p, Number(e.target.value))}
                        aria-label={t("sourcing.list.priorityOf", { name: p.name })}
                        className="rounded-md border border-input bg-background px-1.5 py-0.5 text-sm"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="tabular-nums">{p.priority}</span>
                    )}
                  </span>
                  <span>
                    {p.stage === "found" && (
                      <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-xs whitespace-nowrap text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                        {t("sourcing.list.found")}
                      </span>
                    )}
                  </span>
                  <span className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                    {canEdit && (
                      <>
                        <button onClick={() => setEditing(p)} className="text-primary hover:underline">
                          {t("sourcing.list.edit")}
                        </button>
                        <button onClick={() => setToDelete(p)} className="text-destructive hover:underline">
                          {t("sourcing.list.delete")}
                        </button>
                      </>
                    )}
                  </span>
                </div>
                {open && (
                  <div id={`product-${p.id}`}>
                    <ProductDetail
                      key={`${p.id}-${detailVersion}`}
                      productId={p.id}
                      canEdit={canEdit}
                      setStatus={setStatus}
                      onChanged={refresh}
                      onMoved={(message) => {
                        setStatus(message);
                        navigate(view, null);
                        refresh();
                      }}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ProductDialog
        open={editing !== null}
        product={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={(id, message) => {
          const isNew = editing === "new";
          setEditing(null);
          setStatus(message);
          setDetailVersion((v) => v + 1);
          if (isNew) navigate("active", id);
          refresh();
        }}
      />
      <ImportRequestsSheet
        open={importing}
        onOpenChange={setImporting}
        onImported={({ added, updated, deleted, skipped }) => {
          setStatus(
            (updated || deleted
              ? t("sourcing.list.syncedFromImport", { added, updated, deleted })
              : t("sourcing.list.addedFromImport", { count: added })) +
              (skipped ? t("sourcing.list.skippedFromImport", { count: skipped }) : "")
          );
          if (view !== "active") navigate("active", null);
          refresh();
        }}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title={t("sourcing.list.deleteTitle")}
        description={t("sourcing.list.deleteBody", { name: toDelete?.name ?? "" })}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
