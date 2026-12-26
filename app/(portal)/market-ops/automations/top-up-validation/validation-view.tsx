"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useVisiblePolling } from "@/lib/use-visible-polling";
import { getTopupValidations } from "@/lib/actions/topup-validation";
import {
  CHECK_HELP,
  CHECK_KEYS,
  CHECK_LABELS,
  STATUS_LABELS,
  type CheckStatus,
  type ValidationData,
  type ValidationRow,
  type ValidationStatus,
} from "@/lib/topup-validation-constants";

// ── Helpers ────────────────────────────────────────────────────────────────

type StatusFilter = ValidationStatus | "all";

const SGT = "Asia/Singapore";
const RENDER_STEP = 200;

function sgtDate(daysAgo = 0): string {
  const d = new Date(Date.now() - daysAgo * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: SGT }).format(d);
}

function sgtTime(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: SGT,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "never";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return hrs < 48 ? `${hrs}h ago` : `${Math.round(hrs / 24)}d ago`;
}

/** The bot runs every 10 minutes, so no run for 30 means it has stopped. */
function isStale(iso: string | null | undefined): boolean {
  return !iso || Date.now() - new Date(iso).getTime() > 30 * 60_000;
}

const money = (v: number | null) => (v == null ? "—" : `$${v.toFixed(2)}`);
const pct = (v: number | null) => (v == null ? "—" : `${v.toFixed(1)}%`);

const STATUS_STYLE: Record<CheckStatus, string> = {
  pass: "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  warn: "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  fail: "border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400",
  pending: "border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  na: "border-border bg-muted text-muted-foreground",
};

const DOT_STYLE: Record<CheckStatus, string> = {
  pass: "bg-emerald-500",
  warn: "bg-amber-500",
  fail: "bg-red-500",
  pending: "bg-sky-500",
  na: "bg-muted-foreground/30",
};

const METRIC_LABEL = { today: "Today", "14d": "14D" } as const;

function StatusBadge({ status }: { status: CheckStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", STATUS_STYLE[status])}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

const PRESETS = [
  { value: "1", label: "Today", days: 0 },
  { value: "2", label: "2 days", days: 1 },
  { value: "7", label: "7 days", days: 6 },
  { value: "30", label: "30 days", days: 29 },
];

export default function ValidationView() {
  const [preset, setPreset] = useState("2");
  const days = PRESETS.find((p) => p.value === preset)?.days ?? 1;
  const from = sgtDate(days);
  const to = sgtDate(0);

  const [data, setData] = useState<ValidationData | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [country, setCountry] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [limit, setLimit] = useState(RENDER_STEP);

  const key = `${from}|${to}`;
  const loading = loadedKey !== key;

  const load = useCallback(
    async (quiet = false) => {
      if (quiet) setRefreshing(true);
      const res = await getTopupValidations(from, to);
      setError(res.error);
      if (res.data) setData(res.data);
      setLoadedKey(`${from}|${to}`);
      setRefreshing(false);
    },
    [from, to]
  );

  useEffect(() => {
    let cancelled = false;
    getTopupValidations(from, to).then((res) => {
      if (cancelled) return;
      setError(res.error);
      setData(res.data);
      setLoadedKey(`${from}|${to}`);
    });
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  // The bot runs every 10 minutes; a minute is plenty to see new verdicts arrive.
  useVisiblePolling(() => void load(true), 60_000, !loading);

  const rows = useMemo(() => data?.rows ?? [], [data]);
  const countries = useMemo(() => [...new Set(rows.map((r) => r.country_code))].sort(), [rows]);
  const inCountry = useMemo(
    () => (country === "all" ? rows : rows.filter((r) => r.country_code === country)),
    [rows, country]
  );
  const counts = useMemo(() => {
    const c = { all: inCountry.length, pass: 0, warn: 0, fail: 0, pending: 0 };
    for (const r of inCountry) c[r.status] += 1;
    return c;
  }, [inCountry]);
  const shown = useMemo(
    () => (statusFilter === "all" ? inCountry : inCountry.filter((r) => r.status === statusFilter)),
    [inCountry, statusFilter]
  );

  const lastRun = data?.lastRun ?? null;
  const stale = isStale(lastRun?.started_at);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Every live ACOS top-up, checked against Amazon</CardTitle>
            <CardDescription>
              The Validation Bot runs about 5 minutes after each top-up run. It reads Amazon&apos;s own change history and
              its own ACOS reports, and never changes a budget. Failures are also sent to Telegram.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {lastRun && (
              <Badge
                variant="outline"
                className={cn(lastRun.status === "error" || stale ? STATUS_STYLE.fail : STATUS_STYLE.na)}
                title={lastRun.error ?? undefined}
              >
                {lastRun.status === "error" ? "Last run failed · " : "Checked "}
                {relativeTime(lastRun.started_at)}
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing}>
              <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <span className="block text-xs font-medium text-muted-foreground">Top-ups applied (SGT)</span>
            <Tabs value={preset} onValueChange={(v) => setPreset(String(v))}>
              <TabsList>
                {PRESETS.map((p) => (
                  <TabsTrigger key={p.value} value={p.value}>
                    {p.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <label className="space-y-1 text-sm">
            <span className="block text-xs font-medium text-muted-foreground">Marketplace</span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm"
            >
              <option value="all">All</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="space-y-1">
            <span className="block text-xs font-medium text-muted-foreground">Result</span>
            <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
              <TabsList>
                <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
                <TabsTrigger value="fail">Failed ({counts.fail})</TabsTrigger>
                <TabsTrigger value="warn">Warnings ({counts.warn})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
                <TabsTrigger value="pass">Passed ({counts.pass})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-red-500/50">
          <CardContent className="py-4 text-sm text-red-700 dark:text-red-400">{error}</CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              {rows.length === 0 ? "No live top-ups checked in this range yet." : "Nothing matches these filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="w-6 px-2 py-2" />
                    <th className="px-2 py-2 font-medium">Applied (SGT)</th>
                    <th className="px-2 py-2 font-medium">Campaign</th>
                    <th className="px-2 py-2 font-medium">Band</th>
                    <th className="px-2 py-2 text-right font-medium">Bot logged</th>
                    <th className="px-2 py-2 text-right font-medium">Amazon</th>
                    <th className="px-2 py-2 text-right font-medium">ACOS bot / own</th>
                    <th className="px-2 py-2 font-medium">Checks</th>
                    <th className="px-2 py-2 font-medium">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.slice(0, limit).map((r) => (
                    <ValidationTableRow
                      key={r.id}
                      row={r}
                      open={expanded === r.id}
                      onToggle={() => setExpanded(expanded === r.id ? null : r.id)}
                    />
                  ))}
                </tbody>
              </table>
              {shown.length > limit && (
                <div className="border-t p-3 text-center">
                  <Button variant="outline" size="sm" onClick={() => setLimit(limit + RENDER_STEP)}>
                    Show more ({shown.length - limit} left)
                  </Button>
                </div>
              )}
              {data?.truncated && (
                <p className="border-t p-3 text-xs text-muted-foreground">
                  Showing the newest 5,000 top-ups only. Pick a shorter range to see older ones.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ── Row ────────────────────────────────────────────────────────────────────

function ValidationTableRow({ row: r, open, onToggle }: { row: ValidationRow; open: boolean; onToggle: () => void }) {
  return (
    <Fragment>
      <tr
        className={cn("cursor-pointer border-b hover:bg-muted/30", r.status === "fail" && "bg-red-500/5")}
        onClick={onToggle}
      >
        <td className="px-2 py-2 text-muted-foreground">
          {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </td>
        <td className="whitespace-nowrap px-2 py-2">{sgtTime(r.applied_at)}</td>
        <td className="max-w-[22rem] px-2 py-2">
          <div className="truncate" title={r.campaign_name ?? r.campaign_id}>
            {r.campaign_name ?? r.campaign_id}
          </div>
          <div className="text-xs text-muted-foreground">
            {r.country_code} · {r.ad_product === "sp" ? "Sponsored Products" : "Sponsored Brands"}
          </div>
        </td>
        <td className="whitespace-nowrap px-2 py-2">
          {METRIC_LABEL[r.acos_metric]} {r.band_key}
          <div className="text-xs text-muted-foreground">
            {r.slot_time ?? "—"}
            {r.is_manual && " · manual"}
          </div>
        </td>
        <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums">
          {money(r.previous_budget)} → {money(r.new_budget)}
          <div className="text-xs text-muted-foreground">+{money(r.topup_amount)}</div>
        </td>
        <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums">
          {r.amazon_new == null ? "—" : `${money(r.amazon_previous)} → ${money(r.amazon_new)}`}
        </td>
        <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums">
          {pct(r.acos_value)} / {pct(r.validator_acos)}
        </td>
        <td className="px-2 py-2">
          <div className="flex gap-1">
            {CHECK_KEYS.map((k) => {
              const c = r.checks[k];
              const s: CheckStatus = c?.status ?? "na";
              return (
                <span
                  key={k}
                  className={cn("size-2.5 rounded-full", DOT_STYLE[s])}
                  title={`${CHECK_LABELS[k]}: ${STATUS_LABELS[s]}${c?.detail ? ` · ${c.detail}` : ""}`}
                />
              );
            })}
          </div>
        </td>
        <td className="px-2 py-2">
          <StatusBadge status={r.status} />
        </td>
      </tr>
      {open && (
        <tr className="border-b bg-muted/20">
          <td />
          <td colSpan={8} className="px-2 py-3">
            <div className="grid gap-2 md:grid-cols-2">
              {CHECK_KEYS.map((k) => {
                const c = r.checks[k];
                return (
                  <div key={k} className="rounded-md border bg-background p-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium" title={CHECK_HELP[k]}>
                        {CHECK_LABELS[k]}
                      </span>
                      <StatusBadge status={c?.status ?? "na"} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{c?.detail ?? CHECK_HELP[k]}</p>
                  </div>
                );
              })}
              <div className="rounded-md border bg-background p-2 text-xs text-muted-foreground">
                <div>Campaign ID: {r.campaign_id}</div>
                <div>Marketplace day: {r.marketplace_date}</div>
                <div>Amazon changed it: {sgtTime(r.amazon_changed_at)}</div>
                <div>Own ACOS report requested: {sgtTime(r.validator_acos_at)}</div>
                <div>
                  Last checked: {sgtTime(r.validated_at)} ({r.attempts} {r.attempts === 1 ? "run" : "runs"})
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  );
}
