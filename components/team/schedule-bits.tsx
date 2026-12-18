"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { TIMEZONE_CHOICES, fromMinutes, offsetLabel, zoneCity } from "@/lib/work-schedule";

const DAY = 24 * 60;

export type MinuteRange = [number, number];

/** Splits ranges that run past midnight so they draw on one 0–24h bar (the overflow wraps to the left). */
export function wrapToDay(ranges: MinuteRange[]): MinuteRange[] {
  const out: MinuteRange[] = [];
  for (const [s, e] of ranges) {
    if (e <= DAY) out.push([s, e]);
    else if (s >= DAY) out.push([s - DAY, e - DAY]);
    else out.push([s, DAY], [0, e - DAY]);
  }
  return out;
}

export const WORK_BAR = "bg-emerald-500 dark:bg-emerald-500/80";
export const BREAK_BAR =
  "bg-amber-400 bg-[repeating-linear-gradient(45deg,transparent_0_3px,rgba(255,255,255,0.5)_3px_6px)] dark:bg-amber-500/80";
/** A working day with no set hours: a dashed outline in the work colour instead of a filled span. */
export const UNTIMED_BAR =
  "border border-dashed border-emerald-500/70 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";

/** Small rounded time chips, green for working spans and amber for breaks. */
export const WORK_CHIP = "rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] text-emerald-800 tabular-nums dark:text-emerald-300";
export const BREAK_CHIP = "rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] text-amber-800 tabular-nums dark:text-amber-300";

/** A 0–24h track with working time and breaks. `marker` draws a vertical line at that minute. */
export function DayBar({
  work,
  breaks,
  marker,
  className,
  titleFor,
}: {
  work: MinuteRange[];
  breaks: MinuteRange[];
  marker?: number | null;
  className?: string;
  titleFor?: (kind: "work" | "break", range: MinuteRange) => string;
}) {
  const pct = (m: number) => `${(Math.min(Math.max(m, 0), DAY) / DAY) * 100}%`;
  const width = ([s, e]: MinuteRange) => `${((Math.min(e, DAY) - Math.max(s, 0)) / DAY) * 100}%`;
  return (
    <div className={cn("relative h-5 overflow-hidden rounded bg-muted", className)}>
      {/* Faint 6-hour guides */}
      {[6, 12, 18].map((h) => (
        <div key={h} className="absolute inset-y-0 w-px bg-border" style={{ left: pct(h * 60) }} />
      ))}
      {work.map((r, i) => (
        <div
          key={`w${i}`}
          title={titleFor?.("work", r) ?? `${fromMinutes(r[0])}–${fromMinutes(r[1])}`}
          className={cn("absolute inset-y-0", WORK_BAR)}
          style={{ left: pct(r[0]), width: width(r) }}
        />
      ))}
      {/* The side borders cut a gap between a break and the work on either side of it. */}
      {breaks.map((r, i) => (
        <div
          key={`b${i}`}
          title={titleFor?.("break", r) ?? `${fromMinutes(r[0])}–${fromMinutes(r[1])}`}
          className={cn("absolute inset-y-0 border-x-2 border-background", BREAK_BAR)}
          style={{ left: pct(r[0]), width: width(r) }}
        />
      ))}
      {marker != null && marker >= 0 && marker <= DAY && (
        <div className="absolute inset-y-0 w-0.5 bg-destructive" style={{ left: pct(marker) }} />
      )}
    </div>
  );
}

/** Stands in for DayBar on a working day with no set hours. */
export function UntimedBar({ className }: { className?: string }) {
  const t = useT();
  return (
    <div className={cn("flex h-5 items-center rounded px-2 text-[11px] font-medium", UNTIMED_BAR, className)}>
      {t("workSchedule.noSetHours")}
    </div>
  );
}

/** 00 / 06 / 12 / 18 / 24 labels lined up with DayBar. */
export function HourAxis({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-4 text-[10px] text-muted-foreground tabular-nums", className)}>
      {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
        <span
          key={h}
          className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
          style={{ left: `${(h / 24) * 100}%` }}
        >
          {String(h).padStart(2, "0")}
        </span>
      ))}
    </div>
  );
}

export function BarLegend() {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span className={cn("inline-block h-3 w-5 rounded-sm", WORK_BAR)} />
        {t("workSchedule.legendWork")}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className={cn("inline-block h-3 w-5 rounded-sm", BREAK_BAR)} />
        {t("workSchedule.legendBreak")}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className={cn("inline-block h-3 w-5 rounded-sm", UNTIMED_BAR)} />
        {t("workSchedule.legendNoHours")}
      </span>
    </div>
  );
}

export const SELECT_CLASS =
  "h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50";

/** Timezone picker over TIMEZONE_CHOICES plus any `extra` zones (e.g. one already saved). */
export function ZoneSelect({
  value,
  onChange,
  extra = [],
  className,
  ariaLabel,
  disabled,
}: {
  value: string;
  onChange: (tz: string) => void;
  extra?: string[];
  className?: string;
  ariaLabel: string;
  disabled?: boolean;
}) {
  const zones = Array.from(new Set<string>([...TIMEZONE_CHOICES, ...extra, value]));
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      disabled={disabled}
      className={cn(SELECT_CLASS, className)}
    >
      {zones.map((tz) => (
        <option key={tz} value={tz}>
          {`${zoneCity(tz)} (${offsetLabel(tz)})`}
        </option>
      ))}
    </select>
  );
}

/** "7.5 h", with "–" for zero when `dashZero`. */
export function Hours({ value, dashZero, className }: { value: number; dashZero?: boolean; className?: string }) {
  const t = useT();
  if (dashZero && value <= 0) return <span className={cn("text-muted-foreground", className)}>{t("common.dash")}</span>;
  const rounded = Math.round(value * 10) / 10;
  return <span className={cn("tabular-nums", className)}>{t("workSchedule.hoursShort", { hours: rounded })}</span>;
}
