"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ListChecks, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useCanEdit } from "@/components/item-access";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { listLaunchProducts } from "@/lib/actions/launch-checklist";
import { daysBetween, launchProgress, todaySgt, type LaunchProduct } from "@/lib/launch-checklist";
import { LaunchBulkDialog } from "./bulk-dialog";
import { LaunchChecklist } from "./checklist";
import { LaunchProductDialog } from "./product-dialog";
import { LaunchPerformance } from "./performance";
import { PicLine, ProgressBar } from "./shared";

export type LaunchTab = "active" | "completed" | "performance";

export function LaunchChecklistView({ initialId, initialTab }: { initialId: string | null; initialTab: LaunchTab }) {
  const t = useT();
  const locale = useLocale();
  const canEdit = useCanEdit();
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<LaunchTab>(initialTab);
  const [openId, setOpenId] = useState<string | null>(initialId);
  const [products, setProducts] = useState<LaunchProduct[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatusState] = useState<{ text: string; error: boolean } | null>(null);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);

  const setStatus = (text: string | null, error = false) => setStatusState(text ? { text, error } : null);

  function refresh() {
    return listLaunchProducts().then(({ data, error }) => {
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

  /** Keeps ?tab= and ?id= in the URL so a checklist can be linked to and survives a reload. */
  function navigate(nextTab: LaunchTab, nextId: string | null) {
    if (nextTab !== tab) setSelected(new Set());
    setTab(nextTab);
    setOpenId(nextId);
    const params = new URLSearchParams();
    if (nextTab !== "active") params.set("tab", nextTab);
    if (nextId) params.set("id", nextId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const today = todaySgt();
  const shown = useMemo(
    () => (products ?? []).filter((p) => (tab === "completed" ? p.completedAt : !p.completedAt)),
    [products, tab]
  );
  // Only SKUs still listed on this tab count (a deleted or moved one drops out).
  const selectedShown = shown.filter((p) => selected.has(p.id));
  const allSelected = shown.length > 0 && selectedShown.length === shown.length;

  function toggleSelected(id: string, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={tab}
          onValueChange={(v) => navigate(v, null)}
          options={[
            { value: "active", label: t("launchChecklist.tabs.active") },
            { value: "completed", label: t("launchChecklist.tabs.completed") },
            { value: "performance", label: t("launchChecklist.tabs.performance") },
          ]}
        />
        {canEdit && (
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" />
            {t("launchChecklist.addSku")}
          </Button>
        )}
      </div>

      {status && (
        <p
          role="status"
          className={cn(
            "rounded-md px-3 py-2 text-sm",
            status.error ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {status.text}
        </p>
      )}
      {canEdit && tab !== "performance" && selectedShown.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-primary/5 px-3 py-2 text-sm">
          <span className="font-medium">{t("launchChecklist.bulk.selected", { count: selectedShown.length })}</span>
          <Button size="sm" onClick={() => setBulkOpen(true)}>
            <ListChecks className="size-4" />
            {t("launchChecklist.bulk.open")}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
            {t("launchChecklist.bulk.clearSelection")}
          </Button>
        </div>
      )}
      {loadError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{loadError}</p>}

      {products === null && !loadError ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : tab === "performance" ? (
        <LaunchPerformance
          products={products ?? []}
          onOpen={(id) => navigate(products?.find((p) => p.id === id)?.completedAt ? "completed" : "active", id)}
        />
      ) : shown.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          {tab === "completed"
            ? t("launchChecklist.list.emptyCompleted")
            : canEdit
              ? t("launchChecklist.list.empty")
              : t("launchChecklist.list.emptyViewOnly")}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                {canEdit && (
                  <th className="w-8 py-2 pl-3">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={selectedShown.length > 0 && !allSelected}
                      onCheckedChange={(v) => setSelected(v ? new Set(shown.map((p) => p.id)) : new Set())}
                      aria-label={t("launchChecklist.bulk.selectAll")}
                      title={t("launchChecklist.bulk.selectAll")}
                    />
                  </th>
                )}
                <th className="px-3 py-2 font-medium">{t("launchChecklist.list.sku")}</th>
                <th className="px-3 py-2 font-medium">{t("launchChecklist.list.factory")}</th>
                <th className="px-3 py-2 font-medium">{t("launchChecklist.list.pic")}</th>
                <th className="px-3 py-2 font-medium">{t("launchChecklist.list.started")}</th>
                <th className="px-3 py-2 font-medium">{t("launchChecklist.list.progress")}</th>
                <th className="px-3 py-2 font-medium">{t("launchChecklist.list.nowAt")}</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const prog = launchProgress(p);
                const open = openId === p.id;
                return (
                  <Fragment key={p.id}>
                    <tr
                      className={cn("cursor-pointer border-t hover:bg-muted/40", open && "bg-muted/40")}
                      onClick={() => navigate(tab, open ? null : p.id)}
                    >
                      {canEdit && (
                        <td className="py-2.5 pl-3" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selected.has(p.id)}
                            onCheckedChange={(v) => toggleSelected(p.id, Boolean(v))}
                            aria-label={t("launchChecklist.bulk.selectSku", { sku: p.sku })}
                          />
                        </td>
                      )}
                      <td className="px-3 py-2.5 font-medium">{p.sku}</td>
                      <td className="px-3 py-2.5">{p.factory || t("common.dash")}</td>
                      <td className="px-3 py-2.5">
                        <PicLine product={p} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <div>{formatDate(locale, p.startedOn)}</div>
                        <div className="text-xs text-muted-foreground">
                          {t("launchChecklist.list.days", { days: daysBetween(p.startedOn, today) })}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <ProgressBar finished={prog.finished} total={prog.total} />
                      </td>
                      <td className="px-3 py-2.5">
                        {prog.current ? (
                          <div className="min-w-40">
                            <div>{t(`launchChecklist.steps.${prog.current}.title`)}</div>
                            {prog.waiting.length > 0 && (
                              <div className="mt-0.5 line-clamp-1 text-xs text-amber-700 dark:text-amber-300" title={prog.waiting[0].note}>
                                {t("launchChecklist.list.waiting")}: {prog.waiting[0].note}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-300">{t("launchChecklist.list.allDone")}</span>
                        )}
                      </td>
                      <td className="px-2 text-muted-foreground">
                        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
                      </td>
                    </tr>
                    {open && (
                      <tr className="border-t">
                        <td colSpan={canEdit ? 8 : 7} className="bg-muted/20 p-3 sm:p-4">
                          <LaunchChecklist
                            product={p}
                            onChanged={refresh}
                            onStatus={setStatus}
                            onDeleted={() => {
                              navigate(tab, null);
                              refresh();
                            }}
                            onClose={() => navigate(tab, null)}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <LaunchBulkDialog
        open={bulkOpen}
        products={selectedShown}
        onClose={() => setBulkOpen(false)}
        onDone={(r) => {
          setBulkOpen(false);
          setStatus(
            [
              t("launchChecklist.bulk.result", { changed: r.changed, skipped: r.skipped }),
              r.tasksCreated ? t("launchChecklist.bulk.tasksCreated", { count: r.tasksCreated }) : "",
            ]
              .filter(Boolean)
              .join(" ")
          );
          refresh();
        }}
      />
      <LaunchProductDialog
        open={adding}
        product={null}
        onClose={() => setAdding(false)}
        onSaved={(id) => {
          setAdding(false);
          setStatus(t("launchChecklist.saved"));
          refresh().then(() => navigate("active", id));
        }}
      />
    </div>
  );
}
