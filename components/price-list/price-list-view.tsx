"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Check, ChevronDown, Plus, Upload, ChevronRight, Pencil, Search, TrendingDown, TrendingUp, X } from "lucide-react";
import { useCanEdit } from "@/components/item-access";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getPriceList, saveExchangeRate } from "@/lib/actions/price-list";
import {
  breakEven,
  fixedCost,
  pct,
  PRICE_TREND_DAYS,
  priceStatus,
  profitAt,
  STATUS_META,
  usd,
  type ExchangeRate,
  type PriceListData,
  type PriceListRow,
  type PriceStatus,
} from "@/lib/price-list";
import { PriceScale } from "./price-scale";
import { PriceListDetail } from "./price-list-detail";
import {
  AddSkuDialog,
  DownloadTemplateLink,
  ImportPriceListSheet,
  primaryBtn,
  secondaryBtn,
} from "./price-list-import";
import { ExportButton } from "@/components/import-export/export-button";

const inputClass =
  "rounded-md border border-input bg-background px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

type Filter = "all" | "loss" | "below" | "in" | "above" | "none";

const FILTERS: { key: Filter; label: string; match: (s: PriceStatus) => boolean; dot?: string }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "loss", label: "Losing money", match: (s) => s === "loss", dot: STATUS_META.loss.dot },
  { key: "below", label: "Below range", match: (s) => s === "below", dot: STATUS_META.below.dot },
  { key: "in", label: "In range", match: (s) => s === "low" || s === "on" || s === "high", dot: STATUS_META.on.dot },
  { key: "above", label: "Above range", match: (s) => s === "above", dot: STATUS_META.above.dot },
  { key: "none", label: "No range", match: (s) => s === "none", dot: STATUS_META.none.dot },
];

type Sort = "master" | "under" | "over" | "margin" | "sku";
const SORTS: { key: Sort; label: string }[] = [
  { key: "master", label: "Master List order" },
  { key: "under", label: "Furthest below ideal" },
  { key: "over", label: "Furthest above ideal" },
  { key: "margin", label: "Lowest margin first" },
  { key: "sku", label: "SKU A–Z" },
];

interface Computed {
  row: PriceListRow;
  status: PriceStatus;
  /** (current − ideal) ÷ ideal. */
  diff: number | null;
  margin: number | null;
  profit: number | null;
  breakEven: number | null;
}

function compute(row: PriceListRow): Computed {
  const fixed = fixedCost(row).total;
  const now = profitAt(row.currentPrice, fixed);
  return {
    row,
    status: priceStatus(row),
    diff: row.currentPrice !== null && row.ideal ? (row.currentPrice - row.ideal) / row.ideal : null,
    margin: now?.margin ?? null,
    profit: now?.profit ?? null,
    breakEven: breakEven(fixed),
  };
}

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

export function PriceListView({
  initialSku,
  canCreatePlans,
  canOpenPlans,
}: {
  initialSku: string | null;
  canCreatePlans: boolean;
  canOpenPlans: boolean;
}) {
  const [data, setData] = useState<PriceListData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("master");
  const [factory, setFactory] = useState<string>("");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(initialSku);
  const scrolledTo = useRef(false);
  const canEdit = useCanEdit();
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  /** Row to scroll to once the next reload lands (a SKU just added). */
  const scrollTarget = useRef<string | null>(null);

  const apply = useCallback((res: Awaited<ReturnType<typeof getPriceList>>) => {
    if (res.error) setError(res.error);
    else {
      setError(null);
      setData(res.data);
    }
  }, []);
  const load = useCallback(() => {
    getPriceList().then(apply);
  }, [apply]);

  useEffect(() => {
    getPriceList().then(apply);
  }, [apply]);

  // ?sku= deep link: open that row once the list is in.
  useEffect(() => {
    if (!data || !initialSku || scrolledTo.current) return;
    scrolledTo.current = true;
    document.getElementById(`price-row-${initialSku}`)?.scrollIntoView({ block: "center" });
  }, [data, initialSku]);

  useEffect(() => {
    const sku = scrollTarget.current;
    if (!data || !sku) return;
    scrollTarget.current = null;
    document.getElementById(`price-row-${sku}`)?.scrollIntoView({ block: "center" });
  }, [data]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(t);
  }, [notice]);

  /** Listed SKUs with no range yet: the likeliest ones someone opens "Add SKU" for. */
  const unpricedSkus = useMemo(
    () => (data ? data.rows.filter((r) => r.low === null && r.ideal === null && r.high === null).map((r) => r.sku) : []),
    [data]
  );

  const computed = useMemo(() => (data ? data.rows.map(compute) : []), [data]);

  const counts = useMemo(() => {
    const out = {} as Record<Filter, number>;
    for (const f of FILTERS) out[f.key] = computed.filter((c) => f.match(c.status)).length;
    return out;
  }, [computed]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = FILTERS.find((f) => f.key === filter)!.match;
    const list = computed.filter(
      (c) =>
        match(c.status) &&
        (!factory || (factory === "none" ? !c.row.factoryId : c.row.factoryId === factory)) &&
        (!q ||
          c.row.sku.toLowerCase().includes(q) ||
          c.row.asin?.toLowerCase().includes(q) ||
          c.row.productName?.toLowerCase().includes(q))
    );
    const last = (v: number | null, dir: 1 | -1) => (v === null ? Infinity : v * dir);
    if (sort === "under") list.sort((a, b) => last(a.diff, 1) - last(b.diff, 1));
    if (sort === "over") list.sort((a, b) => last(a.diff, -1) - last(b.diff, -1));
    if (sort === "margin") list.sort((a, b) => last(a.margin, 1) - last(b.margin, 1));
    if (sort === "sku") list.sort((a, b) => a.row.sku.localeCompare(b.row.sku));
    return list;
  }, [computed, filter, factory, query, sort]);

  function updateRow(sku: string, patch: Partial<PriceListRow>) {
    setData((d) => (d ? { ...d, rows: d.rows.map((r) => (r.sku === sku ? { ...r, ...patch } : r)) } : d));
  }

  if (error && !data) {
    return (
      <div className="p-6 md:p-8">
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {notice && <p className="mr-auto text-sm text-emerald-700 dark:text-emerald-400">{notice}</p>}
        <ExportButton kind="price-list" buttonClass={secondaryBtn} />
        {canEdit && (
          <>
            <DownloadTemplateLink />
            <button type="button" onClick={() => setImportOpen(true)} className={secondaryBtn}>
              <Upload className="size-4" />
              Import from Excel
            </button>
            <button type="button" onClick={() => setAddOpen(true)} className={primaryBtn}>
              <Plus className="size-4" />
              Add SKU
            </button>
          </>
        )}
      </div>

      {/* Status filters double as the summary. */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
              filter === f.key
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background hover:bg-muted"
            )}
          >
            {f.dot && <span className={cn("size-2 rounded-full", f.dot)} />}
            {f.label}
            <span className={cn("tabular-nums", filter === f.key ? "opacity-80" : "text-muted-foreground")}>
              {data ? counts[f.key] : "…"}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU, ASIN or name"
            className={cn(inputClass, "w-full pl-8")}
          />
        </div>
        <select value={factory} onChange={(e) => setFactory(e.target.value)} className={inputClass} aria-label="Factory">
          <option value="">All factories</option>
          {data?.factories.map((f) => (
            <option key={f.id} value={f.id}>
              {f.short_name}
            </option>
          ))}
          <option value="none">No factory</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={inputClass} aria-label="Sort">
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        {data && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:ml-auto">
            {data.snapshotDate && (
              <span>Prices &amp; FBA fees as of {formatShortDate(`${data.snapshotDate}T12:00:00+08:00`)}</span>
            )}
            <ExchangeRateControl rate={data.exchangeRate} onSaved={load} />
          </div>
        )}
      </div>

      <Card className="py-0">
        <CardContent className="p-0">
          {!data ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No SKUs match.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    <th className="w-8 py-2.5 pl-3" />
                    <th className="py-2.5 pr-4">SKU</th>
                    <th className="py-2.5 pr-4 text-right">Now</th>
                    <th className="w-[28%] py-2.5 pr-4">Low · Ideal · High</th>
                    <th className="py-2.5 pr-4 text-right">vs Ideal</th>
                    <th className="py-2.5 pr-4 text-right">Profit now</th>
                    <th className="py-2.5 pr-4">Range updated</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((c) => {
                    const r = c.row;
                    const open = expanded === r.sku;
                    return (
                      <Fragment key={r.sku}>
                        <tr
                          id={`price-row-${r.sku}`}
                          onClick={() => setExpanded(open ? null : r.sku)}
                          className={cn(
                            "cursor-pointer border-b transition-colors hover:bg-muted/50",
                            open && "border-b-0 bg-muted/40"
                          )}
                        >
                          <td className="py-2.5 pl-3 text-muted-foreground">
                            {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                          </td>
                          <td className="py-2.5 pr-4">
                            <div className="font-mono text-[13px] font-medium">{r.sku}</div>
                            <div className="text-xs text-muted-foreground">
                              {r.factoryName ?? "No factory"}
                              {r.activePlan && (
                                <span className="ml-2 inline-flex items-center gap-0.5 text-primary">
                                  {r.activePlan.direction === "increase" ? (
                                    <TrendingUp className="size-3" />
                                  ) : (
                                    <TrendingDown className="size-3" />
                                  )}
                                  Plan → {usd(r.activePlan.target_price)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 pr-4 text-right tabular-nums">
                            <div className="font-semibold">{usd(r.currentPrice)}</div>
                            <PriceTrend now={r.currentPrice} then={r.trendFromPrice} since={data.trendDate} />
                          </td>
                          <td className="py-2.5 pr-4">
                            <PriceScale low={r.low} ideal={r.ideal} high={r.high} current={r.currentPrice} status={c.status} />
                          </td>
                          <td className="py-2.5 pr-4 text-right tabular-nums">
                            {c.diff === null ? (
                              <span className="text-muted-foreground">—</span>
                            ) : (
                              <>
                                <div className={cn("font-medium", STATUS_META[c.status].text)}>
                                  {c.diff > 0 ? "+" : ""}
                                  {pct(c.diff, 1)}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {(r.currentPrice! - r.ideal!) > 0 ? "+" : ""}
                                  {usd(r.currentPrice! - r.ideal!)}
                                </div>
                              </>
                            )}
                          </td>
                          <td className="py-2.5 pr-4 text-right tabular-nums">
                            {c.profit === null ? (
                              <span className="text-muted-foreground">—</span>
                            ) : (
                              <>
                                <div className={cn("font-medium", c.profit < 0 && "text-red-600 dark:text-red-400")}>
                                  {usd(c.profit)}
                                </div>
                                <div className="text-xs text-muted-foreground">{pct(c.margin)} margin</div>
                              </>
                            )}
                          </td>
                          <td className="py-2.5 pr-4 text-xs text-muted-foreground">
                            {r.rangeUpdatedAt ? (
                              <>
                                <div>{formatShortDate(r.rangeUpdatedAt)}</div>
                                <div>{r.rangeUpdatedBy ?? "From sheet"}</div>
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                        {open && (
                          <tr className="border-b bg-muted/40">
                            <td colSpan={7} className="px-3 pt-1 pb-4">
                              <PriceListDetail
                                row={r}
                                status={c.status}
                                canCreatePlans={canCreatePlans}
                                canOpenPlans={canOpenPlans}
                                onRangeSaved={(patch) => updateRow(r.sku, patch)}
                                onPlansChanged={load}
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
        </CardContent>
      </Card>
      {data && (
        <p className="text-xs text-muted-foreground">
          Showing {visible.length} of {data.rows.length} SKUs. Click a row for profit details, editing and price plans.
        </p>
      )}
      {canEdit && (
        <>
          <AddSkuDialog
            open={addOpen}
            onOpenChange={setAddOpen}
            suggestions={unpricedSkus}
            onAdded={(sku) => {
              setNotice(`Added ${sku}`);
              setFilter("all");
              setFactory("");
              setQuery("");
              setExpanded(sku);
              scrollTarget.current = sku;
              load();
            }}
          />
          <ImportPriceListSheet
            open={importOpen}
            onOpenChange={setImportOpen}
            onImported={({ written, deleted, skipped }) => {
              setNotice(
                `Imported ${written} SKU${written === 1 ? "" : "s"}` +
                  (deleted ? `, deleted ${deleted} range${deleted === 1 ? "" : "s"}` : "") +
                  (skipped ? `, ${skipped} row${skipped === 1 ? "" : "s"} skipped` : "")
              );
              load();
            }}
          />
        </>
      )}
    </div>
  );
}

/** "¥6.90 per $1" with a pencil for editors. Saving reloads the list so every profit recalculates. */
function ExchangeRateControl({ rate, onSaved }: { rate: ExchangeRate; onSaved: () => void }) {
  const canEdit = useCanEdit();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const who = rate.updatedAt
    ? `Changed ${formatShortDate(rate.updatedAt)}${rate.updatedBy ? ` by ${rate.updatedBy}` : ""}`
    : "Default rate from the pricing sheet";

  async function save() {
    const n = Number(value.trim());
    if (!value.trim() || !Number.isFinite(n)) {
      setError("Enter a number, e.g. 7.10");
      return;
    }
    setPending(true);
    const res = await saveExchangeRate(n);
    setPending(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setError(null);
    setEditing(false);
    onSaved();
  }

  if (!editing) {
    return (
      <span className="inline-flex items-center gap-1" title={who}>
        Exchange rate <span className="font-medium text-foreground tabular-nums">¥{rate.rmbPerUsd.toFixed(2)}</span> = $1
        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setValue(rate.rmbPerUsd.toFixed(2));
              setError(null);
              setEditing(true);
            }}
            className="rounded p-0.5 hover:bg-muted hover:text-foreground"
            aria-label="Change exchange rate"
          >
            <Pencil className="size-3.5" />
          </button>
        )}
      </span>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="inline-flex flex-wrap items-center gap-1"
    >
      ¥
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        inputMode="decimal"
        aria-label="RMB per USD"
        className="w-16 rounded-md border border-input bg-background px-1.5 py-0.5 text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
      />
      = $1
      <button type="submit" disabled={pending} className="rounded p-0.5 text-primary hover:bg-muted" aria-label="Save rate">
        <Check className="size-3.5" />
      </button>
      <button type="button" onClick={() => setEditing(false)} className="rounded p-0.5 hover:bg-muted" aria-label="Cancel">
        <X className="size-3.5" />
      </button>
      {error && <span className="w-full text-destructive">{error}</span>}
    </form>
  );
}

/** "+$2.00 30d" under the current price: the move since the snapshot ~PRICE_TREND_DAYS ago. */
function PriceTrend({ now, then, since }: { now: number | null; then: number | null; since: string | null }) {
  if (now === null || then === null || !since) return null;
  const diff = now - then;
  const title = `Since ${new Date(`${since}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}: ${usd(then)} → ${usd(now)}`;
  if (Math.abs(diff) < 0.005) {
    return (
      <div className="text-xs text-muted-foreground" title={title}>
        no change {PRICE_TREND_DAYS}d
      </div>
    );
  }
  return (
    <div
      title={title}
      className={cn(
        "inline-flex items-center gap-0.5 text-xs",
        diff > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
      )}
    >
      {diff > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
      {usd(Math.abs(diff))} {PRICE_TREND_DAYS}d
    </div>
  );
}
