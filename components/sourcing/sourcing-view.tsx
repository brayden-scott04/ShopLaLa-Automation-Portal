"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Download, History, ImageIcon, Plus } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCanEdit } from "@/components/item-access";
import { cn } from "@/lib/utils";
import { deleteSourcingProduct, listSourcingProducts, setSourcingPriority } from "@/lib/actions/sourcing";
import {
  PROGRESS_LABELS,
  STAGE_DESCRIPTIONS,
  STAGE_LABELS,
  isHttpUrl,
  progressOf,
  type SourcingProductSummary,
  type SourcingProgress,
  type SourcingRef,
  type SourcingStage,
} from "@/lib/sourcing-constants";
import { ConfirmDialog, SourcingImg, fileUrl } from "./shared";
import { ProductDialog } from "./product-dialog";
import { ProductDetail } from "./product-detail";

const PROGRESS_STYLES: Record<SourcingProgress, string> = {
  not_started: "bg-muted text-muted-foreground",
  sourcing: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  found: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  archived: "bg-muted text-muted-foreground",
};

const EMPTY_TEXT: Record<SourcingStage, string> = {
  pending: "No products to source",
  found: "No sourced products yet",
  history: "Nothing archived yet",
};

export function SourcingView({ initialView, initialId }: { initialView: SourcingStage; initialId: string | null }) {
  const canEdit = useCanEdit();
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState<SourcingStage>(initialView);
  const [openId, setOpenId] = useState<string | null>(initialId);
  const [products, setProducts] = useState<SourcingProductSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [priorityAsc, setPriorityAsc] = useState(true);
  const [editing, setEditing] = useState<SourcingProductSummary | "new" | null>(null);
  const [toDelete, setToDelete] = useState<SourcingProductSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState<SourcingProductSummary | null>(null);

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

  /** Keeps ?view= and ?id= in the URL so a request can be linked to and survives a reload. */
  function navigate(nextView: SourcingStage, nextId: string | null) {
    setView(nextView);
    setOpenId(nextId);
    const params = new URLSearchParams();
    if (nextView !== "pending") params.set("view", nextView);
    if (nextId) params.set("id", nextId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function switchView(next: SourcingStage) {
    setStatus(null);
    navigate(next, null);
  }

  async function changePriority(p: SourcingProductSummary, value: number) {
    setProducts((list) => list && list.map((x) => (x.id === p.id ? { ...x, priority: value } : x)));
    const { error } = await setSourcingPriority(p.id, value);
    if (error) {
      setStatus(error);
      refresh();
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await deleteSourcingProduct(toDelete.id);
    setDeleting(false);
    const name = toDelete.name;
    setToDelete(null);
    setStatus(error ?? `Deleted "${name}".`);
    refresh();
  }

  const counts = { pending: 0, found: 0, history: 0 };
  for (const p of products ?? []) counts[p.stage]++;
  const list = (products ?? [])
    .filter((p) => p.stage === view)
    .sort((a, b) => (priorityAsc ? 1 : -1) * (a.priority - b.priority) || a.createdAt.localeCompare(b.createdAt));

  return (
    <div className="space-y-5 px-6 pb-10 md:px-8">
      {/* Stage tabs + History */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex gap-2" aria-label="Sourcing progress">
          {(["pending", "found"] as const).map((s) => (
            <button
              key={s}
              onClick={() => switchView(s)}
              aria-pressed={view === s}
              className={cn(
                "flex min-w-36 items-center justify-between gap-3 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                view === s ? "border-primary/40 bg-primary/10 text-foreground" : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
              )}
            >
              {STAGE_LABELS[s]}
              <span className={cn("min-w-6 rounded-full px-1.5 text-center text-xs tabular-nums", view === s ? "bg-primary/15" : "bg-muted")}>
                {products ? counts[s] : "–"}
              </span>
            </button>
          ))}
        </nav>
        <Button variant={view === "history" ? "secondary" : "outline"} aria-pressed={view === "history"} onClick={() => switchView("history")}>
          <History /> History
          {products && counts.history > 0 && <span className="text-xs text-muted-foreground tabular-nums">{counts.history}</span>}
        </Button>
      </div>

      {/* View title + New request */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{STAGE_LABELS[view]}</h2>
          <p className="text-sm text-muted-foreground">{STAGE_DESCRIPTIONS[view]}</p>
        </div>
        {view === "pending" && canEdit && !openId && (
          <Button onClick={() => setEditing("new")}>
            <Plus /> New product request
          </Button>
        )}
      </div>

      {status && (
        <p role="status" className="flex items-start justify-between gap-3 border-l-2 border-primary bg-primary/10 px-3 py-2 text-sm">
          {status}
          <button onClick={() => setStatus(null)} className="text-xs text-muted-foreground hover:text-foreground">
            Dismiss
          </button>
        </p>
      )}

      {loadError ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-destructive">{loadError}</div>
      ) : openId ? (
        <ProductDetail
          key={openId}
          productId={openId}
          canEdit={canEdit}
          setStatus={setStatus}
          onChanged={refresh}
          onBack={(message) => {
            setStatus(message ?? null);
            navigate(view, null);
            refresh();
          }}
          onStageChange={(stage, message) => {
            setStatus(message);
            navigate(stage, null);
            refresh();
          }}
        />
      ) : !products ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-separate border-spacing-0 text-sm">
              <thead>
                <tr className="[&>th]:border-b [&>th]:bg-muted/50 [&>th]:px-3.5 [&>th]:py-2.5 [&>th]:text-left [&>th]:text-xs [&>th]:font-medium [&>th]:text-muted-foreground [&>th+th]:border-l">
                  <th className="w-[15%]">Product</th>
                  <th className="w-[22%]">References / image</th>
                  <th className="w-[9%]">Reference SKU</th>
                  <th className="w-[15%]">Requirements</th>
                  <th className="w-[12%]">Excel form</th>
                  <th className="w-20">
                    <button onClick={() => setPriorityAsc((v) => !v)} className="hover:text-foreground hover:underline" aria-label={`Sort by priority, currently ${priorityAsc ? "1 first" : "5 first"}`}>
                      Priority {priorityAsc ? "↑" : "↓"}
                    </button>
                  </th>
                  <th className="w-24">Progress</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-14 text-center">
                      <p className="font-semibold">{EMPTY_TEXT[view]}</p>
                      {view === "pending" && canEdit && (
                        <p className="text-sm text-muted-foreground">Click New product request to add a product to find.</p>
                      )}
                    </td>
                  </tr>
                )}
                {list.map((p) => {
                  const progress = progressOf(p.stage, p.supplierCount);
                  return (
                    <tr
                      key={p.id}
                      onDoubleClick={(e) => canEdit && !(e.target as HTMLElement).closest("button,select,a,input") && setEditing(p)}
                      title={canEdit ? "Double-click to edit the request" : undefined}
                      className="hover:bg-muted/30 [&>td]:border-b [&>td]:px-3.5 [&>td]:py-3 [&>td]:align-top [&>td+td]:border-l"
                    >
                      <td>
                        <div className="text-[15px] font-semibold break-words">{p.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {p.supplierCount} supplier{p.supplierCount === 1 ? "" : "s"}
                        </div>
                      </td>
                      <td>
                        <div className="grid min-w-0 gap-1">
                          {p.refs.length ? p.refs.map((r, i) => <RefLink key={i} r={r} />) : <span className="text-xs text-muted-foreground">Reference links to add</span>}
                          {p.referenceImage && (
                            <button onClick={() => setPreview(p)} className="inline-flex w-max items-center gap-1 text-xs text-primary hover:underline">
                              <ImageIcon className="size-3.5" /> Reference image
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="break-words">{p.sku || "/"}</td>
                      <td>
                        {p.description ? (
                          <p className="line-clamp-2 break-words" title={p.description}>
                            {p.description}
                          </p>
                        ) : (
                          <span className="text-xs text-muted-foreground">To fill in</span>
                        )}
                      </td>
                      <td>
                        {p.workbook ? (
                          <a href={fileUrl(p.workbook.id, true)} className="inline-flex max-w-full items-center gap-1 text-primary hover:underline" title={`Download ${p.workbook.fileName}`}>
                            <Download className="size-3.5 shrink-0" />
                            <span className="truncate">{p.workbook.fileName}</span>
                          </a>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td>
                        {canEdit ? (
                          <select
                            value={p.priority}
                            onChange={(e) => changePriority(p, Number(e.target.value))}
                            aria-label={`Priority of ${p.name}`}
                            className="rounded-md border border-input bg-muted/40 px-1.5 py-0.5 text-sm"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        ) : (
                          p.priority
                        )}
                      </td>
                      <td>
                        <span className={cn("inline-block rounded-md px-2 py-0.5 text-xs whitespace-nowrap", PROGRESS_STYLES[progress])}>{PROGRESS_LABELS[progress]}</span>
                      </td>
                      <td>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {canEdit && (
                            <button onClick={() => setEditing(p)} className="text-primary hover:underline">
                              Edit
                            </button>
                          )}
                          <button onClick={() => navigate(view, p.id)} className="inline-flex items-center gap-1 font-medium whitespace-nowrap text-primary hover:underline">
                            {view === "pending" ? "Start sourcing" : "View details"} <ArrowRight className="size-3.5" />
                          </button>
                          {canEdit && (
                            <button onClick={() => setToDelete(p)} className="text-destructive hover:underline" aria-label={`Delete ${p.name}`}>
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProductDialog
        open={editing !== null}
        product={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={(_id, movedTo, message) => {
          setEditing(null);
          setStatus(message);
          if (movedTo) navigate(movedTo, null);
          else if (editing === "new" && view !== "pending") navigate("pending", null);
          refresh();
        }}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete product request"
        description={`Delete "${toDelete?.name}" from ${toDelete ? STAGE_LABELS[toDelete.stage] : ""}? Its suppliers, quotes, photos and Excel form are removed too. This can't be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Reference image · {preview?.name}</DialogTitle>
          </DialogHeader>
          <DialogBody>
            {preview?.referenceImage && <SourcingImg id={preview.referenceImage.id} alt={`Reference image for ${preview.name}`} className="mx-auto max-h-[69vh] max-w-full" />}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RefLink({ r }: { r: SourcingRef }) {
  return (
    <span className="flex min-w-0 items-baseline gap-1">
      {r.note && <span className="max-w-[40%] shrink-0 truncate text-muted-foreground">{r.note}:</span>}
      {isHttpUrl(r.url) ? (
        <a href={r.url} target="_blank" rel="noopener noreferrer" title={r.url} className="truncate text-primary hover:underline">
          {r.url}
        </a>
      ) : (
        <span className="truncate text-muted-foreground">{r.url}</span>
      )}
    </span>
  );
}
