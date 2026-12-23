"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { Download, Settings, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ppcTopUp } from "@/lib/nav";
import {
  getDailyCapConfig,
  updateCountrySettings,
  updateScheduleSlots,
  type CountryConfig,
  type ScheduleRow,
} from "@/lib/actions/ppc-daily-cap";
import {
  listManualTopUps,
  createManualTopUp,
  cancelManualTopUp,
  type ManualTopUp,
} from "@/lib/actions/ppc-manual-topups";
import {
  listAcosManualTopUps,
  createAcosManualTopUp,
  cancelAcosManualTopUp,
  type AcosManualTopUp,
} from "@/lib/actions/ppc-acos-manual-topups";
import { TemplateHint } from "@/components/download-template-button";
import { analyzeScheduleImport, type DetectedSheet } from "@/lib/actions/ppc-ai-import";
import { SubmitForApprovalDialog } from "@/components/library/submit-for-approval";
import { useCanEdit } from "@/components/item-access";
import {
  getAcosTopupConfig,
  updateAcosBandSettings,
  updateAcosTopupSchedule,
  type AcosBandSettings,
  type AcosScheduleRow,
} from "@/lib/actions/ppc-acos-topup";
import {
  ACOS_BANDS,
  ACOS_BAND_KEYS,
  ACOS_METRICS,
  HALF_HOUR_SLOTS,
  currentHalfHourSlotSgt,
  formatBandLabel,
  subSlotsFor,
  type AcosBandKey,
  type AcosMetric,
} from "@/lib/ppc-acos-topup-constants";
import {
  CANONICAL_SLOTS,
  computeRunningTotals,
  computeProjectedRows,
  currentSlotSgt,
  nextSlotSgt,
  resolveCycleDates,
  shiftDateSgt,
  todaySgt,
} from "@/lib/ppc-daily-cap-constants";
import { dayShiftLabel, sgtSlotToLocal } from "@/lib/ppc-marketplace-time";

const chartConfig = {
  runningTotal: { label: "Cumulative cap ($)", color: "var(--color-chart-1)" },
} satisfies ChartConfig;

function nextUpcomingSlot(): string {
  const candidate = nextSlotSgt();
  return CANONICAL_SLOTS.find((s) => s >= candidate) ?? CANONICAL_SLOTS[0];
}

/** How many days ahead a manual top-up can be scheduled. */
const MANUAL_MAX_DAY_OFFSET = 5;

/** Whole days from SGT date `from` to `to` (both "YYYY-MM-DD"). */
function daysBetween(from: string, to: string): number {
  const toUtc = (d: string) => {
    const [y, m, day] = d.split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000);
}

/** The ten-minute slot a typed "HH:MM" falls in, or null if it isn't a time. */
function slotForTime(value: string): string | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(Math.floor(m / 10) * 10).padStart(2, "0")}`;
}

/**
 * Day + slot picker for a manual top-up. Step a slot at a time with the arrows,
 * or type the date and the SGT time directly; a typed time snaps down to its
 * 10-minute slot, and a slot that has already passed falls back to the next
 * open one.
 */
function ManualSlotPicker({
  countryCode,
  dayOffset,
  slot,
  availableRows,
  onChange,
}: {
  countryCode: string;
  dayOffset: number;
  /** The slot that will be used, always one of `availableRows`. */
  slot: string;
  availableRows: { slot: string; date: string }[];
  onChange: (dayOffset: number, slot: string) => void;
}) {
  const index = Math.max(
    availableRows.findIndex((r) => r.slot === slot),
    0
  );
  const today = todaySgt();
  const date = shiftDateSgt(today, dayOffset);

  function handleDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const offset = daysBetween(today, value);
    if (offset < 0 || offset > MANUAL_MAX_DAY_OFFSET) return;
    onChange(offset, slot);
  }

  function handleTime(value: string) {
    const typed = slotForTime(value);
    if (!typed) return;
    const open = availableRows.find((r) => r.slot >= typed) ?? availableRows[availableRows.length - 1];
    if (open) onChange(dayOffset, open.slot);
  }

  const inputClass =
    "rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">Slot</label>
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => {
            if (index > 0) onChange(dayOffset, availableRows[index - 1].slot);
            else if (dayOffset > 0) onChange(dayOffset - 1, CANONICAL_SLOTS[CANONICAL_SLOTS.length - 1]);
          }}
          disabled={index <= 0 && dayOffset <= 0}
          className="rounded-md px-2 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
          title="Previous slot"
        >
          ←
        </button>
        <input
          type="date"
          aria-label="Date (SGT)"
          value={date}
          min={today}
          max={shiftDateSgt(today, MANUAL_MAX_DAY_OFFSET)}
          onChange={(e) => handleDate(e.target.value)}
          className={inputClass}
        />
        <input
          type="time"
          aria-label="Time (SGT)"
          step={600}
          value={slot}
          onChange={(e) => handleTime(e.target.value)}
          className={`${inputClass} w-28`}
        />
        <span className="text-sm text-muted-foreground">SGT</span>
        <button
          type="button"
          onClick={() => {
            if (index < availableRows.length - 1) onChange(dayOffset, availableRows[index + 1].slot);
            else onChange(Math.min(dayOffset + 1, MANUAL_MAX_DAY_OFFSET), CANONICAL_SLOTS[0]);
          }}
          disabled={index >= availableRows.length - 1 && dayOffset >= MANUAL_MAX_DAY_OFFSET}
          className="rounded-md px-2 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
          title="Next slot"
        >
          →
        </button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        <LocalSlot countryCode={countryCode} slot={slot} date={date} />
      </p>
    </div>
  );
}

function relativeDayLabel(offset: number): string {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  if (offset === -1) return "Yesterday";
  return offset > 0 ? `${offset} days ahead` : `${Math.abs(offset)} days ago`;
}

function toNumericAmount(raw: string): number {
  const n = Number(raw.trim() === "" ? "0" : raw);
  return Number.isFinite(n) ? n : 0;
}

function statusBadgeClass(status: ManualTopUp["status"] | AcosManualTopUp["status"]): string {
  if (status === "pending") return "bg-primary/10 text-primary";
  if (status === "applied") return "bg-green-500/10 text-green-700 dark:text-green-400";
  // "expired" means the slot passed and the top-up never paid — visually
  // distinct from a deliberate cancel so it reads as "missed", not "undone".
  if (status === "expired") return "bg-destructive/10 text-destructive";
  return "bg-muted text-muted-foreground";
}

function isManualTopUpFuture(t: Pick<ManualTopUp, "target_date" | "slot_time">): boolean {
  return t.target_date > todaySgt() || (t.target_date === todaySgt() && t.slot_time > currentSlotSgt());
}

/** Short zone name for a marketplace today ("PST", "CET"), or null if unknown. */
function localZoneAbbr(countryCode: string): string | null {
  return sgtSlotToLocal(countryCode, "12:00", todaySgt())?.abbr ?? null;
}

/**
 * The marketplace-local time of an SGT slot, e.g. "23:40 PST −1d". Every slot
 * on this page is SGT; this sits beside it so staff see the marketplace's own
 * clock too. `withZone` adds the zone name (off inside grids, whose column
 * header already carries it).
 */
function LocalSlot({
  countryCode,
  slot,
  date,
  withZone = true,
}: {
  countryCode: string;
  slot: string;
  date?: string;
  withZone?: boolean;
}) {
  const local = sgtSlotToLocal(countryCode, slot, date ?? todaySgt());
  if (!local) return null;
  const shift = dayShiftLabel(local.dayShift);
  return (
    <span className="whitespace-nowrap">
      {local.time}
      {withZone && ` ${local.abbr}`}
      {shift && <span className="ml-1 text-[10px] opacity-70">{shift}</span>}
    </span>
  );
}

/** Live "now" in SGT and the marketplace's zone, refreshed every 30s. */
function MarketplaceClock({ countryCode }: { countryCode: string }) {
  const [now, setNow] = useState<{ slot: string; date: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const sgt = new Date(Date.now() + 8 * 60 * 60 * 1000);
      setNow({ slot: sgt.toISOString().slice(11, 16), date: sgt.toISOString().slice(0, 10) });
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const local = sgtSlotToLocal(countryCode, now.slot, now.date);
  return (
    <span className="text-xs text-muted-foreground">
      Now: <span className="font-mono text-foreground">{now.slot}</span> SGT
      {local && (
        <>
          {" · "}
          <span className="font-mono text-foreground">{local.time}</span> {local.abbr}
          {local.dayShift !== 0 && <span className="ml-1 opacity-70">({dayShiftLabel(local.dayShift)})</span>}
        </>
      )}
    </span>
  );
}

export default function PpcTopUpPage() {
  const canEdit = useCanEdit();
  const [countries, setCountries] = useState<CountryConfig[]>([]);
  const [schedule, setSchedule] = useState<ScheduleRow[]>([]);
  const [dirty, setDirty] = useState<Record<string, Record<string, string>>>({});
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [manualTopUps, setManualTopUps] = useState<ManualTopUp[]>([]);
  const [manualLoading, setManualLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [, startManualTransition] = useTransition();
  const [showAiImport, setShowAiImport] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  function reload() {
    startTransition(async () => {
      const { data, error } = await getDailyCapConfig();
      if (error) setError(error);
      else if (data) {
        setCountries(data.countries);
        setSchedule(data.schedule);
        setError(null);
        setSelectedCountry((prev) => prev ?? data.countries[0]?.country_code ?? null);
      }
      setIsLoading(false);
    });
  }

  function reloadManualTopUps(countryCode: string) {
    startManualTransition(async () => {
      setManualLoading(true);
      const { data, error } = await listManualTopUps(countryCode);
      if (error) setError(error);
      else setManualTopUps(data ?? []);
      setManualLoading(false);
    });
  }

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    if (!selectedCountry) return;
    reloadManualTopUps(selectedCountry);
  }, [selectedCountry]);

  const amountsByCountry = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    for (const row of schedule) {
      map[row.country_code] ??= {};
      map[row.country_code][row.slot_time] = row.amount;
    }
    return map;
  }, [schedule]);

  const allAmounts = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    for (const c of countries) {
      const dirtyNumeric = Object.fromEntries(
        Object.entries(dirty[c.country_code] ?? {}).map(([slot, v]) => [slot, toNumericAmount(v)])
      );
      map[c.country_code] = { ...amountsByCountry[c.country_code], ...dirtyNumeric };
    }
    return map;
  }, [countries, amountsByCountry, dirty]);

  function setSlotAmount(countryCode: string, slotTime: string, rawValue: string) {
    setDirty((prev) => ({
      ...prev,
      [countryCode]: { ...prev[countryCode], [slotTime]: rawValue },
    }));
  }

  function clearCountryDirty(countryCode: string) {
    setDirty((prev) => {
      const next = { ...prev };
      delete next[countryCode];
      return next;
    });
  }

  function clearSlot(countryCode: string, slotTime: string) {
    setDirty((prev) => {
      const countryDirty = { ...prev[countryCode] };
      delete countryDirty[slotTime];
      const next = { ...prev, [countryCode]: countryDirty };
      if (Object.keys(countryDirty).length === 0) delete next[countryCode];
      return next;
    });
  }

  function commitSlot(countryCode: string, slotTime: string) {
    const raw = dirty[countryCode]?.[slotTime];
    if (raw === undefined) return;

    const trimmed = raw.trim();
    if (trimmed === "") {
      clearSlot(countryCode, slotTime);
      return;
    }

    const parsed = toNumericAmount(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      clearSlot(countryCode, slotTime);
      return;
    }

    const previous = amountsByCountry[countryCode]?.[slotTime] ?? 0;
    if (parsed === previous) {
      clearSlot(countryCode, slotTime);
      return;
    }

    startTransition(async () => {
      const { error } = await updateScheduleSlots(countryCode, [{ slotTime, amount: parsed }]);
      if (error) {
        setError(error);
      } else {
        setError(null);
        reload();
      }
      clearSlot(countryCode, slotTime);
    });
  }

  function toggleEnabled(country: CountryConfig) {
    startTransition(async () => {
      const { error } = await updateCountrySettings(country.country_code, {
        enabled: !country.enabled,
      });
      if (error) setError(error);
      else reload();
    });
  }

  function changeResetTime(country: CountryConfig, resetTime: string) {
    startTransition(async () => {
      const { error } = await updateCountrySettings(country.country_code, { resetTime });
      if (error) setError(error);
      else reload();
    });
  }

  async function downloadScheduleExcel(countryCode: string) {
    setIsDownloading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/ppc-top-up/daily-cap-export?country=${encodeURIComponent(countryCode)}`
      );
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Download failed");
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = match?.[1] ?? `Daily_Budget_Cap_${countryCode}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setIsDownloading(false);
    }
  }

  const country = countries.find((c) => c.country_code === selectedCountry);

  return (
    <>
      <PageHeader
        icon={ppcTopUp.icon}
        title={ppcTopUp.name}
        description={ppcTopUp.description}
      />

      <div className="space-y-6 px-6 pb-6 md:px-8 md:pb-8">
        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!isLoading && countries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="marketplace-select" className="text-sm font-medium text-muted-foreground">
              Marketplace
            </label>
            <select
              id="marketplace-select"
              value={selectedCountry ?? ""}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-48 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {countries.map((c) => (
                <option key={c.country_code} value={c.country_code}>
                  {c.country_code}
                </option>
              ))}
            </select>
            {country && (
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Switch
                  checked={country.enabled}
                  onCheckedChange={() => toggleEnabled(country)}
                  disabled={isPending || !canEdit}
                />
                {country.enabled ? "Enabled" : "Disabled"}
              </label>
            )}
            {country && <MarketplaceClock countryCode={country.country_code} />}
          </div>
        )}

        <div>
          {isLoading ? (
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-16" />
                <Skeleton className="mt-1 h-3.5 w-48" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.from({ length: 144 }).map((_, j) => (
                    <Skeleton key={j} className="h-6 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            (() => {
              if (!country) return null;

              const dirtyNumeric = Object.fromEntries(
                Object.entries(dirty[country.country_code] ?? {}).map(([slot, v]) => [slot, toNumericAmount(v)])
              );
              const amounts = {
                ...amountsByCountry[country.country_code],
                ...dirtyNumeric,
              };
              const rows = [...computeRunningTotals(amounts, country.reset_time)].sort((a, b) =>
                a.slot.localeCompare(b.slot)
              );
              const maxCap = Object.values(amounts).reduce((sum, v) => sum + (v || 0), 0);

              return (
                <div key={country.country_code} className="space-y-6">
                <LiveProjectionCard
                  country={country}
                  amounts={amounts}
                  topups={manualTopUps}
                  isLoading={manualLoading}
                  onChanged={() => reloadManualTopUps(country.country_code)}
                />

                <Card>
                    <CardHeader className="grid-cols-1! sm:grid-cols-[1fr_auto]!">
                      <CardTitle>{country.country_code}</CardTitle>
                      <CardDescription>
                        Amazon Sponsored Products daily budget cap
                      </CardDescription>
                      <CardAction className="col-start-1! row-start-3! row-span-1! justify-self-stretch! flex flex-wrap items-center gap-2 sm:col-start-2! sm:row-start-1! sm:row-span-2! sm:justify-self-end!">
                        <button
                          onClick={() => setShowAiImport(true)}
                          disabled={isPending}
                          hidden={!canEdit}
                          className="flex items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background"
                        >
                          <Sparkles className="size-3.5" />
                          Upload Excel
                        </button>
                        <button
                          onClick={() => downloadScheduleExcel(country.country_code)}
                          disabled={isPending || isDownloading}
                          className="flex items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background"
                        >
                          <Download className="size-3.5" />
                          {isDownloading ? "Downloading…" : "Download Excel"}
                        </button>
                        <select
                          value={country.reset_time}
                          disabled={isPending || !canEdit}
                          onChange={(e) => changeResetTime(country, e.target.value)}
                          className="rounded-md border border-input bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                          title="Amazon reset time"
                        >
                          {CANONICAL_SLOTS.map((slot) => {
                            const local = sgtSlotToLocal(country.country_code, slot, todaySgt());
                            return (
                              <option key={slot} value={slot}>
                                Reset {slot} SGT
                                {local ? ` (${local.time} ${local.abbr})` : ""}
                              </option>
                            );
                          })}
                        </select>
                      </CardAction>
                    </CardHeader>

                    <CardContent>
                      <div className="max-h-140 overflow-x-auto overflow-y-auto rounded-md border border-border">
                        <table className="w-full text-sm">
                          <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                            <tr className="border-b border-border">
                              <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                                Slot (SGT)
                              </th>
                              {localZoneAbbr(country.country_code) && (
                                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                                  {country.country_code} ({localZoneAbbr(country.country_code)})
                                </th>
                              )}
                              <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                                Amount ($)
                              </th>
                              <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                                Running total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map(({ slot, runningTotal }, idx) => {
                              const rawDirty = dirty[country.country_code]?.[slot];
                              const isDirty = rawDirty !== undefined;
                              const displayValue = rawDirty ?? String(amounts[slot] ?? 0);
                              return (
                                <tr key={slot} className="border-b border-border last:border-0">
                                  <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">
                                    {slot}
                                  </td>
                                  {localZoneAbbr(country.country_code) && (
                                    <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">
                                      <LocalSlot countryCode={country.country_code} slot={slot} withZone={false} />
                                    </td>
                                  )}
                                  <td className="px-3 py-1.5">
                                    <input
                                      type="number"
                                      min={0}
                                      step="0.01"
                                      ref={(el) => {
                                        inputRefs.current[slot] = el;
                                      }}
                                      value={displayValue}
                                      readOnly={!canEdit}
                                      onChange={(e) =>
                                        setSlotAmount(
                                          country.country_code,
                                          slot,
                                          e.target.value
                                        )
                                      }
                                      onBlur={() => commitSlot(country.country_code, slot)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.currentTarget.blur();
                                          return;
                                        }
                                        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                                        e.preventDefault();
                                        const nextSlot =
                                          rows[e.key === "ArrowDown" ? idx + 1 : idx - 1]?.slot;
                                        const nextInput = nextSlot ? inputRefs.current[nextSlot] : null;
                                        if (nextInput) {
                                          nextInput.focus();
                                          nextInput.select();
                                        }
                                      }}
                                      className={`w-24 rounded-md border bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${
                                        isDirty ? "border-primary" : "border-input"
                                      }`}
                                    />
                                  </td>
                                  <td className="px-3 py-1.5 text-right text-xs text-muted-foreground">
                                    ${runningTotal.toFixed(2)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>

                    <CardFooter className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>
                          Max daily cap: <strong className="text-foreground">${maxCap.toFixed(2)}</strong>
                        </span>
                        {isPending && (
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                            Saving…
                          </span>
                        )}
                      </div>
                    </CardFooter>
                </Card>

                {ACOS_METRICS.map((metric) => (
                  <AcosScheduleCard
                    key={`${country.country_code}:${metric.key}`}
                    countryCode={country.country_code}
                    metric={metric.key}
                    label={metric.label}
                  />
                ))}

                <AiImportDialog
                  open={showAiImport}
                  onOpenChange={setShowAiImport}
                  countries={countries}
                  templateCountry={selectedCountry}
                  currentAmountsByCountry={allAmounts}
                  onApplied={(countryCodes) => {
                    countryCodes.forEach((cc) => clearCountryDirty(cc));
                    reload();
                  }}
                />
                </div>
              );
            })()
          )}
        </div>
      </div>
    </>
  );
}

function LiveProjectionCard({
  country,
  amounts,
  topups,
  isLoading,
  onChanged,
}: {
  country: CountryConfig;
  amounts: Record<string, number>;
  topups: ManualTopUp[];
  isLoading: boolean;
  onChanged: () => void;
}) {
  const canEdit = useCanEdit();
  const [includeManualTopUps, setIncludeManualTopUps] = useState(true);
  const [dayOffset, setDayOffset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [slot, setSlot] = useState(nextUpcomingSlot);
  const [amount, setAmount] = useState("");
  const [isPending, startTransition] = useTransition();

  const relevantTopUps = useMemo(
    () => topups.filter((t) => t.country_code === country.country_code && t.status !== "cancelled"),
    [topups, country.country_code]
  );

  const rows = [...computeProjectedRows(
    amounts,
    country.reset_time,
    includeManualTopUps ? relevantTopUps : [],
    dayOffset
  )].sort((a, b) => a.slot.localeCompare(b.slot));

  const { pmDate, amDate } = resolveCycleDates(country.reset_time, dayOffset);

  const viewedDate = shiftDateSgt(todaySgt(), dayOffset);

  const availableRows = useMemo(
    () =>
      CANONICAL_SLOTS.map((slot) => ({ slot, date: viewedDate })).filter(
        (r) => r.date > todaySgt() || (r.date === todaySgt() && r.slot > currentSlotSgt())
      ),
    [viewedDate]
  );

  const dayTopUps = useMemo(
    () => topups.filter((t) => t.target_date === viewedDate),
    [topups, viewedDate]
  );

  // The chosen slot if it's still open on the viewed day, else the next open one.
  const effectiveSlot = availableRows.some((r) => r.slot === slot)
    ? slot
    : availableRows.find((r) => r.slot > slot)?.slot ?? availableRows[0]?.slot ?? slot;

  function pickSlot(nextDayOffset: number, nextSlot: string) {
    setDayOffset(nextDayOffset);
    setSlot(nextSlot);
  }

  function handleCreate() {
    const target = availableRows.find((r) => r.slot === effectiveSlot)?.date;
    if (!target) {
      setError("Pick a valid slot for this day.");
      return;
    }
    const parsedAmount = Number(amount);
    startTransition(async () => {
      const { error } = await createManualTopUp(country.country_code, target, effectiveSlot, parsedAmount);
      if (error) {
        setError(error);
      } else {
        setAmount("");
        setError(null);
        onChanged();
      }
    });
  }

  function handleCancel(id: string) {
    startTransition(async () => {
      const { error } = await cancelManualTopUp(id);
      if (error) setError(error);
      else onChanged();
    });
  }

  return (
    <Card>
      <CardHeader className="grid-cols-1! sm:grid-cols-[1fr_auto]!">
        <CardTitle>Live Projection</CardTitle>
        <CardDescription>
          {pmDate} → {amDate}
        </CardDescription>
        <CardAction className="col-start-1! row-start-3! row-span-1! justify-self-stretch! flex flex-wrap items-center gap-3 sm:col-start-2! sm:row-start-1! sm:row-span-2! sm:justify-self-end!">
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Checkbox
              checked={includeManualTopUps}
              onCheckedChange={setIncludeManualTopUps}
            />
            Include manual top-ups
          </label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setDayOffset((d) => Math.max(d - 1, -5))}
              disabled={dayOffset <= -5}
              className="rounded-md px-2 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
              title="Previous day"
            >
              ←
            </button>
            <button
              onClick={() => dayOffset !== 0 && setDayOffset(0)}
              disabled={dayOffset === 0}
              title={dayOffset === 0 ? undefined : "Jump to today"}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-default ${
                dayOffset === 0
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              }`}
            >
              {relativeDayLabel(dayOffset)}
            </button>
            <button
              onClick={() => setDayOffset((d) => Math.min(d + 1, 5))}
              disabled={dayOffset >= 5}
              className="rounded-md px-2 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
              title="Next day"
            >
              →
            </button>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex items-center gap-4 text-xs text-muted-foreground">
          {dayOffset === 0 && (
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-0 shrink-0 border-[1.5px] border-dashed"
                style={{ borderColor: "var(--color-destructive)" }}
              />
              Now
            </span>
          )}
          {availableRows.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-0 shrink-0 border-[1.5px] border-dashed"
                style={{ borderColor: "#3b82f6" }}
              />
              Selected
            </span>
          )}
        </div>
        <ChartContainer config={chartConfig} className="h-56 w-full">
          <LineChart
            data={rows}
            className="cursor-pointer"
            onClick={(state) => {
              const clicked = state?.activeLabel;
              // Only move to selectable (future) slots — mirrors the top-up form,
              // which cannot target past slots. Past clicks are ignored.
              if (typeof clicked === "string" && availableRows.some((r) => r.slot === clicked)) {
                setSlot(clicked);
              }
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis dataKey="slot" tickLine={false} axisLine={false} interval={17} />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip content={<ChartTooltipContent />} />
            {dayOffset === 0 && (
              <ReferenceLine
                x={currentSlotSgt()}
                stroke="var(--color-destructive)"
                strokeDasharray="4 4"
              />
            )}
            {availableRows.length > 0 && (
              <ReferenceLine
                x={effectiveSlot}
                stroke="#3b82f6"
                strokeDasharray="2 3"
              />
            )}
            <Line
              dataKey="runningTotal"
              type="monotone"
              stroke="var(--color-runningTotal)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>

      <CardContent className="space-y-4">
        <h3 className="text-sm font-medium">Manual Top-Ups</h3>
        <p className="text-xs text-muted-foreground">
          One-time bump on top of the recurring schedule below — applies to the day shown above.
        </p>

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!canEdit ? null : availableRows.length === 0 ? (
          <div className="rounded-md border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            This day is in the past — swipe to today or later to add a top-up.
          </div>
        ) : (
        <div className="flex flex-wrap items-start gap-3">
          <ManualSlotPicker
            countryCode={country.country_code}
            dayOffset={dayOffset}
            slot={effectiveSlot}
            availableRows={availableRows}
            onChange={pickSlot}
          />
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Amount ($)
            </label>
            <input
              type="number"
              min={0.01}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-28 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            onClick={handleCreate}
            disabled={isPending || !amount}
            className="mt-5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add Top-Up
          </button>
        </div>
        )}

        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Slot</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Amount</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Created by
                </th>
                <th className="px-3 py-2 text-right font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-3 py-2" colSpan={6}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : dayTopUps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                    No manual top-ups yet
                  </td>
                </tr>
              ) : (
                dayTopUps.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="px-3 py-2 text-muted-foreground">{t.target_date}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                      {t.slot_time} SGT
                      <div className="opacity-80">
                        <LocalSlot countryCode={t.country_code} slot={t.slot_time} date={t.target_date} />
                      </div>
                    </td>
                    <td className="px-3 py-2">${Number(t.amount).toFixed(2)}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(
                          t.status
                        )}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{t.created_by_username}</td>
                    <td className="px-3 py-2 text-right">
                      {canEdit && t.status === "pending" && isManualTopUpFuture(t) && (
                        <button
                          onClick={() => handleCancel(t.id)}
                          disabled={isPending}
                          className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * One full slot x band grid for a single ACOS metric. Two of these render per
 * marketplace (Today and 14-Day) and each saves independently — the same
 * dirty-string / sticky-header / arrow-nav shape as the daily-cap grid above.
 */
function AcosScheduleCard({
  countryCode,
  metric,
  label,
}: {
  countryCode: string;
  metric: AcosMetric;
  label: string;
}) {
  const canEdit = useCanEdit();
  const [rows, setRows] = useState<AcosScheduleRow[]>([]);
  const [bandSettings, setBandSettings] = useState<AcosBandSettings[]>([]);
  const [dirty, setDirty] = useState<Record<string, Record<string, string>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [settingsBand, setSettingsBand] = useState<AcosBandKey | null>(null);
  const [bandForm, setBandForm] = useState({
    maxDailyTopupTotal: "0",
    maxCampaignBudget: "0",
    minAcos: "0",
    maxAcos: "",
    enabled: true,
  });
  const [bandError, setBandError] = useState<string | null>(null);
  const [bandPending, startBandTransition] = useTransition();

  // Manual one-shot top-ups (ppc_acos_manual_topups) for this card's metric.
  // Card-local, unlike the daily cap's page-level manualTopUps: nothing else
  // on the page consumes these, and the card's remount-on-country `key`
  // resets them for free.
  const [manualTopUps, setManualTopUps] = useState<AcosManualTopUp[]>([]);
  const [manualLoading, setManualLoading] = useState(true);
  const [manualError, setManualError] = useState<string | null>(null);
  const [manualBand, setManualBand] = useState<AcosBandKey | null>(null);
  const [manualSlot, setManualSlot] = useState(nextUpcomingSlot);
  const [manualDayOffset, setManualDayOffset] = useState(0);
  const [manualAmount, setManualAmount] = useState("");
  const [manualPending, startManualTransition] = useTransition();

  function reload() {
    startTransition(async () => {
      const { data, error } = await getAcosTopupConfig(countryCode);
      if (error) setError(error);
      else if (data) {
        setRows(data.schedule.filter((r) => r.acos_metric === metric));
        setBandSettings(data.bandSettings.filter((b) => b.acos_metric === metric));
        setError(null);
      }
      setIsLoading(false);
    });
  }

  function reloadManualTopUps() {
    startManualTransition(async () => {
      setManualLoading(true);
      const { data, error } = await listAcosManualTopUps(countryCode, metric);
      if (error) setManualError(error);
      else {
        setManualTopUps(data ?? []);
        setManualError(null);
      }
      setManualLoading(false);
    });
  }

  // Keyed lookup of this metric's band settings, and the position-aware label
  // derived from each band's live DB bounds instead of a hardcoded string.
  const bandByKey = useMemo(() => {
    const map = {} as Record<AcosBandKey, AcosBandSettings | undefined>;
    for (const b of bandSettings) map[b.band_key] = b;
    return map;
  }, [bandSettings]);

  function bandLabel(bandKey: AcosBandKey): string {
    const b = bandByKey[bandKey];
    return b ? formatBandLabel(Number(b.min_acos), b.max_acos === null ? null : Number(b.max_acos)) : bandKey;
  }

  function openBandSettings(bandKey: AcosBandKey) {
    const current = bandSettings.find((b) => b.band_key === bandKey);
    setBandForm({
      maxDailyTopupTotal: String(current?.max_daily_topup_total ?? 0),
      maxCampaignBudget: String(current?.max_campaign_budget ?? 0),
      minAcos: String(current?.min_acos ?? 0),
      maxAcos: current?.max_acos === null || current?.max_acos === undefined ? "" : String(current.max_acos),
      enabled: current?.enabled ?? true,
    });
    setBandError(null);
    setSettingsBand(bandKey);
  }

  function saveBandSettings() {
    if (!settingsBand) return;
    const bandIndex = ACOS_BAND_KEYS.indexOf(settingsBand);
    const isFirstBand = bandIndex === 0;
    const isLastBand = bandIndex === ACOS_BAND_KEYS.length - 1;
    const minAcos = isFirstBand ? 0 : toNumericAmount(bandForm.minAcos);
    const maxAcos = isLastBand ? null : toNumericAmount(bandForm.maxAcos);
    if (!isLastBand && maxAcos !== null && maxAcos <= minAcos) {
      setBandError(`Maximum ACOS (${maxAcos}%) must be above minimum (${minAcos}%)`);
      return;
    }
    startBandTransition(async () => {
      const { error } = await updateAcosBandSettings(countryCode, metric, settingsBand, {
        maxDailyTopupTotal: toNumericAmount(bandForm.maxDailyTopupTotal),
        maxCampaignBudget: toNumericAmount(bandForm.maxCampaignBudget),
        enabled: bandForm.enabled,
        minAcos,
        maxAcos,
      });
      if (error) {
        setBandError(error);
        return;
      }
      setSettingsBand(null);
      reload();
    });
  }

  // Unsaved edits are discarded by remounting (see the `key` at the render site),
  // so this only has to fetch.
  useEffect(() => {
    reload();
    reloadManualTopUps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode, metric]);

  // --- Manual top-up widget derived state (mirrors LiveProjectionCard's) ---

  const enabledBandOptions = ACOS_BANDS.filter((b) => bandByKey[b.key]?.enabled);
  // Band settings load async, and a band can be disabled after selection —
  // fall back to the first enabled band rather than holding a dead choice.
  const selectedManualBand =
    manualBand && enabledBandOptions.some((b) => b.key === manualBand)
      ? manualBand
      : enabledBandOptions[0]?.key ?? null;

  const manualViewedDate = shiftDateSgt(todaySgt(), manualDayOffset);

  const manualAvailableRows = useMemo(
    () =>
      // All 144 ten-minute slots, not HALF_HOUR_SLOTS: paying between the
      // grid's half-hour head slots is the whole point of a manual top-up.
      CANONICAL_SLOTS.map((slot) => ({ slot, date: manualViewedDate })).filter(
        (r) => r.date > todaySgt() || (r.date === todaySgt() && r.slot > currentSlotSgt())
      ),
    [manualViewedDate]
  );

  const manualDayTopUps = useMemo(
    () => manualTopUps.filter((t) => t.target_date === manualViewedDate),
    [manualTopUps, manualViewedDate]
  );

  // The chosen slot if it's still open on the viewed day, else the next open one.
  const effectiveManualSlot = manualAvailableRows.some((r) => r.slot === manualSlot)
    ? manualSlot
    : manualAvailableRows.find((r) => r.slot > manualSlot)?.slot ??
      manualAvailableRows[0]?.slot ??
      manualSlot;

  function pickManualSlot(nextDayOffset: number, nextSlot: string) {
    setManualDayOffset(nextDayOffset);
    setManualSlot(nextSlot);
  }

  function handleManualCreate() {
    if (!selectedManualBand) return;
    const target = manualAvailableRows.find((r) => r.slot === effectiveManualSlot)?.date;
    if (!target) {
      setManualError("Pick a valid slot for this day.");
      return;
    }
    const parsedAmount = Number(manualAmount);
    startManualTransition(async () => {
      const { error } = await createAcosManualTopUp(
        countryCode,
        metric,
        selectedManualBand,
        target,
        effectiveManualSlot,
        parsedAmount
      );
      if (error) {
        setManualError(error);
      } else {
        setManualAmount("");
        setManualError(null);
        reloadManualTopUps();
      }
    });
  }

  function handleManualCancel(id: string) {
    startManualTransition(async () => {
      const { error } = await cancelAcosManualTopUp(id);
      if (error) setManualError(error);
      else reloadManualTopUps();
    });
  }

  const amounts = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    for (const row of rows) {
      (map[row.slot_time] ??= {})[row.band_key] = Number(row.topup_amount);
    }
    return map;
  }, [rows]);

  function setCell(slot: string, bandKey: AcosBandKey, raw: string) {
    setDirty((prev) => ({ ...prev, [slot]: { ...prev[slot], [bandKey]: raw } }));
  }

  function clearCell(slot: string, bandKey: AcosBandKey) {
    setDirty((prev) => {
      const slotDirty = { ...prev[slot] };
      delete slotDirty[bandKey];
      const next = { ...prev, [slot]: slotDirty };
      if (Object.keys(slotDirty).length === 0) delete next[slot];
      return next;
    });
  }

  function commitCell(slot: string, bandKey: AcosBandKey) {
    const raw = dirty[slot]?.[bandKey];
    if (raw === undefined) return;

    const trimmed = raw.trim();
    if (trimmed === "") {
      clearCell(slot, bandKey);
      return;
    }

    const parsed = toNumericAmount(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      clearCell(slot, bandKey);
      return;
    }

    // Each half-hour cell owns three 10-minute sub-slots: the head (what's
    // displayed/edited) plus two tails that must stay 0 so the job's other
    // two ticks in that half hour don't also pay out. If the head value is
    // unchanged we'd normally skip the write entirely, but a stale non-zero
    // tail is invisible on screen — the grid only ever shows the head — so
    // retyping the same number must still fire the write to clean it up.
    const sub = subSlotsFor(slot);
    const previous = amounts[sub[0]]?.[bandKey] ?? 0;
    const tailStale = sub.slice(1).some((s) => (amounts[s]?.[bandKey] ?? 0) !== 0);
    if (parsed === previous && !tailStale) {
      clearCell(slot, bandKey);
      return;
    }

    startTransition(async () => {
      const { error } = await updateAcosTopupSchedule(
        countryCode,
        metric,
        sub.map((s, i) => ({ slotTime: s, bandKey, topupAmount: i === 0 ? parsed : 0 }))
      );
      if (error) {
        setError(error);
      } else {
        setError(null);
        reload();
      }
      clearCell(slot, bandKey);
    });
  }

  // Disabled bands are excluded from both totals: their stored amounts will
  // never be paid out by the job, so folding them in would overstate the
  // day's real exposure. The amounts themselves are left untouched, so
  // re-enabling a band restores its totals immediately.
  const dailyTotal = HALF_HOUR_SLOTS.reduce(
    (sum, slot) =>
      sum +
      ACOS_BANDS.reduce((bandSum, band) => {
        if (!bandByKey[band.key]?.enabled) return bandSum;
        const raw = dirty[slot]?.[band.key];
        return bandSum + (raw !== undefined ? toNumericAmount(raw) : amounts[slot]?.[band.key] ?? 0);
      }, 0),
    0
  );
  const columnTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const band of ACOS_BANDS) {
      totals[band.key] = HALF_HOUR_SLOTS.reduce((sum, slot) => {
        const raw = dirty[slot]?.[band.key];
        return sum + (raw !== undefined ? toNumericAmount(raw) : amounts[slot]?.[band.key] ?? 0);
      }, 0);
    }
    return totals;
  }, [amounts, dirty]);
  const acosChartConfig = useMemo(
    () =>
      Object.fromEntries(
        ACOS_BANDS.filter((band) => bandByKey[band.key]?.enabled).map((band) => [
          band.key,
          { label: bandLabel(band.key), color: band.chartColor },
        ])
      ) satisfies ChartConfig,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bandByKey]
  );
  const chartData = useMemo(
    () =>
      HALF_HOUR_SLOTS.map((slot) => {
        const point: Record<string, string | number> = { slot };
        for (const band of ACOS_BANDS) {
          const raw = dirty[slot]?.[band.key];
          point[band.key] = raw !== undefined ? toNumericAmount(raw) : amounts[slot]?.[band.key] ?? 0;
        }
        return point;
      }),
    [amounts, dirty]
  );

  // Independent min/max means bands can legitimately leave a hole between
  // them — a campaign there gets no top-up, silently, unless flagged here.
  // Only enabled bands are checked: a disabled band is already a known,
  // visible gap (the greyed column), not a mistake to warn about.
  const gapWarnings = useMemo(() => {
    const enabledBands = ACOS_BANDS.map((b) => bandByKey[b.key])
      .filter((b): b is AcosBandSettings => !!b && b.enabled)
      .map((b) => ({ min: Number(b.min_acos), max: b.max_acos === null ? null : Number(b.max_acos) }))
      .sort((a, b) => a.min - b.min);
    const warnings: string[] = [];
    for (let i = 0; i < enabledBands.length - 1; i++) {
      const current = enabledBands[i];
      const next = enabledBands[i + 1];
      if (current.max !== null && next.min > current.max) {
        warnings.push(`${current.max}%–${next.min}%`);
      }
    }
    return warnings;
  }, [bandByKey]);

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <CardDescription>
          Top-up applied to an out-of-budget campaign whose {label.toLowerCase()} falls in each band,
          at each 30-minute slot.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="mb-3 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!isLoading && gapWarnings.length > 0 && (
          <div className="mb-3 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
            {gapWarnings.join(", ")} falls in no active band and will receive no top-up.
          </div>
        )}

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        ) : (
          <>
          <ChartContainer config={acosChartConfig} className="mb-4 h-56 w-full">
            <LineChart data={chartData}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="slot" tickLine={false} axisLine={false} interval={3} />
              <YAxis tickLine={false} axisLine={false} width={36} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <ReferenceLine x={currentHalfHourSlotSgt()} stroke="var(--color-destructive)" strokeDasharray="4 4" />
              {ACOS_BANDS.filter((band) => bandByKey[band.key]?.enabled).map((band) => (
                <Line
                  key={band.key}
                  dataKey={band.key}
                  type="monotone"
                  stroke={`var(--color-${band.key})`}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ChartContainer>
          <div className="max-h-140 overflow-x-auto overflow-y-auto rounded-md border border-border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 isolate bg-muted">
                <tr className="border-b border-border">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                    Slot (SGT)
                    {localZoneAbbr(countryCode) && (
                      <div className="mt-1 text-xs font-normal">
                        {countryCode} ({localZoneAbbr(countryCode)})
                      </div>
                    )}
                  </th>
                  {ACOS_BANDS.map((band) => {
                    const enabled = bandByKey[band.key]?.enabled ?? false;
                    return (
                    <th
                      key={band.key}
                      className={`px-3 py-2 text-left font-medium text-muted-foreground ${enabled ? "" : "bg-background"}`}
                    >
                      <div className="flex items-center gap-1">
                        {bandLabel(band.key)}
                        {!enabled && (
                          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                            Off
                          </span>
                        )}
                        <button
                          onClick={() => openBandSettings(band.key)}
                          hidden={!canEdit}
                          title={`Edit ${bandLabel(band.key)} settings`}
                          className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          <Settings className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-1 text-xs font-normal text-muted-foreground">
                        {enabled ? (
                          <>
                            Total: <span className="text-foreground">${columnTotals[band.key].toFixed(2)}</span>
                          </>
                        ) : (
                          "Disabled — no top-ups"
                        )}
                      </div>
                    </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {HALF_HOUR_SLOTS.map((slot, idx) => (
                  <tr key={slot} className="border-b border-border last:border-0">
                    <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">
                      {slot}
                      <div className="opacity-80">
                        <LocalSlot countryCode={countryCode} slot={slot} withZone={false} />
                      </div>
                    </td>
                    {ACOS_BANDS.map((band) => {
                      const enabled = bandByKey[band.key]?.enabled ?? false;
                      const rawDirty = dirty[slot]?.[band.key];
                      const isDirty = rawDirty !== undefined;
                      const displayValue = rawDirty ?? String(amounts[slot]?.[band.key] ?? 0);
                      const refKey = `${slot}:${band.key}`;
                      return (
                        <td key={band.key} className={`px-3 py-1.5 ${enabled ? "" : "bg-muted/40"}`}>
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            disabled={!enabled}
                            readOnly={!canEdit}
                            ref={(el) => {
                              inputRefs.current[refKey] = el;
                            }}
                            value={displayValue}
                            onChange={(e) => setCell(slot, band.key, e.target.value)}
                            onBlur={() => commitCell(slot, band.key)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.currentTarget.blur();
                                return;
                              }
                              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                              e.preventDefault();
                              const nextSlot = HALF_HOUR_SLOTS[e.key === "ArrowDown" ? idx + 1 : idx - 1];
                              const nextInput = nextSlot
                                ? inputRefs.current[`${nextSlot}:${band.key}`]
                                : null;
                              if (nextInput) {
                                nextInput.focus();
                                nextInput.select();
                              }
                            }}
                            className={`w-24 rounded-md border bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-60 ${
                              isDirty ? "border-primary" : "border-input"
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </CardContent>

      <CardContent className="space-y-4">
        <h3 className="text-sm font-medium">Manual Top-Ups</h3>
        <p className="text-xs text-muted-foreground">
          One-shot extra top-up for out-of-budget campaigns whose {label.toLowerCase()} falls in
          the chosen band, at one exact 10-minute slot — paid on top of the schedule above and
          past the campaign-budget cap. If the slot passes with no matching campaign, it expires
          without paying; it never carries forward.
        </p>

        {manualError && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {manualError}
          </div>
        )}

        {!canEdit ? null : manualAvailableRows.length === 0 ? (
          <div className="rounded-md border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            This day is in the past — step to today or later to add a top-up.
          </div>
        ) : (
          <div className="flex flex-wrap items-start gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Band</label>
              <select
                value={selectedManualBand ?? ""}
                onChange={(e) => setManualBand(e.target.value as AcosBandKey)}
                disabled={enabledBandOptions.length === 0}
                className="rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enabledBandOptions.map((b) => (
                  <option key={b.key} value={b.key}>
                    {bandLabel(b.key)}
                  </option>
                ))}
              </select>
            </div>
            <ManualSlotPicker
              countryCode={countryCode}
              dayOffset={manualDayOffset}
              slot={effectiveManualSlot}
              availableRows={manualAvailableRows}
              onChange={pickManualSlot}
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Amount ($)
              </label>
              <input
                type="number"
                min={0.01}
                step="0.01"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                className="w-28 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button
              onClick={handleManualCreate}
              disabled={manualPending || !manualAmount || !selectedManualBand}
              className="mt-5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add Top-Up
            </button>
          </div>
        )}

        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Slot</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Band</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Amount</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Created by
                </th>
                <th className="px-3 py-2 text-right font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {manualLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-3 py-2" colSpan={7}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : manualDayTopUps.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">
                    No manual top-ups yet
                  </td>
                </tr>
              ) : (
                manualDayTopUps.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="px-3 py-2 text-muted-foreground">{t.target_date}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                      {t.slot_time} SGT
                      <div className="opacity-80">
                        <LocalSlot countryCode={t.country_code} slot={t.slot_time} date={t.target_date} />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{bandLabel(t.band_key)}</td>
                    <td className="px-3 py-2">${Number(t.amount).toFixed(2)}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(
                          t.status
                        )}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{t.created_by_username}</td>
                    <td className="px-3 py-2 text-right">
                      {canEdit && t.status === "pending" && isManualTopUpFuture(t) && (
                        <button
                          onClick={() => handleManualCancel(t.id)}
                          disabled={manualPending}
                          className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            Sum of all slots &amp; bands:{" "}
            <strong className="text-foreground">${dailyTotal.toFixed(2)}</strong>
          </span>
          {isPending && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
              Saving…
            </span>
          )}
        </div>
      </CardFooter>
    </Card>

    <Dialog open={settingsBand !== null} onOpenChange={(open) => !open && setSettingsBand(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Edit {settingsBand ? bandLabel(settingsBand) : ""} · {label}
          </DialogTitle>
          <DialogDescription>
            Caps and range apply only to campaigns that are out of budget.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          {bandError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {bandError}
            </div>
          )}

          <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
            <span>
              <span className="block text-sm font-medium">Band active</span>
              <span className="block text-xs text-muted-foreground">
                Off: this column is skipped entirely — campaigns in this ACOS range get no
                top-up, and neighbouring bands do not widen to cover it.
              </span>
            </span>
            <Switch
              checked={bandForm.enabled}
              onCheckedChange={(checked) => setBandForm((prev) => ({ ...prev, enabled: checked }))}
            />
          </label>

          {settingsBand && (
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                ACOS range
              </label>
              <div className="flex items-center gap-2">
                {ACOS_BAND_KEYS.indexOf(settingsBand) === 0 ? (
                  <>
                    <span className="text-sm text-muted-foreground">Under</span>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={bandForm.maxAcos}
                      onChange={(e) => setBandForm((prev) => ({ ...prev, maxAcos: e.target.value }))}
                      className="w-24 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </>
                ) : ACOS_BAND_KEYS.indexOf(settingsBand) === ACOS_BAND_KEYS.length - 1 ? (
                  <>
                    <span className="text-sm text-muted-foreground">Over</span>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={bandForm.minAcos}
                      onChange={(e) => setBandForm((prev) => ({ ...prev, minAcos: e.target.value }))}
                      className="w-24 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </>
                ) : (
                  <>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={bandForm.minAcos}
                      onChange={(e) => setBandForm((prev) => ({ ...prev, minAcos: e.target.value }))}
                      className="w-24 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-sm text-muted-foreground">% –</span>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={bandForm.maxAcos}
                      onChange={(e) => setBandForm((prev) => ({ ...prev, maxAcos: e.target.value }))}
                      className="w-24 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Preview:{" "}
                {formatBandLabel(
                  ACOS_BAND_KEYS.indexOf(settingsBand) === 0 ? 0 : toNumericAmount(bandForm.minAcos),
                  ACOS_BAND_KEYS.indexOf(settingsBand) === ACOS_BAND_KEYS.length - 1
                    ? null
                    : toNumericAmount(bandForm.maxAcos)
                )}
              </p>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Max budget ($)
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={bandForm.maxDailyTopupTotal}
              disabled
              className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Max individual campaign budget ($)
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={bandForm.maxCampaignBudget}
              onChange={(e) =>
                setBandForm((prev) => ({ ...prev, maxCampaignBudget: e.target.value }))
              }
              className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose className="rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent">
            Cancel
          </DialogClose>
          <button
            onClick={saveBandSettings}
            disabled={bandPending}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bandPending ? "Saving…" : "Save"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}

function AiImportDialog({
  open,
  onOpenChange,
  countries,
  templateCountry,
  currentAmountsByCountry,
  onApplied,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  countries: CountryConfig[];
  /** Marketplace whose card opened this, pre-filled in the downloaded template. */
  templateCountry: string | null;
  currentAmountsByCountry: Record<string, Record<string, number>>;
  onApplied: (countryCodes: string[]) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [proposedCountries, setProposedCountries] = useState<
    { countryCode: string; changes: { slotTime: string; amount: number }[] }[] | null
  >(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [detected, setDetected] = useState<DetectedSheet[] | null>(null);
  const [showDetected, setShowDetected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setIsDragging(false);
      setFile(null);
      setProposedCountries(null);
      setWarnings([]);
      setDetected(null);
      setShowDetected(false);
      setError(null);
    }
    onOpenChange(next);
  }

  function handleFile(file: File) {
    setError(null);
    setWarnings([]);
    setProposedCountries(null);
    setDetected(null);
    setFile(file);
    const formData = new FormData();
    formData.set("file", file);
    startTransition(async () => {
      const { data, error } = await analyzeScheduleImport(formData);
      if (error) setError(error);
      else if (data) {
        setProposedCountries(data.countries);
        setWarnings(data.warnings);
        setDetected(data.detected);
        setShowDetected(true);
      }
    });
  }

  // Applying goes through the Central Library (approval, or Apply now for leaders/admins): the
  // slot changes found here travel with the request, so the approval applies exactly these, and
  // the whole schedule is backed up first.
  function handleApply() {
    if (!proposedCountries || proposedCountries.length === 0 || !file) return;
    setSubmitOpen(true);
  }

  const diffsByCountry = (proposedCountries ?? [])
    .map(({ countryCode, changes }) => {
      const current = currentAmountsByCountry[countryCode] ?? {};
      const rows = changes
        .map((c) => ({
          slotTime: c.slotTime,
          current: current[c.slotTime] ?? 0,
          proposed: c.amount,
          delta: c.amount - (current[c.slotTime] ?? 0),
        }))
        .filter((r) => Math.abs(r.delta) > 0.001);
      return { countryCode, rows, netChange: rows.reduce((sum, r) => sum + r.delta, 0) };
    })
    .filter((c) => c.rows.length > 0);

  const totalDiffRows = diffsByCountry.reduce((sum, c) => sum + c.rows.length, 0);

  return (
    <>
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Use AI — Import Schedule</SheetTitle>
          <SheetDescription>
            Drop an Excel sheet and Claude will map it onto the 10-minute slot grid for every marketplace it recognizes ({countries.map((c) => c.country_code).join(", ")}).
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4">
          {!proposedCountries && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files[0];
                if (file) handleFile(file);
              }}
              className={`flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-8 text-center text-sm transition-colors ${
                isDragging ? "border-primary bg-primary/5" : "border-input"
              }`}
            >
              <p className="text-muted-foreground">Drag an Excel file here, or</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isPending}
                className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Browse
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                  e.target.value = "";
                }}
              />
              {isPending && <p className="text-xs text-muted-foreground">Analyzing with Claude…</p>}
            </div>
          )}
          {!proposedCountries && (
            <TemplateHint kind="ppc-daily-cap" query={templateCountry ? { country: templateCountry } : undefined}>
              Any sheet with a time column and a budget column works. Starting from scratch? Download the template: all 144
              slots are listed{templateCountry ? ` with ${templateCountry} filled in` : ""}, so you only type the budget caps.
            </TemplateHint>
          )}

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {warnings.length > 0 && (
            <div className="space-y-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-400">
              {warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          )}

          {proposedCountries && (
            <>
              {detected && detected.length > 0 && (
                <button
                  onClick={() => setShowDetected(true)}
                  className="text-xs font-medium text-primary underline-offset-2 hover:underline"
                >
                  View what was detected in the file
                </button>
              )}
              {diffsByCountry.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  This file didn&apos;t produce any changes to the current schedule.
                </p>
              ) : (
                diffsByCountry.map(({ countryCode, rows, netChange }) => (
                  <div key={countryCode} className="space-y-1.5">
                    <h3 className="text-sm font-medium">{countryCode}</h3>
                    <div className="overflow-x-auto rounded-md border border-border">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border bg-muted/50">
                            <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Slot</th>
                            <th className="px-2 py-1.5 text-right font-medium text-muted-foreground">Current</th>
                            <th className="px-2 py-1.5 text-right font-medium text-muted-foreground">Proposed</th>
                            <th className="px-2 py-1.5 text-right font-medium text-muted-foreground">Δ</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((r) => (
                            <tr key={r.slotTime} className="border-b border-border last:border-0">
                              <td className="px-2 py-1 font-mono text-muted-foreground">{r.slotTime}</td>
                              <td className="px-2 py-1 text-right">${r.current.toFixed(2)}</td>
                              <td className="px-2 py-1 text-right font-medium">${r.proposed.toFixed(2)}</td>
                              <td className={`px-2 py-1 text-right ${r.delta >= 0 ? "text-primary" : "text-destructive"}`}>
                                {r.delta >= 0 ? "+" : ""}
                                {r.delta.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Net change:{" "}
                      <strong className="text-foreground">
                        {netChange >= 0 ? "+" : ""}
                        {netChange.toFixed(2)}
                      </strong>
                    </p>
                  </div>
                ))
              )}
            </>
          )}
        </div>

        <SheetFooter className="flex-row flex-wrap justify-end gap-2">
          {proposedCountries && (
            <button
              onClick={() => {
                setProposedCountries(null);
                setWarnings([]);
                setError(null);
              }}
              disabled={isPending}
              className="rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start Over
            </button>
          )}
          <button
            onClick={handleApply}
            disabled={!proposedCountries || totalDiffRows === 0 || isPending}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit for approval
          </button>
        </SheetFooter>
      </SheetContent>
      <SubmitForApprovalDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        target="ppc-daily-cap"
        file={file}
        options={proposedCountries ? { countries: proposedCountries } : undefined}
        summary={`${totalDiffRows} slot change(s) across ${diffsByCountry.map((c) => c.countryCode).join(", ")}`}
        onDone={(status) => {
          const codes = (proposedCountries ?? []).map((c) => c.countryCode);
          handleOpenChange(false);
          if (status === "approved") onApplied(codes);
        }}
      />
    </Sheet>

    {showDetected && detected && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-2xl rounded-lg border border-border bg-card p-6 shadow-lg">
          <h2 className="mb-1 text-lg font-semibold">What was detected in the file</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Every amount is parsed straight from the cells below and snapped to the nearest 10-minute slot —
            Claude is only used to locate columns when a sheet can&apos;t be read directly, never to retype values.
          </p>
          <div className="max-h-96 overflow-x-auto overflow-y-auto rounded-md border border-border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                <tr className="border-b border-border">
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Sheet</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Header row</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Time column</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Amount column</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Marketplace column</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Inferred marketplace</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Detected by</th>
                  <th className="px-2 py-1.5 text-right font-medium text-muted-foreground">Rows parsed</th>
                </tr>
              </thead>
              <tbody>
                {detected.map((d, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-2 py-1.5 font-medium">{d.sheetName}</td>
                    <td className="px-2 py-1.5 text-muted-foreground">{d.headerRowIndex + 1}</td>
                    <td className="px-2 py-1.5">{d.timeColumnLabel}</td>
                    <td className="px-2 py-1.5">{d.amountColumnLabel}</td>
                    <td className="px-2 py-1.5">{d.countryColumnLabel ?? "—"}</td>
                    <td className="px-2 py-1.5">{d.inferredCountryCode ?? "—"}</td>
                    <td className="px-2 py-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          d.source === "heuristic"
                            ? "bg-primary/10 text-primary"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {d.source === "heuristic" ? "column headers" : "Claude"}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-right">{d.rowsParsed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setShowDetected(false)}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Looks right
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
