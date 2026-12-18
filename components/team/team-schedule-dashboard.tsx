"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUp, CalendarClock, Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { getTeamSchedules, type TeamScheduleEntry, type TeamSchedules } from "@/lib/actions/work-schedule";
import {
  DAY_KEYS,
  addDays,
  clockIn,
  fromMinutes,
  hoursOnDate,
  isValidTimeZone,
  monthDates,
  statusAt,
  toMinutes,
  todayIn,
  untimedOn,
  weekStart,
  zoneCity,
  type WorkSchedule,
} from "@/lib/work-schedule";
import { useVisiblePolling } from "@/lib/use-visible-polling";
import {
  BarLegend,
  DayBar,
  HourAxis,
  Hours,
  SELECT_CLASS,
  UNTIMED_BAR,
  UntimedBar,
  ZoneSelect,
  type MinuteRange,
} from "@/components/team/schedule-bits";
import { MiniStat } from "@/components/team/skill-progress";
import { StatusPill, rangesOnDate } from "@/components/team/staff-schedule-view";

type Show = "all" | "working" | "available";
type SortKey = "name" | "day" | "week" | "month" | "avg";
const POLL_MS = 60_000;
const SLOT = 30; // coverage resolution, minutes

function viewerZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && isValidTimeZone(tz) ? tz : "Asia/Singapore";
  } catch {
    return "Asia/Singapore";
  }
}

const within = (ranges: MinuteRange[], minute: number) => ranges.some(([s, e]) => minute >= s && minute < e);
const r1 = (n: number) => Math.round(n * 10) / 10;

interface Row {
  person: TeamScheduleEntry;
  schedule: WorkSchedule;
  work: MinuteRange[];
  breaks: MinuteRange[];
  day: number;
  /** Working that day, but with no set hours (so `day` is 0). */
  untimed: boolean;
  week: number[];
  weekUntimed: boolean[];
  weekTotal: number;
  month: number;
  /** Working days in the month, including days with no set hours. */
  monthDays: number;
  /** Days in the month with hours, for the per-day average. */
  monthTimedDays: number;
}

/** /team/schedule: who works when, plus hours per day / week / month. Every signed-in staff member. */
export function TeamScheduleDashboard() {
  const t = useT();
  const locale = useLocale();
  const [data, setData] = useState<TeamSchedules | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zone, setZone] = useState(viewerZone);
  const [date, setDate] = useState(() => todayIn(viewerZone()));
  const [time, setTime] = useState("");
  const [search, setSearch] = useState("");
  const [teamId, setTeamId] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "name", desc: false });
  const [now, setNow] = useState(() => Date.now());

  async function load() {
    const { data, error } = await getTeamSchedules();
    setError(error);
    if (data) setData(data);
  }
  useEffect(() => {
    getTeamSchedules().then(({ data, error }) => {
      setError(error);
      setData(data);
    });
  }, []);
  useVisiblePolling(load, POLL_MS, !!data);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const today = todayIn(zone, now);
  const isToday = date === today;
  // The time everything is checked against: the picked time, else "now" when looking at today.
  const marker = time ? toMinutes(time) : isToday ? toMinutes(clockIn(now, zone)) : null;
  const weekDates = useMemo(() => DAY_KEYS.map((_, i) => addDays(weekStart(date), i)), [date]);

  // Heavy part: every scheduled person's hours for the day, week and month, in the viewing zone.
  const allRows = useMemo<Row[]>(() => {
    if (!data) return [];
    const month = monthDates(date);
    return data.people
      .filter((p): p is TeamScheduleEntry & { schedule: WorkSchedule } => !!p.schedule)
      .map((person) => {
        const { schedule } = person;
        const { work, breaks } = rangesOnDate(schedule, date, zone);
        const week = weekDates.map((d) => hoursOnDate(schedule, d, zone));
        const monthHours = month.map((d) => hoursOnDate(schedule, d, zone));
        const day = work.reduce((s, [a, b]) => s + (b - a), 0) / 60;
        return {
          person,
          schedule,
          work,
          breaks,
          day,
          untimed: day === 0 && untimedOn(schedule, date),
          week,
          weekUntimed: weekDates.map((d, i) => week[i] === 0 && untimedOn(schedule, d)),
          weekTotal: week.reduce((a, b) => a + b, 0),
          month: monthHours.reduce((a, b) => a + b, 0),
          monthDays: monthHours.filter((h, i) => h > 0 || untimedOn(schedule, month[i])).length,
          monthTimedDays: monthHours.filter((h) => h > 0).length,
        };
      });
  }, [data, date, zone, weekDates]);

  const teamMembers = useMemo(() => {
    const team = data?.teams.find((tm) => tm.id === teamId);
    return team ? new Set(team.members) : null;
  }, [data, teamId]);

  const matchesPerson = useCallback(
    (p: TeamScheduleEntry) => {
      const q = search.trim().toLowerCase();
      if (q && !p.username.toLowerCase().includes(q) && !(p.job_role ?? "").toLowerCase().includes(q)) return false;
      return !teamMembers || teamMembers.has(p.username);
    },
    [search, teamMembers],
  );

  const rows = useMemo(() => {
    const filtered = allRows.filter((r) => {
      if (!matchesPerson(r.person)) return false;
      if (show === "working") return r.day > 0 || r.untimed;
      if (show === "available") return marker != null && within(r.work, marker);
      return true;
    });
    const value = (r: Row): number | string =>
      sort.key === "name"
        ? r.person.username
        : sort.key === "day"
          ? r.day
          : sort.key === "week"
            ? r.weekTotal
            : sort.key === "month"
              ? r.month
              : r.monthTimedDays
                ? r.month / r.monthTimedDays
                : 0;
    return [...filtered].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      const cmp = typeof va === "string" ? va.localeCompare(vb as string) : va - (vb as number);
      return (sort.desc ? -cmp : cmp) || a.person.username.localeCompare(b.person.username);
    });
  }, [allRows, matchesPerson, show, marker, sort]);

  const notSet = useMemo(
    () => (data?.people ?? []).filter((p) => !p.schedule && matchesPerson(p)),
    [data, matchesPerson],
  );

  const coverage = useMemo(() => {
    const slots = Array.from({ length: (24 * 60) / SLOT }, (_, i) => {
      const mid = i * SLOT + SLOT / 2;
      return rows.filter((r) => within(r.work, mid)).length;
    });
    return { slots, peak: Math.max(0, ...slots) };
  }, [rows]);

  const totals = useMemo(
    () => ({
      day: rows.reduce((s, r) => s + r.day, 0),
      week: weekDates.map((_, i) => rows.reduce((s, r) => s + r.week[i], 0)),
      weekTotal: rows.reduce((s, r) => s + r.weekTotal, 0),
      month: rows.reduce((s, r) => s + r.month, 0),
      working: rows.filter((r) => r.day > 0 || r.untimed).length,
      available: marker == null ? null : rows.filter((r) => within(r.work, marker)).length,
    }),
    [rows, weekDates, marker],
  );

  const markerLabel = marker == null ? "" : fromMinutes(marker);
  const dateLabel = formatDate(locale, date, { weekday: "short", day: "numeric", month: "short" });
  const monthLabel = formatDate(locale, date, { month: "long", year: "numeric" });
  const scheduledZones = Array.from(new Set(allRows.map((r) => r.schedule.timezone)));

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key !== "name" }));
  }

  function sortHeader(k: SortKey, children: React.ReactNode, className?: string) {
    const active = sort.key === k;
    return (
      <th className={cn("px-3 py-2.5 font-medium text-muted-foreground", className)}>
        <button
          type="button"
          onClick={() => toggleSort(k)}
          className={cn("inline-flex items-center gap-1 hover:text-foreground", active && "text-foreground")}
        >
          {children}
          {active && (sort.desc ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />)}
        </button>
      </th>
    );
  }

  const personLink = (p: TeamScheduleEntry) => (
    <Link
      href={`/team/${encodeURIComponent(p.username)}?tab=schedule`}
      className="font-medium underline-offset-4 hover:text-primary hover:underline"
    >
      {p.username}
      {data?.me === p.username && <span className="ml-1 text-xs font-normal text-muted-foreground">{t("teamSchedule.you")}</span>}
    </Link>
  );

  return (
    <>
      <PageHeader
        icon={CalendarClock}
        guidePath="/team/schedule"
        title={t("teamSchedule.title")}
        description={t("teamSchedule.description")}
      />

      <div className="space-y-6 p-6 md:p-8">
        <Link href="/team" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          {t("team.backToTeam")}
        </Link>

        {/* Filters */}
        <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-muted/30 p-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t("teamSchedule.date")}</p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" onClick={() => setDate(addDays(date, -1))} aria-label={t("teamSchedule.prevDay")}>
                <ChevronLeft />
              </Button>
              <Input
                type="date"
                value={date}
                onChange={(e) => e.target.value && setDate(e.target.value)}
                aria-label={t("teamSchedule.date")}
                className="h-9 w-40"
              />
              <Button variant="outline" size="icon" onClick={() => setDate(addDays(date, 1))} aria-label={t("teamSchedule.nextDay")}>
                <ChevronRight />
              </Button>
              {!isToday && (
                <Button variant="ghost" size="sm" onClick={() => setDate(today)}>
                  {t("teamSchedule.today")}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t("teamSchedule.availableAt")}</p>
            <div className="flex items-center gap-1">
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                aria-label={t("teamSchedule.availableAt")}
                className="h-9 w-32"
              />
              {time && (
                <Button variant="ghost" size="icon" onClick={() => setTime("")} aria-label={t("teamSchedule.clearTime")}>
                  <X />
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t("teamSchedule.showTimesIn")}</p>
            <ZoneSelect value={zone} onChange={setZone} extra={scheduledZones} ariaLabel={t("teamSchedule.showTimesIn")} />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t("teamSchedule.team")}</p>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              aria-label={t("teamSchedule.team")}
              className={SELECT_CLASS}
            >
              <option value="">{t("teamSchedule.allTeams")}</option>
              {data?.teams.map((tm) => (
                <option key={tm.id} value={tm.id}>
                  {tm.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-48 flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t("teamSchedule.name")}</p>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("teamSchedule.searchPlaceholder")}
                className="h-9 pl-8"
              />
            </div>
          </div>

          <SegmentedControl<Show>
            value={show}
            onValueChange={setShow}
            options={[
              { value: "all", label: t("teamSchedule.show.all") },
              { value: "working", label: t("teamSchedule.show.working") },
              { value: "available", label: t("teamSchedule.show.available"), disabled: marker == null },
            ]}
          />
        </div>

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
        )}

        {!data ? (
          <div className="space-y-4">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        ) : (
          <>
            {/* Headline numbers */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <MiniStat
                label={t("teamSchedule.stats.scheduled")}
                value={`${allRows.length} / ${data.people.length}`}
                hint={t("teamSchedule.stats.notSetCount", { count: data.people.length - allRows.length })}
              />
              <MiniStat label={t("teamSchedule.stats.working", { date: dateLabel })} value={totals.working} />
              <MiniStat
                label={
                  marker == null
                    ? t("teamSchedule.stats.availableNone")
                    : time
                      ? t("teamSchedule.stats.availableAt", { time: markerLabel })
                      : t("teamSchedule.stats.availableNow")
                }
                value={totals.available ?? t("common.dash")}
                tone="text-emerald-600 dark:text-emerald-400"
              />
              <MiniStat label={t("teamSchedule.stats.dayHours")} value={t("workSchedule.hoursShort", { hours: r1(totals.day) })} hint={dateLabel} />
              <MiniStat
                label={t("teamSchedule.stats.weekHours")}
                value={t("workSchedule.hoursShort", { hours: r1(totals.weekTotal) })}
                hint={t("teamSchedule.weekOf", { date: formatDate(locale, weekDates[0], { day: "numeric", month: "short" }) })}
              />
              <MiniStat label={t("teamSchedule.stats.monthHours")} value={t("workSchedule.hoursShort", { hours: r1(totals.month) })} hint={monthLabel} />
            </div>

            {/* Day timeline */}
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>{t("teamSchedule.timelineTitle", { date: formatDate(locale, date, { dateStyle: "full" }) })}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">{t("workSchedule.shownIn", { zone: zoneCity(zone) })}</p>
                </div>
                <BarLegend />
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="grid grid-cols-[minmax(7rem,11rem)_1fr_3.5rem] items-end gap-3">
                  <p className="text-xs text-muted-foreground">
                    {t("teamSchedule.coverage")}
                    {coverage.peak > 0 && <span className="block text-[11px]">{t("teamSchedule.peak", { count: coverage.peak })}</span>}
                  </p>
                  <div className="relative flex h-12 items-end gap-px">
                    {coverage.slots.map((n, i) => (
                      <div
                        key={i}
                        title={t("teamSchedule.coverageSlot", {
                          from: fromMinutes(i * SLOT),
                          to: fromMinutes((i + 1) * SLOT),
                          count: n,
                        })}
                        className="flex-1 rounded-t-sm bg-primary/60"
                        style={{ height: coverage.peak ? `${(n / coverage.peak) * 100}%` : 0, minHeight: n ? 2 : 0 }}
                      />
                    ))}
                    {marker != null && (
                      <div className="absolute inset-y-0 w-0.5 bg-destructive" style={{ left: `${(marker / 1440) * 100}%` }} />
                    )}
                  </div>
                  <span />
                </div>
                <div className="grid grid-cols-[minmax(7rem,11rem)_1fr_3.5rem] gap-3">
                  <span />
                  <HourAxis />
                  <span />
                </div>

                {rows.length === 0 && (show !== "all" || notSet.length === 0) && (
                  <p className="py-6 text-center text-sm text-muted-foreground">{t("teamSchedule.noMatch")}</p>
                )}
                {rows.map((r) => (
                  <div key={r.person.username} className="grid grid-cols-[minmax(7rem,11rem)_1fr_3.5rem] items-center gap-3 rounded px-0 py-1 hover:bg-muted/40">
                    <div className="min-w-0 text-sm">
                      <div className="truncate">{personLink(r.person)}</div>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        {isToday && !time ? (
                          <StatusPill status={statusAt(r.schedule, now)} />
                        ) : (
                          <span className="truncate">{r.person.job_role ?? zoneCity(r.schedule.timezone)}</span>
                        )}
                      </div>
                    </div>
                    {r.untimed ? (
                      <UntimedBar className="h-6" />
                    ) : (
                      <DayBar
                        work={r.work}
                        breaks={r.breaks}
                        marker={marker}
                        className="h-6"
                        titleFor={(kind, [s, e]) =>
                          `${r.person.username} · ${kind === "work" ? t("workSchedule.legendWork") : t("workSchedule.legendBreak")} ${fromMinutes(s)}–${fromMinutes(e)}`
                        }
                      />
                    )}
                    <Hours value={r.day} dashZero className="text-right text-sm" />
                  </div>
                ))}
                {show === "all" &&
                  notSet.map((p) => (
                    <div key={p.username} className="grid grid-cols-[minmax(7rem,11rem)_1fr_3.5rem] items-center gap-3 py-1 opacity-70">
                      <div className="truncate text-sm">{personLink(p)}</div>
                      <div className="flex h-6 items-center rounded border border-dashed border-border px-2 text-[11px] text-muted-foreground">
                        {t("teamSchedule.noSchedule")}
                      </div>
                      <span />
                    </div>
                  ))}
              </CardContent>
            </Card>

            {/* Week grid */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t("teamSchedule.weekTitle", {
                    from: formatDate(locale, weekDates[0], { day: "numeric", month: "short" }),
                    to: formatDate(locale, weekDates[6], { day: "numeric", month: "short", year: "numeric" }),
                  })}
                </CardTitle>
                <p className="text-xs text-muted-foreground">{t("teamSchedule.weekHint")}</p>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full min-w-[40rem] text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">{t("teamSchedule.name")}</th>
                      {weekDates.map((d, i) => (
                        <th key={d} className="px-1 py-1 text-center">
                          <button
                            type="button"
                            onClick={() => setDate(d)}
                            className={cn(
                              "w-full rounded-md px-2 py-1 font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                              d === date && "bg-primary/10 text-primary",
                            )}
                          >
                            {t(`workSchedule.daysShort.${DAY_KEYS[i]}`)}
                            <span className="block text-[11px] font-normal">{formatDate(locale, d, { day: "numeric", month: "short" })}</span>
                          </button>
                        </th>
                      ))}
                      <th className="px-3 py-2 text-right font-medium text-muted-foreground">{t("teamSchedule.total")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.person.username} className="border-b border-border last:border-0">
                        <td className="px-3 py-2">{personLink(r.person)}</td>
                        {r.week.map((h, i) => (
                          <td key={i} className={cn("px-1 py-1 text-center", weekDates[i] === date && "bg-primary/5")}>
                            {r.weekUntimed[i] ? (
                              <span
                                title={t("workSchedule.noSetHours")}
                                aria-label={t("workSchedule.noSetHours")}
                                className={cn("inline-flex min-w-12 justify-center rounded px-1.5 py-0.5", UNTIMED_BAR)}
                              >
                                <Check className="size-3.5" />
                              </span>
                            ) : (
                              <span
                                className={cn(
                                  "inline-block min-w-12 rounded px-1.5 py-0.5 text-xs tabular-nums",
                                  h <= 0
                                    ? "text-muted-foreground"
                                    : h >= 8
                                      ? "bg-emerald-500/25 text-emerald-800 dark:text-emerald-300"
                                      : h >= 4
                                        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                                        : "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
                                )}
                              >
                                {h > 0 ? r1(h) : t("common.dash")}
                              </span>
                            )}
                          </td>
                        ))}
                        <td className="px-3 py-2 text-right font-semibold">
                          <Hours value={r.weekTotal} />
                        </td>
                      </tr>
                    ))}
                    {rows.length > 0 && (
                      <tr className="border-t-2 border-border bg-muted/40 font-semibold">
                        <td className="px-3 py-2">{t("teamSchedule.total")}</td>
                        {totals.week.map((h, i) => (
                          <td key={i} className="px-1 py-2 text-center text-xs tabular-nums">
                            {r1(h)}
                          </td>
                        ))}
                        <td className="px-3 py-2 text-right">
                          <Hours value={totals.weekTotal} />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Hours breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>{t("teamSchedule.breakdownTitle")}</CardTitle>
                <p className="text-xs text-muted-foreground">{t("teamSchedule.breakdownHint")}</p>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full min-w-[40rem] text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      {sortHeader("name", t("teamSchedule.name"))}
                      <th className="px-3 py-2.5 font-medium text-muted-foreground">{t("teamSchedule.timezone")}</th>
                      {sortHeader("day", t("teamSchedule.colDay", { date: dateLabel }), "text-right")}
                      {sortHeader("week", t("teamSchedule.colWeek"), "text-right")}
                      {sortHeader("month", t("teamSchedule.colMonth", { month: monthLabel }), "text-right")}
                      <th className="px-3 py-2.5 text-right font-medium text-muted-foreground">{t("teamSchedule.colDays")}</th>
                      {sortHeader("avg", t("teamSchedule.colAvg"), "text-right")}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.person.username} className="border-b border-border last:border-0">
                        <td className="px-3 py-2">{personLink(r.person)}</td>
                        <td className="px-3 py-2 text-muted-foreground">{zoneCity(r.schedule.timezone)}</td>
                        <td className="px-3 py-2 text-right"><Hours value={r.day} dashZero /></td>
                        <td className="px-3 py-2 text-right"><Hours value={r.weekTotal} dashZero /></td>
                        <td className="px-3 py-2 text-right"><Hours value={r.month} dashZero /></td>
                        <td className="px-3 py-2 text-right tabular-nums">{r.monthDays}</td>
                        <td className="px-3 py-2 text-right">
                          <Hours value={r.monthTimedDays ? r.month / r.monthTimedDays : 0} dashZero />
                        </td>
                      </tr>
                    ))}
                    {rows.length > 0 ? (
                      <tr className="border-t-2 border-border bg-muted/40 font-semibold">
                        <td className="px-3 py-2">{t("teamSchedule.totalPeople", { count: rows.length })}</td>
                        <td />
                        <td className="px-3 py-2 text-right"><Hours value={totals.day} /></td>
                        <td className="px-3 py-2 text-right"><Hours value={totals.weekTotal} /></td>
                        <td className="px-3 py-2 text-right"><Hours value={totals.month} /></td>
                        <td />
                        <td />
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">{t("teamSchedule.noMatch")}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
                {notSet.length > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {t("teamSchedule.notSetList", { names: notSet.map((p) => p.username).join(", ") })}
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
