// Work schedules: types, validation and the hour/timezone maths shared by the Settings editor,
// the /team/<username> Work Schedule tab and the /team/schedule dashboard.
// Plain module (not "use server"), so client components can import the constants.
import { z } from "zod";

/** Monday first, matching the `days` array order. Labels are `workSchedule.days.<key>`. */
export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export const MAX_BREAKS = 6;
export const BREAK_LABEL_MAX = 40;
export const DEFAULT_TIMEZONE = "Asia/Singapore";
const DAY_MINUTES = 24 * 60;
const HOUR_MS = 3_600_000;

/** Offered in the timezone pickers. A saved zone not in this list is still shown and kept. */
export const TIMEZONE_CHOICES = [
  "Asia/Singapore",
  "Asia/Kuala_Lumpur",
  "Asia/Manila",
  "Asia/Shanghai",
  "Asia/Hong_Kong",
  "Asia/Tokyo",
  "Asia/Jakarta",
  "Asia/Kolkata",
  "Australia/Sydney",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "America/New_York",
  "America/Toronto",
  "America/Chicago",
  "America/Mexico_City",
  "America/Denver",
  "America/Los_Angeles",
] as const;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const breakSchema = z.object({
  start: z.string().regex(TIME),
  end: z.string().regex(TIME),
  label: z.string().trim().max(BREAK_LABEL_MAX),
});
const daySchema = z.object({
  working: z.boolean(),
  // false = working that day, but no set hours (start/end/breaks are kept, just not used).
  // Rows saved before this existed have no key and read as true.
  hasHours: z.boolean().default(true),
  start: z.string().regex(TIME),
  end: z.string().regex(TIME),
  breaks: z.array(breakSchema).max(MAX_BREAKS),
});
export const workScheduleSchema = z.object({
  timezone: z.string().max(64).refine(isValidTimeZone),
  days: z.array(daySchema).length(7),
});

export type ScheduleBreak = z.infer<typeof breakSchema>;
export type DaySchedule = z.infer<typeof daySchema>;
export type WorkScheduleInput = z.infer<typeof workScheduleSchema>;
export interface WorkSchedule extends WorkScheduleInput {
  updatedAt: string | null;
}

/** What a new schedule starts as in the editor: Mon–Fri 9–6 with an hour's lunch. Not saved until Save. */
export function defaultSchedule(timezone: string = DEFAULT_TIMEZONE): WorkScheduleInput {
  return {
    timezone,
    days: DAY_KEYS.map((_, i) => ({
      working: i < 5,
      hasHours: true,
      start: "09:00",
      end: "18:00",
      breaks: i < 5 ? [{ start: "12:00", end: "13:00", label: "" }] : [],
    })),
  };
}

/** Lenient read of a stored row: anything malformed falls back to the default for that part. */
export function parseStoredSchedule(row: { timezone: unknown; days: unknown; updated_at?: unknown }): WorkSchedule {
  const fallback = defaultSchedule();
  const tz = typeof row.timezone === "string" && isValidTimeZone(row.timezone) ? row.timezone : DEFAULT_TIMEZONE;
  const days = Array.isArray(row.days) && row.days.length === 7
    ? row.days.map((d, i) => {
        const parsed = daySchema.safeParse(d);
        return parsed.success ? parsed.data : { ...fallback.days[i], working: false };
      })
    : fallback.days.map((d) => ({ ...d, working: false }));
  return { timezone: tz, days, updatedAt: typeof row.updated_at === "string" ? row.updated_at : null };
}

// ── Minutes within one day ────────────────────────────────────────────────────

export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** "HH:MM" for minutes since midnight (wraps past 24h). */
export function fromMinutes(minutes: number): string {
  const m = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

type Range = [number, number];

/** The shift as minutes from that day's midnight. end <= start means it ends the next day. */
export function shiftRange(day: Pick<DaySchedule, "start" | "end">): Range {
  const s = toMinutes(day.start);
  let e = toMinutes(day.end);
  if (e <= s) e += DAY_MINUTES;
  return [s, e];
}

export function isOvernight(day: Pick<DaySchedule, "start" | "end">): boolean {
  return toMinutes(day.end) <= toMinutes(day.start);
}

/** A break placed on the shift's own timeline: a time before the shift start means after midnight. */
function breakRange(shift: Range, b: ScheduleBreak): Range {
  let s = toMinutes(b.start);
  if (s < shift[0]) s += DAY_MINUTES;
  let e = toMinutes(b.end);
  while (e <= s) e += DAY_MINUTES;
  return [s, e];
}

function mergeRanges(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
}

/** A working day with no set hours: it counts as a working day but adds no hours. */
export function isUntimedWorkDay(day: Pick<DaySchedule, "working" | "hasHours">): boolean {
  return day.working && !day.hasHours;
}

/** Working time and break time for one day, as minutes from its midnight (may run past 1440). */
export function daySegments(day: DaySchedule): { work: Range[]; breaks: Range[] } {
  if (!day.working || !day.hasHours) return { work: [], breaks: [] };
  const shift = shiftRange(day);
  const breaks = mergeRanges(
    day.breaks
      .map((b) => breakRange(shift, b))
      .map(([s, e]): Range => [Math.max(s, shift[0]), Math.min(e, shift[1])])
      .filter(([s, e]) => e > s),
  );
  const work: Range[] = [];
  let cursor = shift[0];
  for (const [s, e] of breaks) {
    if (s > cursor) work.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  if (cursor < shift[1]) work.push([cursor, shift[1]]);
  return { work, breaks };
}

export function dayMinutes(day: DaySchedule): number {
  return daySegments(day).work.reduce((sum, [s, e]) => sum + (e - s), 0);
}

export function dayBreakMinutes(day: DaySchedule): number {
  return daySegments(day).breaks.reduce((sum, [s, e]) => sum + (e - s), 0);
}

export function weekMinutes(schedule: Pick<WorkScheduleInput, "days">): number {
  return schedule.days.reduce((sum, d) => sum + dayMinutes(d), 0);
}

/** Hours with at most one decimal, e.g. 7.5. */
export function roundHours(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10;
}

export type ScheduleIssue = "sameStartEnd" | "breakOutside" | "breakEmpty" | "breaksOverlap";

/** Problems that block saving, per day (null = fine). Also enforced by saveMyWorkSchedule. */
export function dayIssue(day: DaySchedule): ScheduleIssue | null {
  if (!day.working || !day.hasHours) return null;
  if (day.start === day.end) return "sameStartEnd";
  const shift = shiftRange(day);
  const ranges: Range[] = [];
  for (const b of day.breaks) {
    if (b.start === b.end) return "breakEmpty";
    const r = breakRange(shift, b);
    if (r[0] < shift[0] || r[1] > shift[1]) return "breakOutside";
    ranges.push(r);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) if (ranges[i][0] < ranges[i - 1][1]) return "breaksOverlap";
  return null;
}

// ── Calendar dates and timezones ──────────────────────────────────────────────

const partsFormatters = new Map<string, Intl.DateTimeFormat>();
function partsFormatter(tz: string): Intl.DateTimeFormat {
  let f = partsFormatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    partsFormatters.set(tz, f);
  }
  return f;
}

function zonedParts(ms: number, tz: string) {
  const p: Record<string, number> = {};
  for (const part of partsFormatter(tz).formatToParts(new Date(ms))) {
    if (part.type !== "literal") p[part.type] = Number(part.value);
  }
  return p as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** The zone's UTC offset at that instant, in ms (SGT = +8h). */
function offsetMs(ms: number, tz: string): number {
  const p = zonedParts(ms, tz);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

/** The instant that is `minutes` after midnight of `date` ("YYYY-MM-DD") in `tz`. Minutes may pass 1440. */
export function zonedToUtc(date: string, minutes: number, tz: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, 0, minutes);
  const first = wall - offsetMs(wall, tz);
  return wall - offsetMs(first, tz);
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** 0 = Monday … 6 = Sunday, the index into `days`. */
export function weekdayIndex(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** The Monday on or before `date`. */
export function weekStart(date: string): string {
  return addDays(date, -weekdayIndex(date));
}

/** Every date of `date`'s calendar month. */
export function monthDates(date: string): string[] {
  const [y, m] = date.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${y}-${String(m).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
}

/** Today's date in `tz`. */
export function todayIn(tz: string, now = Date.now()): string {
  const p = zonedParts(now, tz);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** "HH:MM" wall-clock time of an instant in `tz`. */
export function clockIn(ms: number, tz: string): string {
  const p = zonedParts(ms, tz);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

/** Short offset label, e.g. "GMT+8". */
export function offsetLabel(tz: string, at = Date.now()): string {
  const mins = Math.round(offsetMs(at, tz) / 60000);
  const sign = mins >= 0 ? "+" : "-";
  const abs = Math.abs(mins);
  return `GMT${sign}${Math.floor(abs / 60)}${abs % 60 ? `:${String(abs % 60).padStart(2, "0")}` : ""}`;
}

/** "Asia/Kuala_Lumpur" → "Kuala Lumpur". */
export function zoneCity(tz: string): string {
  return (tz.split("/").pop() ?? tz).replace(/_/g, " ");
}

// ── A schedule placed on real time ────────────────────────────────────────────

export type Interval = { start: number; end: number; kind: "work" | "break" };

/**
 * Work and break intervals (UTC ms) that overlap [from, to). Looks at the person's own dates from
 * two days before `anchorDate` to one after, so overnight shifts and far-apart zones are covered.
 */
export function intervalsBetween(schedule: WorkScheduleInput, anchorDate: string, from: number, to: number): Interval[] {
  const out: Interval[] = [];
  for (let offset = -2; offset <= 1; offset++) {
    const local = addDays(anchorDate, offset);
    const { work, breaks } = daySegments(schedule.days[weekdayIndex(local)]);
    for (const [kind, ranges] of [["work", work], ["break", breaks]] as const) {
      for (const [s, e] of ranges) {
        const start = Math.max(from, zonedToUtc(local, s, schedule.timezone));
        const end = Math.min(to, zonedToUtc(local, e, schedule.timezone));
        if (end > start) out.push({ start, end, kind });
      }
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

/** [start, end) of `date` in `tz`, as UTC ms. */
export function dayWindow(date: string, tz: string): [number, number] {
  return [zonedToUtc(date, 0, tz), zonedToUtc(addDays(date, 1), 0, tz)];
}

/** Working hours that fall on `date` as seen from `viewTz`. */
export function hoursOnDate(schedule: WorkScheduleInput, date: string, viewTz: string): number {
  const [from, to] = dayWindow(date, viewTz);
  return intervalsBetween(schedule, date, from, to)
    .filter((i) => i.kind === "work")
    .reduce((sum, i) => sum + (i.end - i.start) / HOUR_MS, 0);
}

/**
 * Whether `date` is a working day with no set hours. Such a day has no times to convert between
 * zones, so it is matched by calendar date.
 */
export function untimedOn(schedule: Pick<WorkScheduleInput, "days">, date: string): boolean {
  return isUntimedWorkDay(schedule.days[weekdayIndex(date)]);
}

/** "workingDay" = today is a working day with no set hours, so "now" can't be more precise. */
export type ScheduleStatus = "working" | "break" | "workingDay" | "off";

/** What the person is doing at instant `at`. */
export function statusAt(schedule: WorkScheduleInput, at: number): ScheduleStatus {
  const date = todayIn(schedule.timezone, at);
  const hit = intervalsBetween(schedule, date, at, at + 1)[0];
  if (hit) return hit.kind === "work" ? "working" : "break";
  return untimedOn(schedule, date) ? "workingDay" : "off";
}
