"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { getWorkSchedule } from "@/lib/actions/work-schedule";
import { getCurrentUser } from "@/lib/actions/staff";
import {
  DAY_KEYS,
  addDays,
  clockIn,
  daySegments,
  dayWindow,
  fromMinutes,
  hoursOnDate,
  intervalsBetween,
  isValidTimeZone,
  monthDates,
  statusAt,
  todayIn,
  untimedOn,
  weekStart,
  zoneCity,
  type ScheduleStatus,
  type WorkSchedule,
} from "@/lib/work-schedule";
import {
  BREAK_CHIP,
  BarLegend,
  DayBar,
  HourAxis,
  Hours,
  UntimedBar,
  WORK_CHIP,
  type MinuteRange,
} from "@/components/team/schedule-bits";
import { MiniStat } from "@/components/team/skill-progress";

type Zone = "theirs" | "mine";

export const STATUS_STYLE: Record<ScheduleStatus, string> = {
  working: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  break: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  workingDay: "border border-dashed border-emerald-500/50 text-emerald-700 dark:text-emerald-400",
  off: "bg-muted text-muted-foreground",
};

const STATUS_DOT: Record<ScheduleStatus, string> = {
  working: "bg-emerald-500",
  break: "bg-amber-500",
  workingDay: "bg-emerald-500/50",
  off: "bg-muted-foreground/50",
};

export function StatusPill({ status }: { status: ScheduleStatus }) {
  const t = useT();
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_STYLE[status])}>
      <span className={cn("size-1.5 rounded-full", STATUS_DOT[status])} />
      {t(`workSchedule.status.${status}`)}
    </span>
  );
}

function viewerZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && isValidTimeZone(tz) ? tz : "Asia/Singapore";
  } catch {
    return "Asia/Singapore";
  }
}

/** One date's work/break ranges as minutes from that date's midnight in `tz`. */
export function rangesOnDate(schedule: WorkSchedule, date: string, tz: string) {
  const [from, to] = dayWindow(date, tz);
  const work: MinuteRange[] = [];
  const breaks: MinuteRange[] = [];
  for (const i of intervalsBetween(schedule, date, from, to)) {
    const r: MinuteRange = [Math.round((i.start - from) / 60000), Math.round((i.end - from) / 60000)];
    (i.kind === "work" ? work : breaks).push(r);
  }
  return { work, breaks };
}

/** /team/<username> → Work Schedule. Everyone can view; only the person edits it, in Profile settings. */
export function StaffScheduleView({ username }: { username: string }) {
  const t = useT();
  const locale = useLocale();
  const [schedule, setSchedule] = useState<WorkSchedule | null>(null);
  const [isMine, setIsMine] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [zoneMode, setZoneMode] = useState<Zone>("theirs");
  const [now, setNow] = useState(() => Date.now());
  const [myZone] = useState(viewerZone);

  useEffect(() => {
    Promise.all([getWorkSchedule(username), getCurrentUser()]).then(([res, me]) => {
      setError(res.error);
      setSchedule(res.data);
      setIsMine(me?.username === username);
      setIsLoading(false);
    });
  }, [username]);

  // Keep "working now" and the time marker current.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const zone = schedule && zoneMode === "mine" ? myZone : (schedule?.timezone ?? myZone);
  const view = useMemo(() => {
    if (!schedule) return null;
    const today = todayIn(zone, now);
    const monday = weekStart(today);
    const days = DAY_KEYS.map((key, i) => {
      const date = addDays(monday, i);
      const ranges = rangesOnDate(schedule, date, zone);
      const hours = ranges.work.reduce((s, [a, b]) => s + (b - a), 0) / 60;
      const breakHours = ranges.breaks.reduce((s, [a, b]) => s + (b - a), 0) / 60;
      const untimed = hours === 0 && untimedOn(schedule, date);
      return { key, date, ...ranges, hours, breakHours, untimed, isToday: date === today };
    });
    const week = days.reduce((s, d) => s + d.hours, 0);
    const timedDays = days.filter((d) => d.hours > 0).length;
    const untimedDays = days.filter((d) => d.untimed).length;
    const workingDays = timedDays + untimedDays;
    const month = monthDates(today).reduce((s, d) => s + hoursOnDate(schedule, d, zone), 0);
    const [h, m] = clockIn(now, zone).split(":").map(Number);
    return { today, days, week, workingDays, timedDays, untimedDays, month, marker: h * 60 + m, status: statusAt(schedule, now) };
  }, [schedule, zone, now]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
    );
  }
  if (!schedule || !view) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <CalendarClock className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {isMine ? t("workSchedule.notSetMine") : t("workSchedule.notSet", { username })}
          </p>
          {isMine && (
            <Link href="/settings" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              {t("workSchedule.setMine")}
            </Link>
          )}
        </CardContent>
      </Card>
    );
  }

  const sameZone = schedule.timezone === myZone;
  const template = zoneMode === "theirs" || sameZone;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="col-span-2 rounded-lg border border-border px-3 py-2.5 md:col-span-1">
          <p className="text-xs font-medium text-muted-foreground">{t("workSchedule.rightNow")}</p>
          <div className="mt-1">
            <StatusPill status={view.status} />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {t("workSchedule.localTime", { time: clockIn(now, schedule.timezone), zone: zoneCity(schedule.timezone) })}
          </p>
        </div>
        <MiniStat
          label={t("workSchedule.perWeek")}
          value={t("workSchedule.hoursShort", { hours: Math.round(view.week * 10) / 10 })}
          hint={
            t("workSchedule.workingDaysCount", { count: view.workingDays }) +
            (view.untimedDays ? ` · ${t("workSchedule.untimedNote", { count: view.untimedDays })}` : "")
          }
        />
        {/* Days without set hours add no hours, so they'd only drag the average down. */}
        <MiniStat
          label={t("workSchedule.avgPerDay")}
          value={t("workSchedule.hoursShort", { hours: view.timedDays ? Math.round((view.week / view.timedDays) * 10) / 10 : 0 })}
        />
        <MiniStat
          label={t("workSchedule.thisMonth")}
          value={t("workSchedule.hoursShort", { hours: Math.round(view.month * 10) / 10 })}
          hint={formatDate(locale, view.today, { month: "long", year: "numeric" })}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{t("workSchedule.weeklyHours")}</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("workSchedule.shownIn", { zone: zoneCity(zone) })}
              {schedule.updatedAt &&
                ` · ${t("workSchedule.lastUpdated", { date: formatDate(locale, schedule.updatedAt) })}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!sameZone && (
              <SegmentedControl<Zone>
                value={zoneMode}
                onValueChange={setZoneMode}
                options={[
                  { value: "theirs", label: t("workSchedule.theirTime", { zone: zoneCity(schedule.timezone) }) },
                  { value: "mine", label: t("workSchedule.myTime", { zone: zoneCity(myZone) }) },
                ]}
              />
            )}
            {isMine && (
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-sm hover:bg-muted"
              >
                <Pencil className="size-3.5" />
                {t("workSchedule.editMine")}
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-1">
          <div className="hidden grid-cols-[8rem_1fr_4rem] gap-3 md:grid">
            <span />
            <HourAxis />
            <span />
          </div>
          {view.days.map((d, i) => {
            const day = schedule.days[i];
            // Green work / amber break chips: their own template times, or the spans converted to my zone.
            const workChips = template ? daySegments(day).work : d.work;
            const showTemplateBreaks = template && day.working && day.hasHours;
            const off = d.hours === 0 && !d.untimed;
            return (
              <div
                key={d.key}
                className={cn(
                  "grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 rounded-md px-2 py-2 md:grid-cols-[8rem_1fr_4rem]",
                  d.isToday && "bg-primary/5 ring-1 ring-primary/20",
                )}
              >
                <div className="text-sm">
                  <span className={cn("font-medium", off && "text-muted-foreground")}>
                    {t(`workSchedule.days.${d.key}`)}
                  </span>
                  {d.isToday && <span className="ml-1.5 text-[11px] text-primary">{t("workSchedule.today")}</span>}
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {d.untimed
                      ? t("workSchedule.noSetHoursShort")
                      : template
                        ? day.working
                          ? `${day.start}–${day.end}${day.end <= day.start ? ` ${t("workSchedule.nextDay")}` : ""}`
                          : t("workSchedule.dayOff")
                        : d.work.length
                          ? `${fromMinutes(d.work[0][0])}–${fromMinutes(d.work[d.work.length - 1][1])}`
                          : t("workSchedule.dayOff")}
                  </p>
                </div>
                <div className="text-right md:order-last">
                  <Hours value={d.hours} dashZero className="text-sm font-medium" />
                  {d.breakHours > 0 && (
                    <p className="text-[11px] tabular-nums text-amber-700 dark:text-amber-400">
                      {t("workSchedule.breakShort", { hours: Math.round(d.breakHours * 10) / 10 })}
                    </p>
                  )}
                </div>
                <div className="col-span-2 space-y-1 md:col-span-1">
                  {d.untimed ? (
                    <UntimedBar />
                  ) : (
                    <DayBar work={d.work} breaks={d.breaks} marker={d.isToday ? view.marker : null} />
                  )}
                  {(workChips.length > 0 || (showTemplateBreaks ? day.breaks.length > 0 : !template && d.breaks.length > 0)) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {workChips.map(([s, e], wi) => (
                        <span key={`w${wi}`} className={WORK_CHIP}>
                          {`${fromMinutes(s)}–${fromMinutes(e)}`}
                        </span>
                      ))}
                      {showTemplateBreaks
                        ? day.breaks.map((b, bi) => (
                            <span key={`b${bi}`} className={BREAK_CHIP}>
                              {`${b.start}–${b.end}`}
                              {b.label && ` · ${b.label}`}
                            </span>
                          ))
                        : !template &&
                          d.breaks.map(([s, e], bi) => (
                            <span key={`b${bi}`} className={BREAK_CHIP}>
                              {`${fromMinutes(s)}–${fromMinutes(e)}`}
                            </span>
                          ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <BarLegend />
            <span className="text-sm font-semibold tabular-nums">
              {t("workSchedule.weeklyTotal", { hours: Math.round(view.week * 10) / 10 })}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
