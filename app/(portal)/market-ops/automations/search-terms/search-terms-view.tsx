"use client";

import { Fragment, useEffect, useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Download, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  getConvertedSearchTerms,
  getSearchTermsMeta,
  getSearchTermSources,
  type ConvertedSearchTerm,
  type SearchTermSource,
  type SearchTermsMeta,
} from "@/lib/actions/search-terms";
import {
  AD_PRODUCT_LABELS,
  ATTRIBUTION_DAYS,
  COUNTRY_NAMES,
  DATE_PRESETS,
  DEFAULT_PRESET,
  FULL_RETENTION_DAYS,
  TERM_STATUS_LABELS,
  describeTargeted,
  isAsinTerm,
  termStatus,
  type AdProduct,
  type TermStatus,
} from "@/lib/search-terms-constants";

// ── Helpers ────────────────────────────────────────────────────────────────

interface Row extends ConvertedSearchTerm {
  status: TermStatus;
  acos: number | null;
  cvr: number | null;
  cpc: number | null;
}

type SortKey = "search_term" | "purchases" | "sales" | "cost" | "acos" | "clicks" | "cvr" | "last_converted";
type StatusFilter = TermStatus | "all";
type ProductFilter = AdProduct | "all";

const RENDER_STEP = 300;

function isoDaysAgo(days: number, from?: string): string {
  const d = from ? new Date(`${from}T00:00:00Z`) : new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "never";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

const pct = (v: number | null) => (v == null ? "—" : `${(v * 100).toFixed(1)}%`);

function toRow(t: ConvertedSearchTerm): Row {
  return {
    ...t,
    status: termStatus(t.search_term, t.ad_product, t.targeted),
    acos: t.sales > 0 ? t.cost / t.sales : null,
    cvr: t.clicks > 0 ? t.purchases / t.clicks : null,
    cpc: t.clicks > 0 ? t.cost / t.clicks : null,
  };
}

const STATUS_BADGE: Record<TermStatus, string> = {
  new: "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  partial: "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  exact: "border-border bg-muted text-muted-foreground",
};

// ── Page ───────────────────────────────────────────────────────────────────

export default function SearchTermsView() {
  const [meta, setMeta] = useState<SearchTermsMeta | null>(null);
  const [metaLoading, setMetaLoading] = useState(true);
  // The loaded result, tagged with the query it answers, so "loading" is derived, not set in an effect.
  const [loaded, setLoaded] = useState<{ key: string; terms: ConvertedSearchTerm[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const [country, setCountry] = useState<string>("");
  const [preset, setPreset] = useState<number | "custom">(DEFAULT_PRESET);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const [product, setProduct] = useState<ProductFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("new");
  const [minOrders, setMinOrders] = useState("1");
  const [maxAcos, setMaxAcos] = useState("");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("purchases");
  const [sortDesc, setSortDesc] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [limitState, setLimitState] = useState<{ key: string; n: number }>({ key: "", n: RENDER_STEP });

  useEffect(() => {
    startTransition(async () => {
      const { data, error } = await getSearchTermsMeta();
      if (error) setError(error);
      else {
        setMeta(data);
        if (data?.countries.length) setCountry(data.countries[0].code);
      }
      setMetaLoading(false);
    });
  }, []);

  const countryInfo = meta?.countries.find((c) => c.code === country) ?? null;
  // The latest day the sync pulled for this marketplace (its own "yesterday").
  const lastDay = countryInfo?.window?.[1] ?? isoDaysAgo(1);

  // A preset counts back from the marketplace's last synced day.
  const to = preset === "custom" ? customTo : lastDay;
  const from = preset === "custom" ? customFrom : isoDaysAgo(preset - 1, lastDay);
  const queryKey = `${country}|${from}|${to}`;
  const termsLoading = Boolean(country && from && to) && loaded?.key !== queryKey;
  const terms = loaded?.key === queryKey ? loaded.terms : null;

  useEffect(() => {
    if (!country || !from || !to) return;
    let cancelled = false;
    getConvertedSearchTerms(country, from, to).then(({ data, error }) => {
      if (cancelled) return;
      if (error) setError(error);
      else setError(null);
      setLoaded({ key: `${country}|${from}|${to}`, terms: data ?? [] });
    });
    return () => {
      cancelled = true;
    };
  }, [country, from, to]);

  function pickDate(which: "from" | "to", value: string) {
    // Switching to Custom starts from whatever range is showing now.
    setCustomFrom(which === "from" ? value : from);
    setCustomTo(which === "to" ? value : to);
    setPreset("custom");
  }

  const filterKey = `${queryKey}|${product}|${statusFilter}|${minOrders}|${maxAcos}|${query}`;
  const renderLimit = limitState.key === filterKey ? limitState.n : RENDER_STEP;

  const rows = useMemo(() => (terms ?? []).map(toRow), [terms]);
  const inProduct = useMemo(() => rows.filter((r) => product === "all" || r.ad_product === product), [rows, product]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = Number(minOrders) || 0;
    const maxA = maxAcos.trim() === "" ? null : Number(maxAcos) / 100;
    const list = inProduct.filter(
      (r) =>
        (statusFilter === "all" || r.status === statusFilter) &&
        r.purchases >= min &&
        (maxA == null || Number.isNaN(maxA) || (r.acos ?? 0) <= maxA) &&
        (!q || r.search_term.includes(q))
    );
    const val = (r: Row): number | string => {
      switch (sortKey) {
        case "search_term":
          return r.search_term;
        case "last_converted":
          return r.last_converted ?? "";
        case "acos":
          return r.acos ?? Infinity;
        case "cvr":
          return r.cvr ?? -1;
        default:
          return r[sortKey];
      }
    };
    return [...list].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return (sortDesc ? -cmp : cmp) || b.purchases - a.purchases;
    });
  }, [inProduct, statusFilter, minOrders, maxAcos, query, sortKey, sortDesc]);

  const stats = useMemo(() => {
    const sum = (list: Row[], k: "purchases" | "sales" | "cost") => list.reduce((n, r) => n + r[k], 0);
    const candidates = inProduct.filter((r) => r.status === "new");
    return {
      converted: inProduct.length,
      orders: sum(inProduct, "purchases"),
      sales: sum(inProduct, "sales"),
      cost: sum(inProduct, "cost"),
      candidates: candidates.length,
      candidateOrders: sum(candidates, "purchases"),
      candidateSales: sum(candidates, "sales"),
      counts: {
        new: candidates.length,
        partial: inProduct.filter((r) => r.status === "partial").length,
        exact: inProduct.filter((r) => r.status === "exact").length,
        all: inProduct.length,
      } as Record<StatusFilter, number>,
    };
  }, [inProduct]);

  const money = useMemo(() => {
    const fmt = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: countryInfo?.currency ?? "USD",
      maximumFractionDigits: 2,
    });
    return (v: number) => fmt.format(v);
  }, [countryInfo?.currency]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortDesc((d) => !d);
    else {
      setSortKey(key);
      setSortDesc(key !== "search_term" && key !== "acos");
    }
  }

  async function exportExcel() {
    const XLSX = await import("xlsx");
    const cur = countryInfo?.currency ?? "";
    const data = filtered.map((r) => ({
      "Search term": r.search_term,
      "Ad type": r.ad_product,
      Status: isAsinTerm(r.search_term) && r.status === "new" ? "New ASIN target" : TERM_STATUS_LABELS[r.status],
      "Already targeted as": describeTargeted(r.targeted),
      Orders: r.purchases,
      Units: r.units,
      [`Sales (${cur})`]: r.sales,
      [`Spend (${cur})`]: r.cost,
      "ACOS %": r.acos == null ? "" : Number((r.acos * 100).toFixed(1)),
      Clicks: r.clicks,
      Impressions: r.impressions,
      "Conversion %": r.cvr == null ? "" : Number((r.cvr * 100).toFixed(1)),
      [`CPC (${cur})`]: r.cpc == null ? "" : Number(r.cpc.toFixed(2)),
      Campaigns: r.campaigns,
      "Ad groups": r.ad_groups,
      "Days with orders": r.days_converted,
      "Last order day": r.last_converted ?? "",
    }));
    const sheet = XLSX.utils.json_to_sheet(data);
    sheet["!cols"] = Object.keys(data[0] ?? {}).map((k) => ({
      wch: k === "Search term" ? 40 : k === "Already targeted as" ? 30 : Math.max(10, k.length + 2),
    }));
    sheet["!autofilter"] = { ref: sheet["!ref"] ?? "A1" };
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Search terms");
    XLSX.writeFile(book, `search-terms-${country}-${from}-to-${to}.xlsx`);
  }

  const lastRun = meta?.lastRun;
  const lastGood = meta?.lastGoodRun;
  const partialHistory = from !== "" && from < isoDaysAgo(FULL_RETENTION_DAYS);
  const visible = filtered.slice(0, renderLimit);

  return (
    <div className="space-y-6 px-6 pb-6 md:px-8 md:pb-8">
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {metaLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !meta?.countries.length ? (
        <Card>
          <CardContent>
            <p className="py-10 text-center text-sm text-muted-foreground">
              No search-term data yet. The daily sync pulls every marketplace&apos;s Sponsored Products
              and Sponsored Brands search-term reports; this page fills in after its first run.
              {lastRun?.status === "error" && lastRun.errors?.length ? ` Last run failed: ${lastRun.errors[0]}` : ""}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {lastRun && lastRun.status !== "ok" && (
            <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
              The latest sync {lastRun.status === "error" ? "failed" : "only partly worked"} (
              {relativeTime(lastRun.created_at)}). {lastRun.errors?.slice(0, 3).join(" · ")}
              {(lastRun.errors?.length ?? 0) > 3 ? ` · and ${(lastRun.errors?.length ?? 0) - 3} more` : ""}
            </div>
          )}

          <Card>
            <CardContent className="flex flex-wrap items-end gap-4">
              <label className="space-y-1 text-sm">
                <span className="block text-xs font-medium text-muted-foreground">Marketplace</span>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="rounded-md border border-input bg-background px-2 py-1.5 text-sm"
                >
                  {meta.countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} · {COUNTRY_NAMES[c.code] ?? c.code}
                    </option>
                  ))}
                </select>
              </label>
              <div className="space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">Date range</span>
                <Tabs value={String(preset)} onValueChange={(v) => setPreset(v === "custom" ? "custom" : Number(v))}>
                  <TabsList>
                    {DATE_PRESETS.map((d) => (
                      <TabsTrigger key={d} value={String(d)}>
                        {d}d
                      </TabsTrigger>
                    ))}
                    <TabsTrigger value="custom">Custom</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
              <div className="flex items-end gap-2 text-sm">
                <label className="space-y-1">
                  <span className="block text-xs font-medium text-muted-foreground">From</span>
                  <input
                    type="date"
                    value={from}
                    max={to || undefined}
                    onChange={(e) => pickDate("from", e.target.value)}
                    className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-xs font-medium text-muted-foreground">To</span>
                  <input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(e) => pickDate("to", e.target.value)}
                    className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                  />
                </label>
              </div>
              <div className="space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">Ad type</span>
                <Tabs value={product} onValueChange={(v) => setProduct(v as ProductFilter)}>
                  <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="SP">Sponsored Products</TabsTrigger>
                    <TabsTrigger value="SB">Sponsored Brands</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardContent>
          </Card>

          {partialHistory && (
            <div className="rounded-md border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
              Days older than {FULL_RETENTION_DAYS} days keep only the rows where a search term led to
              an order, so spend and ACOS for that part of the range are understated.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              label="Search terms with orders"
              value={termsLoading ? "…" : stats.converted.toLocaleString()}
              sub={`${stats.orders.toLocaleString()} orders · ${money(stats.sales)} sales`}
            />
            <StatTile
              label="New keyword candidates"
              value={termsLoading ? "…" : stats.candidates.toLocaleString()}
              sub={`${stats.candidateOrders.toLocaleString()} orders · ${money(stats.candidateSales)} sales, not targeted anywhere yet`}
              tone={stats.candidates > 0 ? "good" : undefined}
            />
            <StatTile
              label="ACOS on these terms"
              value={termsLoading ? "…" : pct(stats.sales > 0 ? stats.cost / stats.sales : null)}
              sub={`${money(stats.cost)} spend`}
            />
            <StatTile
              label="Last synced"
              value={relativeTime(lastGood?.created_at)}
              sub={`${country} data up to ${lastDay}`}
              tone={lastRun?.status === "error" ? "warn" : undefined}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Search terms that led to orders</CardTitle>
              <CardDescription>
                Customer search terms with at least one order in the selected range, from {COUNTRY_NAMES[country] ?? country}
                &apos;s Sponsored Products ({ATTRIBUTION_DAYS.SP}-day orders) and Sponsored Brands (
                {ATTRIBUTION_DAYS.SB}-day orders) campaigns. <strong>New keyword candidate</strong> means the term
                isn&apos;t a keyword (or, for an ASIN, a product target) anywhere in this marketplace yet.{" "}
                <strong>Not exact yet</strong> means it is only targeted as phrase/broad, or only in the other ad type.
                Amounts are in {countryInfo?.currency ?? "the marketplace currency"}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                  <TabsList>
                    {(["new", "partial", "exact", "all"] as StatusFilter[]).map((s) => (
                      <TabsTrigger key={s} value={s} className="gap-1.5">
                        {s === "all" ? "All" : TERM_STATUS_LABELS[s]}
                        <Badge variant="secondary">{stats.counts[s]}</Badge>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <div className="relative w-full max-w-60">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search terms"
                    className="w-full rounded-md border border-input bg-background py-1.5 pr-2 pl-8 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  Min orders
                  <input
                    type="number"
                    min={1}
                    value={minOrders}
                    onChange={(e) => setMinOrders(e.target.value)}
                    className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  Max ACOS %
                  <input
                    type="number"
                    min={0}
                    value={maxAcos}
                    placeholder="Any"
                    onChange={(e) => setMaxAcos(e.target.value)}
                    className="w-20 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  />
                </label>
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-auto"
                  disabled={!filtered.length}
                  onClick={exportExcel}
                >
                  <Download className="size-4" />
                  Export {filtered.length.toLocaleString()} to Excel
                </Button>
              </div>

              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="w-6 px-2 py-2"></th>
                      <SortTh label="Search term" k="search_term" {...{ sortKey, sortDesc, toggleSort }} />
                      <th className="px-3 py-2 text-left font-medium">Status</th>
                      <SortTh label="Orders" k="purchases" right {...{ sortKey, sortDesc, toggleSort }} />
                      <SortTh label="Sales" k="sales" right {...{ sortKey, sortDesc, toggleSort }} />
                      <SortTh label="Spend" k="cost" right {...{ sortKey, sortDesc, toggleSort }} />
                      <SortTh label="ACOS" k="acos" right {...{ sortKey, sortDesc, toggleSort }} />
                      <SortTh label="Clicks" k="clicks" right {...{ sortKey, sortDesc, toggleSort }} />
                      <SortTh label="Conv. %" k="cvr" right {...{ sortKey, sortDesc, toggleSort }} />
                      <SortTh label="Last order" k="last_converted" right {...{ sortKey, sortDesc, toggleSort }} />
                    </tr>
                  </thead>
                  <tbody>
                    {termsLoading && (
                      <tr>
                        <td colSpan={10} className="px-3 py-3">
                          <Skeleton className="h-24 w-full" />
                        </td>
                      </tr>
                    )}
                    {!termsLoading && visible.length === 0 && (
                      <tr>
                        <td colSpan={10} className="px-3 py-8 text-center text-muted-foreground">
                          No search terms match.
                        </td>
                      </tr>
                    )}
                    {!termsLoading &&
                      visible.map((r) => {
                        const key = `${r.ad_product}|${r.search_term}`;
                        const open = expanded === key;
                        const asin = isAsinTerm(r.search_term);
                        return (
                          <Fragment key={key}>
                            <tr
                              onClick={() => setExpanded(open ? null : key)}
                              className="cursor-pointer border-t border-border align-top hover:bg-muted/50"
                            >
                              <td className="px-2 py-2 text-muted-foreground">
                                {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                              </td>
                              <td className="px-3 py-2">
                                <div className="font-medium">
                                  {asin ? r.search_term.toUpperCase() : r.search_term}
                                  {asin && (
                                    <Badge variant="outline" className="ml-1.5 align-middle">
                                      ASIN
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {AD_PRODUCT_LABELS[r.ad_product]} · {r.campaigns} campaign{r.campaigns === 1 ? "" : "s"}
                                </div>
                              </td>
                              <td className="px-3 py-2">
                                <span
                                  className={cn(
                                    "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
                                    STATUS_BADGE[r.status]
                                  )}
                                >
                                  {asin && r.status === "new" ? "New ASIN target" : TERM_STATUS_LABELS[r.status]}
                                </span>
                                <div className="mt-1 max-w-56 text-xs text-muted-foreground">
                                  {describeTargeted(r.targeted)}
                                </div>
                              </td>
                              <td className="px-3 py-2 text-right font-medium tabular-nums">{r.purchases.toLocaleString()}</td>
                              <td className="px-3 py-2 text-right tabular-nums">{money(r.sales)}</td>
                              <td className="px-3 py-2 text-right tabular-nums">{money(r.cost)}</td>
                              <td className="px-3 py-2 text-right tabular-nums">{pct(r.acos)}</td>
                              <td className="px-3 py-2 text-right tabular-nums">{r.clicks.toLocaleString()}</td>
                              <td className="px-3 py-2 text-right tabular-nums">{pct(r.cvr)}</td>
                              <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">{r.last_converted ?? "—"}</td>
                            </tr>
                            {open && (
                              <tr className="border-t border-border bg-muted/30">
                                <td colSpan={10} className="px-4 py-4">
                                  <SourcesTable
                                    country={country}
                                    adProduct={r.ad_product}
                                    term={r.search_term}
                                    from={from}
                                    to={to}
                                    money={money}
                                    onError={setError}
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
              {!termsLoading && filtered.length > renderLimit && (
                <div className="flex justify-center">
                  <Button size="sm" variant="outline" onClick={() => setLimitState({ key: filterKey, n: renderLimit + RENDER_STEP })}>
                    Show more ({(filtered.length - renderLimit).toLocaleString()} left)
                  </Button>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Amazon keeps adding orders to a click for up to {ATTRIBUTION_DAYS.SB} days, so the last two
                weeks still move a little; the daily sync re-pulls them. This page only reads Amazon data and
                never changes your campaigns.
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// ── Pieces ─────────────────────────────────────────────────────────────────

function SourcesTable({
  country,
  adProduct,
  term,
  from,
  to,
  money,
  onError,
}: {
  country: string;
  adProduct: AdProduct;
  term: string;
  from: string;
  to: string;
  money: (v: number) => string;
  onError: (e: string) => void;
}) {
  const [sources, setSources] = useState<SearchTermSource[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getSearchTermSources(country, adProduct, term, from, to).then(({ data, error }) => {
      if (cancelled) return;
      if (error) onError(error);
      else setSources(data);
    });
    return () => {
      cancelled = true;
    };
  }, [country, adProduct, term, from, to, onError]);

  if (!sources) return <Skeleton className="h-16 w-full" />;

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        Where &ldquo;{term}&rdquo; came from ({from} → {to})
      </p>
      <div className="overflow-x-auto rounded-md border border-border bg-background">
        <table className="w-full text-xs">
          <thead className="bg-muted">
            <tr>
              <th className="px-3 py-1.5 text-left font-medium">Campaign</th>
              <th className="px-3 py-1.5 text-left font-medium">Ad group</th>
              <th className="px-3 py-1.5 text-left font-medium">Matched keyword / target</th>
              <th className="px-3 py-1.5 text-right font-medium">Orders</th>
              <th className="px-3 py-1.5 text-right font-medium">Sales</th>
              <th className="px-3 py-1.5 text-right font-medium">Spend</th>
              <th className="px-3 py-1.5 text-right font-medium">ACOS</th>
              <th className="px-3 py-1.5 text-right font-medium">Clicks</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={`${s.campaign_id}|${s.ad_group_id}|${s.targeting}|${s.match_type}`} className="border-t border-border">
                <td className="max-w-72 truncate px-3 py-1.5" title={s.campaign_name ?? s.campaign_id}>
                  {s.campaign_name ?? s.campaign_id}
                </td>
                <td className="max-w-48 truncate px-3 py-1.5" title={s.ad_group_name ?? s.ad_group_id}>
                  {s.ad_group_name ?? s.ad_group_id}
                </td>
                <td className="px-3 py-1.5">
                  {s.targeting || "—"}
                  {s.match_type && <span className="ml-1 text-muted-foreground">({s.match_type.toLowerCase().replaceAll("_", " ")})</span>}
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums">{s.purchases}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{money(s.sales)}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{money(s.cost)}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{pct(s.sales > 0 ? s.cost / s.sales : null)}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{s.clicks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatTile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "good" | "warn" }) {
  return (
    <Card className={cn(tone === "good" && "border-emerald-500/50", tone === "warn" && "border-amber-500/50")}>
      <CardContent className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        <p
          className={cn(
            "text-2xl font-semibold tabular-nums",
            tone === "good" && "text-emerald-600 dark:text-emerald-400",
            tone === "warn" && "text-amber-600 dark:text-amber-400"
          )}
        >
          {value}
        </p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function SortTh({
  label,
  k,
  right,
  sortKey,
  sortDesc,
  toggleSort,
}: {
  label: string;
  k: SortKey;
  right?: boolean;
  sortKey: SortKey;
  sortDesc: boolean;
  toggleSort: (k: SortKey) => void;
}) {
  const active = sortKey === k;
  return (
    <th className={cn("px-3 py-2 font-medium", right ? "text-right" : "text-left")}>
      <button
        onClick={() => toggleSort(k)}
        className={cn("inline-flex items-center gap-1 hover:text-foreground", active ? "text-foreground" : "")}
      >
        {label}
        {active && (sortDesc ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />)}
      </button>
    </th>
  );
}
