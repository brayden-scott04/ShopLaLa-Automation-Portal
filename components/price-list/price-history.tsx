"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getSkuPriceHistory } from "@/lib/actions/price-list";
import { pct, usd, type PriceHistory, type PriceListRow } from "@/lib/price-list";

const chartConfig = {
  salesPrice: { label: "Sales Price", color: "var(--color-chart-1)" },
  yourPrice: { label: "Your Price", color: "var(--color-chart-2)" },
} satisfies ChartConfig;

const PERIODS = [
  { key: "30", label: "30 days", days: 30 },
  { key: "90", label: "90 days", days: 90 },
  { key: "all", label: "All", days: null },
] as const;
type Period = (typeof PERIODS)[number]["key"];

const COLLAPSED_CHANGES = 6;

/** Snapshot dates are SGT calendar dates; format them as-is, without a timezone shift. */
function formatDay(date: string, withYear = false) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

function daysBefore(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export function PriceHistoryPanel({ row, breakEven }: { row: PriceListRow; breakEven: number | null }) {
  const [history, setHistory] = useState<PriceHistory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>("90");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSkuPriceHistory(row.sku).then((res) => {
      if (cancelled) return;
      if (res.error) setError(res.error);
      else setHistory(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, [row.sku]);

  const view = useMemo(() => {
    if (!history || history.points.length === 0) return null;
    const last = history.points[history.points.length - 1].date;
    const days = PERIODS.find((p) => p.key === period)!.days;
    const since = days === null ? null : daysBefore(last, days);
    const points = since ? history.points.filter((p) => p.date >= since) : history.points;
    const changes = since ? history.changes.filter((c) => c.date >= since) : history.changes;

    const prices = points.flatMap((p) => [p.salesPrice, p.yourPrice]).filter((v): v is number => v !== null);
    const low = prices.length ? Math.min(...prices) : null;
    const high = prices.length ? Math.max(...prices) : null;
    const firstPrice = points[0]?.salesPrice ?? points[0]?.yourPrice ?? null;
    const lastPoint = points[points.length - 1];
    const lastPrice = lastPoint?.salesPrice ?? lastPoint?.yourPrice ?? null;

    // Keep the range lines on screen, but don't let a far-off break-even flatten the price line.
    const refs = [row.low, row.ideal, row.high, breakEven].filter((v): v is number => v !== null);
    const all = [...prices, ...refs];
    const pad = Math.max(0.5, (Math.max(...all) - Math.min(...all)) * 0.08);
    const domain: [number, number] = [Math.max(0, Math.floor(Math.min(...all) - pad)), Math.ceil(Math.max(...all) + pad)];

    return {
      data: points.map((p) => ({ date: p.date, salesPrice: p.salesPrice, yourPrice: p.yourPrice })),
      changes,
      low,
      high,
      net: firstPrice !== null && lastPrice !== null ? lastPrice - firstPrice : null,
      netPct: firstPrice && lastPrice !== null ? (lastPrice - firstPrice) / firstPrice : null,
      from: points[0]?.date ?? null,
      domain,
    };
  }, [history, period, row.low, row.ideal, row.high, breakEven]);

  const changes = view ? (showAll ? view.changes : view.changes.slice(0, COLLAPSED_CHANGES)) : [];

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Price history</h3>
        <div className="inline-flex rounded-md border p-0.5 text-xs">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={cn(
                "rounded px-2 py-0.5 transition-colors",
                period === p.key ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : !history ? (
        <Skeleton className="h-52 w-full" />
      ) : !view || view.data.length < 2 ? (
        <p className="rounded-md bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
          Not enough history yet. Prices are recorded once a day from the FBA fee report.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-2">
            <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
              <div>
                <dt className="inline">Since {formatDay(view.from!, true)}: </dt>
                <dd
                  className={cn(
                    "inline font-medium",
                    view.net === null || Math.abs(view.net) < 0.005
                      ? "text-foreground"
                      : view.net > 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-amber-700 dark:text-amber-400"
                  )}
                >
                  {view.net === null ? "—" : `${view.net > 0 ? "+" : ""}${usd(view.net)} (${pct(view.netPct, 1)})`}
                </dd>
              </div>
              <div>
                <dt className="inline">Lowest: </dt>
                <dd className="inline font-medium text-foreground">{usd(view.low)}</dd>
              </div>
              <div>
                <dt className="inline">Highest: </dt>
                <dd className="inline font-medium text-foreground">{usd(view.high)}</dd>
              </div>
            </dl>

            <ChartContainer config={chartConfig} className="h-52 w-full">
              <LineChart data={view.data} margin={{ top: 8, right: 56, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                  tickFormatter={(d: string) => formatDay(d)}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  domain={view.domain}
                  tickFormatter={(v: number) => `$${v}`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload) => {
                        const d = payload?.[0]?.payload?.date as string | undefined;
                        return d ? formatDay(d, true) : "";
                      }}
                      formatter={(value, name) => (
                        <div className="flex w-full justify-between gap-4">
                          <span className="text-muted-foreground">
                            {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                          </span>
                          <span className="font-mono font-medium tabular-nums">{usd(Number(value))}</span>
                        </div>
                      )}
                    />
                  }
                />
                {row.low !== null && rangeLine(row.low, "Low")}
                {row.high !== null && rangeLine(row.high, "High")}
                {row.ideal !== null && rangeLine(row.ideal, "Ideal", "#059669")}
                {breakEven !== null && rangeLine(breakEven, "Break-even", "#dc2626")}
                <Line
                  dataKey="yourPrice"
                  type="stepAfter"
                  stroke="var(--color-yourPrice)"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  dot={false}
                  connectNulls
                />
                <Line
                  dataKey="salesPrice"
                  type="stepAfter"
                  stroke="var(--color-salesPrice)"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
                <ChartLegend content={<ChartLegendContent />} />
              </LineChart>
            </ChartContainer>
          </div>

          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Changes ({view.changes.length})
            </p>
            {view.changes.length === 0 ? (
              <p className="text-xs text-muted-foreground">No price changes in this period.</p>
            ) : (
              <>
                <ul className="divide-y text-xs">
                  {changes.map((c) => {
                    const up = c.to > c.from;
                    return (
                      <li key={`${c.date}-${c.field}`} className="flex items-center justify-between gap-2 py-1.5">
                        <span className="w-16 shrink-0 text-muted-foreground">{formatDay(c.date)}</span>
                        <span className="flex-1 truncate text-muted-foreground">
                          {c.field === "both" ? "Both prices" : c.field === "salesPrice" ? "Sales Price" : "Your Price"}
                        </span>
                        <span className="tabular-nums">
                          {usd(c.from)} → <span className="font-medium">{usd(c.to)}</span>
                        </span>
                        <span
                          className={cn(
                            "inline-flex w-16 shrink-0 items-center justify-end gap-0.5 tabular-nums",
                            up ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                          )}
                        >
                          {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                          {pct(Math.abs(c.to - c.from) / c.from, 1)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {view.changes.length > COLLAPSED_CHANGES && (
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="text-xs text-primary hover:underline"
                  >
                    {showAll ? "Show fewer" : `Show all ${view.changes.length}`}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/** A plain function, not a component: Recharts only reliably picks up its own element types as children. */
function rangeLine(y: number, label: string, color?: string) {
  return (
    <ReferenceLine
      key={label}
      y={y}
      stroke={color ?? "var(--muted-foreground)"}
      strokeOpacity={color ? 0.7 : 0.45}
      strokeDasharray="2 4"
      ifOverflow="extendDomain"
      label={{ value: label, position: "right", fontSize: 10, fill: color ?? "var(--muted-foreground)" }}
    />
  );
}
