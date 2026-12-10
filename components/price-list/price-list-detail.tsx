"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ExternalLink, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCanEdit } from "@/components/item-access";
import { cn } from "@/lib/utils";
import { listSkuPricePlans, savePriceRange } from "@/lib/actions/price-list";
import { createPricePlan, type PricePlan, type PriceType } from "@/lib/actions/price-change-plans";
import {
  breakEven,
  FLEXIBILITY_OPTIONS,
  fixedCost,
  pct,
  profitAt,
  rangeOutOfOrder,
  usd,
  VARIABLE_RATE,
  VARIABLE_RATES,
  type PriceListRow,
  type PriceStatus,
} from "@/lib/price-list";
import { PriceScale } from "./price-scale";
import { PriceHistoryPanel } from "./price-history";
import { FlexibilityHint } from "./price-list-import";

const inputClass =
  "w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-ring";
const labelClass = "text-[11px] font-medium tracking-wide text-muted-foreground uppercase";

function parseMoney(raw: string): number | null | "invalid" {
  const s = raw.replace(/[$,\s]/g, "");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : "invalid";
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

export function PriceListDetail({
  row,
  status,
  canCreatePlans,
  canOpenPlans,
  onRangeSaved,
  onPlansChanged,
}: {
  row: PriceListRow;
  status: PriceStatus;
  canCreatePlans: boolean;
  canOpenPlans: boolean;
  onRangeSaved: (patch: Partial<PriceListRow>) => void;
  onPlansChanged: () => void;
}) {
  const cost = fixedCost(row);
  const be = breakEven(cost.total);
  const [tryPrice, setTryPrice] = useState(row.currentPrice?.toFixed(2) ?? row.ideal?.toFixed(2) ?? "");
  const tryValue = parseMoney(tryPrice);

  const tiles: { label: string; price: number | null; highlight?: boolean }[] = [
    { label: "Low", price: row.low },
    { label: "Ideal", price: row.ideal, highlight: true },
    { label: "High", price: row.high },
    { label: "Now", price: row.currentPrice },
  ];
  const profits = tiles.map((t) => profitAt(t.price, cost.total));
  const whatIf = typeof tryValue === "number" ? profitAt(tryValue, cost.total) : null;
  const maxProfit = Math.max(1, ...[...profits, whatIf].map((p) => Math.abs(p?.profit ?? 0)));

  return (
    <div className="grid gap-6 rounded-lg border bg-background p-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      {/* ── Left: where the price sits and what it earns ── */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {row.productName && <p className="w-full truncate font-medium">{row.productName}</p>}
          {row.asin && (
            <a
              href={`https://www.amazon.com/dp/${row.asin}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
            >
              {row.asin} <ExternalLink className="size-3" />
            </a>
          )}
          <Link
            href={`/market-ops/products?${row.factoryName ? `factory=${encodeURIComponent(row.factoryName)}&` : ""}sku=${encodeURIComponent(row.sku)}`}
            className="text-xs text-primary hover:underline"
          >
            {row.factoryName ? `Factory: ${row.factoryName}` : "No factory"} · factory cost
          </Link>
          {row.flexibility && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{row.flexibility} pricing</span>
          )}
        </div>

        <div className="px-6">
          <PriceScale
            low={row.low}
            ideal={row.ideal}
            high={row.high}
            current={row.currentPrice}
            status={status}
            breakEven={be}
            size="lg"
          />
        </div>

        {cost.total === null ? (
          <p className="rounded-md bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
            Profit can&apos;t be worked out yet: this SKU has no landing cost on the Products page and no FBA fee
            snapshot.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {tiles.map((t, i) => (
                <ProfitTile key={t.label} label={t.label} p={profits[i]} max={maxProfit} highlight={t.highlight} />
              ))}
              <div className="rounded-md border border-dashed p-2.5">
                <label className={labelClass} htmlFor={`try-${row.sku}`}>
                  Try a price
                </label>
                <input
                  id={`try-${row.sku}`}
                  value={tryPrice}
                  onChange={(e) => setTryPrice(e.target.value)}
                  inputMode="decimal"
                  className={cn(inputClass, "mt-1 h-7 px-2 py-0.5")}
                />
                <ProfitFigures p={whatIf} max={maxProfit} />
              </div>
            </div>

            <dl className="grid gap-x-6 gap-y-1 text-xs text-muted-foreground sm:grid-cols-2">
              <div>
                <dt className="inline">Break-even: </dt>
                <dd className="inline font-medium text-red-600 dark:text-red-400">{usd(be)}</dd>
              </div>
              {row.ideal !== null && row.pcsPerSet !== null && (
                <div>
                  <dt className="inline">Ideal per piece: </dt>
                  <dd className="inline font-medium text-foreground">
                    {usd(row.ideal / row.pcsPerSet)} ({row.pcsPerSet} pc{row.pcsPerSet === 1 ? "" : "s"})
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="inline">Fixed cost {usd(cost.total)}: </dt>
                <dd className="inline">
                  {cost.source === "live" ? (
                    <>
                      landing {usd(row.landingUsd)}
                      {row.landingRmb !== null && <> (¥{row.landingRmb.toFixed(2)})</>} + FBA {usd(row.fbaFee)}
                      {row.storageUsd !== null && <> + storage {usd(row.storageUsd)}</>}
                    </>
                  ) : (
                    <>from the pricing sheet (no landing cost or FBA fee in the portal yet)</>
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="inline">Plus {pct(VARIABLE_RATE, 1)} of the price: </dt>
                <dd className="inline">{VARIABLE_RATES.map((r) => `${r.label.toLowerCase()} ${pct(r.rate, 1)}`).join(" · ")}</dd>
              </div>
            </dl>
          </>
        )}
      </div>

      {/* ── Right: edit the range, manage price plans ── */}
      <div className="min-w-0 space-y-5 lg:border-l lg:pl-6">
        <RangeEditor row={row} onSaved={onRangeSaved} />
        <PlansMini
          row={row}
          canCreate={canCreatePlans}
          canOpen={canOpenPlans}
          onChanged={onPlansChanged}
        />
      </div>

      {/* ── Full width: how the price has moved ── */}
      <div className="min-w-0 border-t pt-4 lg:col-span-2">
        <PriceHistoryPanel row={row} breakEven={be} />
      </div>
    </div>
  );
}

function ProfitTile({
  label,
  p,
  max,
  highlight,
}: {
  label: string;
  p: ReturnType<typeof profitAt>;
  max: number;
  highlight?: boolean;
}) {
  return (
    <div className={cn("rounded-md border p-2.5", highlight && "border-emerald-600/40 bg-emerald-500/5")}>
      <div className={labelClass}>{label}</div>
      <div className="mt-0.5 text-base font-semibold tabular-nums">{usd(p?.price)}</div>
      <ProfitFigures p={p} max={max} />
    </div>
  );
}

function ProfitFigures({ p, max }: { p: ReturnType<typeof profitAt>; max: number }) {
  if (!p) return <div className="mt-1 text-xs text-muted-foreground">—</div>;
  const loss = p.profit < 0;
  return (
    <div className="mt-1 space-y-1">
      <div className="flex items-baseline justify-between gap-1 text-xs tabular-nums">
        <span className={cn("font-medium", loss ? "text-red-600 dark:text-red-400" : "text-foreground")}>{usd(p.profit)}</span>
        <span className="text-muted-foreground">{pct(p.margin)}</span>
      </div>
      <div className="h-1 rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", loss ? "bg-red-500" : "bg-emerald-500")}
          style={{ width: `${Math.min(100, (Math.abs(p.profit) / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}

function RangeEditor({ row, onSaved }: { row: PriceListRow; onSaved: (patch: Partial<PriceListRow>) => void }) {
  const canEdit = useCanEdit();
  const [low, setLow] = useState(row.low?.toFixed(2) ?? "");
  const [ideal, setIdeal] = useState(row.ideal?.toFixed(2) ?? "");
  const [high, setHigh] = useState(row.high?.toFixed(2) ?? "");
  const [flex, setFlex] = useState(row.flexibility ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  const dirty =
    low !== (row.low?.toFixed(2) ?? "") ||
    ideal !== (row.ideal?.toFixed(2) ?? "") ||
    high !== (row.high?.toFixed(2) ?? "") ||
    flex !== (row.flexibility ?? "");

  function save() {
    const values = { low: parseMoney(low), ideal: parseMoney(ideal), high: parseMoney(high) };
    if (Object.values(values).includes("invalid")) {
      setError("Enter prices as numbers, e.g. 24.99");
      return;
    }
    const v = values as { low: number | null; ideal: number | null; high: number | null };
    if (rangeOutOfOrder(v)) {
      setError("Prices must go Low ≤ Ideal ≤ High");
      return;
    }
    setError(null);
    start(async () => {
      const res = await savePriceRange(row.sku, { ...v, flexibility: flex || null });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      onSaved({
        ...v,
        flexibility: flex || null,
        rangeUpdatedAt: res.data!.rangeUpdatedAt,
        rangeUpdatedBy: res.data!.rangeUpdatedBy || null,
      });
    });
  }

  const fields = [
    { label: "Low", value: low, set: setLow },
    { label: "Ideal", value: ideal, set: setIdeal },
    { label: "High", value: high, set: setHigh },
  ];

  return (
    <section className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">Price range</h3>
        <p className="text-xs text-muted-foreground">
          {row.rangeUpdatedAt
            ? `Updated ${formatWhen(row.rangeUpdatedAt)} · ${row.rangeUpdatedBy ?? "from pricing sheet"}`
            : "Not set yet"}
        </p>
      </div>

      {rangeOutOfOrder(row) && (
        <p className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
          <AlertTriangle className="size-3.5" /> These prices are out of order (came in that way from the sheet).
        </p>
      )}

      {canEdit ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="space-y-2"
        >
          <div className="grid grid-cols-3 gap-2">
            {fields.map((f) => (
              <label key={f.label} className="space-y-1">
                <span className={labelClass}>{f.label}</span>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                  <input
                    value={f.value}
                    onChange={(e) => f.set(e.target.value)}
                    inputMode="decimal"
                    className={cn(inputClass, "pl-5", f.label === "Ideal" && "font-semibold")}
                  />
                </div>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select value={flex} onChange={(e) => setFlex(e.target.value)} className={cn(inputClass, "w-auto")} aria-label="Pricing flexibility">
              <option value="">Flexibility: not set</option>
              {FLEXIBILITY_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <Button type="submit" size="sm" disabled={!dirty || pending} className="ml-auto">
              {pending ? "Saving…" : saved ? "Saved" : "Save"}
            </Button>
          </div>
          {flex !== (row.flexibility ?? "") && <FlexibilityHint value={flex} />}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </form>
      ) : (
        <div className="grid grid-cols-3 gap-2 text-sm tabular-nums">
          {[
            ["Low", row.low],
            ["Ideal", row.ideal],
            ["High", row.high],
          ].map(([label, v]) => (
            <div key={label as string}>
              <div className={labelClass}>{label as string}</div>
              <div className={cn(label === "Ideal" && "font-semibold")}>{usd(v as number | null)}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function PlansMini({
  row,
  canCreate,
  canOpen,
  onChanged,
}: {
  row: PriceListRow;
  canCreate: boolean;
  canOpen: boolean;
  onChanged: () => void;
}) {
  const [plans, setPlans] = useState<PricePlan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState(row.ideal?.toFixed(2) ?? "");
  const [step, setStep] = useState("1.00");
  const [priceType, setPriceType] = useState<PriceType>("your_price");
  const [formOpen, setFormOpen] = useState(false);
  const [pending, start] = useTransition();

  function load() {
    listSkuPricePlans(row.sku).then((res) => {
      if (res.error) setError(res.error);
      else setPlans(res.data ?? []);
    });
  }

  useEffect(load, [row.sku]);

  const active = (plans ?? []).filter((p) => p.status === "active");
  const history = (plans ?? []).filter((p) => p.status !== "active").slice(0, 3);
  const replaces = active.find((p) => p.price_type === priceType);

  function create() {
    const t = parseMoney(target);
    const s = parseMoney(step);
    if (typeof t !== "number" || typeof s !== "number") {
      setError("Enter a target price and a step, e.g. 24.99 and 1.00");
      return;
    }
    setError(null);
    start(async () => {
      const res = await createPricePlan({ sku: row.sku, marketplace: "US", priceType, targetPrice: t, increment: s });
      if (res.error) {
        setError(res.error);
        return;
      }
      setFormOpen(false);
      load();
      onChanged();
    });
  }

  return (
    <section className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">Price change plans</h3>
        {canOpen && (
          <Link
            href="/market-ops/automations/price-change-plans"
            className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline"
          >
            Open all <ArrowRight className="size-3" />
          </Link>
        )}
      </div>

      {plans === null ? (
        <p className="text-xs text-muted-foreground">{error ?? "Loading…"}</p>
      ) : (
        <>
          {active.length === 0 && <p className="text-xs text-muted-foreground">No active plan for this SKU.</p>}
          {active.map((p) => (
            <ActivePlan key={p.id} plan={p} />
          ))}

          {history.length > 0 && (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {history.map((p) => (
                <li key={p.id} className="flex justify-between gap-2">
                  <span>
                    {usd(p.start_price)} → {usd(p.target_price)} · {p.price_type === "sale_price" ? "Sale" : "Your"} price
                  </span>
                  <span className="shrink-0">
                    {p.status} {formatWhen(p.updated_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {canCreate &&
        (formOpen ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
            className="space-y-2 rounded-md border p-3"
          >
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className={labelClass}>Target</span>
                <input value={target} onChange={(e) => setTarget(e.target.value)} inputMode="decimal" className={inputClass} />
              </label>
              <label className="space-y-1">
                <span className={labelClass}>Step / day</span>
                <input value={step} onChange={(e) => setStep(e.target.value)} inputMode="decimal" className={inputClass} />
              </label>
              <label className="space-y-1">
                <span className={labelClass}>Price</span>
                <select value={priceType} onChange={(e) => setPriceType(e.target.value as PriceType)} className={inputClass}>
                  <option value="your_price">Your Price</option>
                  <option value="sale_price">Sale Price</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["Low", row.low],
                  ["Ideal", row.ideal],
                  ["High", row.high],
                ] as const
              ).map(
                ([label, v]) =>
                  v !== null && (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setTarget(v.toFixed(2))}
                      className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted"
                    >
                      {label} {usd(v)}
                    </button>
                  )
              )}
            </div>
            {replaces && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                This replaces the active {priceType === "sale_price" ? "Sale Price" : "Your Price"} plan.
              </p>
            )}
            <p className="text-xs text-muted-foreground">Moves the US price by one step a day until it reaches the target.</p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={pending}>
                {pending ? "Starting…" : "Start plan"}
              </Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setFormOpen(true)}>
            + Plan a price change
          </Button>
        ))}

      {error && plans !== null && <p className="text-xs text-destructive">{error}</p>}
    </section>
  );
}

function ActivePlan({ plan: p }: { plan: PricePlan }) {
  const span = p.target_price - p.start_price;
  const progress = span === 0 ? 100 : Math.min(100, Math.max(0, ((p.current_price - p.start_price) / span) * 100));
  const days = Math.ceil(Math.abs(p.target_price - p.current_price) / p.increment);
  return (
    <div className="rounded-md border p-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium">
          {p.direction === "increase" ? (
            <TrendingUp className="size-4 text-emerald-600" />
          ) : (
            <TrendingDown className="size-4 text-amber-600" />
          )}
          {usd(p.current_price)} → {usd(p.target_price)}
        </span>
        <span className="text-xs text-muted-foreground">{p.price_type === "sale_price" ? "Sale Price" : "Your Price"}</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {usd(p.increment)} a day · {days} day{days === 1 ? "" : "s"} left · started by {p.created_by}
      </p>
    </div>
  );
}
