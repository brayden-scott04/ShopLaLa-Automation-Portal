"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Copy, Plus, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { getMyWorkSchedule, saveMyWorkSchedule } from "@/lib/actions/work-schedule";
import {
  DAY_KEYS,
  BREAK_LABEL_MAX,
  MAX_BREAKS,
  dayBreakMinutes,
  dayIssue,
  dayMinutes,
  daySegments,
  defaultSchedule,
  fromMinutes,
  isOvernight,
  isUntimedWorkDay,
  isValidTimeZone,
  roundHours,
  weekMinutes,
  type DaySchedule,
  type WorkScheduleInput,
} from "@/lib/work-schedule";
import {
  BREAK_BAR,
  BarLegend,
  DayBar,
  HourAxis,
  UntimedBar,
  WORK_BAR,
  WORK_CHIP,
  ZoneSelect,
  wrapToDay,
} from "@/components/team/schedule-bits";

const TIME_INPUT = "h-8 w-[6.75rem] px-2 tabular-nums";

function browserZone(): string | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && isValidTimeZone(tz) ? tz : undefined;
  } catch {
    return undefined;
  }
}

/** Profile settings → Work schedule: the caller's own weekly hours, breaks and time off. */
export function WorkScheduleCard() {
  const t = useT();
  const locale = useLocale();
  const [username, setUsername] = useState<string | null>(null);
  const [saved, setSaved] = useState<WorkScheduleInput | null>(null);
  const [draft, setDraft] = useState<WorkScheduleInput | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getMyWorkSchedule().then(({ data, error }) => {
      setError(error);
      if (!data) return;
      setUsername(data.username);
      if (data.schedule) {
        const { updatedAt, ...rest } = data.schedule;
        setSaved(rest);
        setDraft(rest);
        setUpdatedAt(updatedAt);
      } else {
        setIsNew(true);
        setDraft(defaultSchedule(browserZone()));
      }
    });
  }, []);

  const dirty = useMemo(
    () => !!draft && (isNew || JSON.stringify(draft) !== JSON.stringify(saved)),
    [draft, saved, isNew],
  );
  const issues = useMemo(() => draft?.days.map(dayIssue) ?? [], [draft]);
  const hasIssues = issues.some(Boolean);

  function update(next: WorkScheduleInput) {
    setDraft(next);
    setJustSaved(false);
  }

  function setDay(index: number, patch: Partial<DaySchedule>) {
    if (!draft) return;
    update({ ...draft, days: draft.days.map((d, i) => (i === index ? { ...d, ...patch } : d)) });
  }

  function copyMondayToWeekdays() {
    if (!draft) return;
    const monday = draft.days[0];
    update({
      ...draft,
      days: draft.days.map((d, i) => (i >= 1 && i <= 4 ? { ...monday, breaks: monday.breaks.map((b) => ({ ...b })) } : d)),
    });
  }

  function save() {
    if (!draft || hasIssues) return;
    startTransition(async () => {
      const { data, error } = await saveMyWorkSchedule(draft);
      setError(error);
      if (!data) return;
      const { updatedAt, ...rest } = data;
      setSaved(rest);
      setDraft(rest);
      setUpdatedAt(updatedAt);
      setIsNew(false);
      setJustSaved(true);
    });
  }

  const total = draft ? roundHours(weekMinutes(draft)) : 0;
  const workingDays = draft?.days.filter((d) => isUntimedWorkDay(d) || (d.working && dayMinutes(d) > 0)).length ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("workSchedule.title")}</CardTitle>
        <CardDescription>{t("workSchedule.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!draft ? (
          error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : (
            <div className="space-y-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          )
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">{t("workSchedule.timezone")}</span>
                <ZoneSelect
                  value={draft.timezone}
                  onChange={(tz) => update({ ...draft, timezone: tz })}
                  ariaLabel={t("workSchedule.timezone")}
                  extra={[browserZone() ?? ""].filter(Boolean)}
                  disabled={isPending}
                />
              </label>
              <Button variant="outline" size="sm" onClick={copyMondayToWeekdays} disabled={isPending}>
                <Copy />
                {t("workSchedule.copyMonday")}
              </Button>
            </div>

            {isNew && (
              <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
                {t("workSchedule.notSavedYet")}
              </p>
            )}

            <div className={cn("divide-y divide-border rounded-lg border border-border", isPending && "opacity-60")}>
              {draft.days.map((day, i) => (
                <DayRow
                  key={DAY_KEYS[i]}
                  index={i}
                  day={day}
                  issue={issues[i]}
                  disabled={isPending}
                  onChange={(patch) => setDay(i, patch)}
                />
              ))}
            </div>

            <div className="space-y-2 px-3 sm:pl-[9.5rem]">
              <HourAxis />
              <BarLegend />
            </div>

            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div className="text-sm">
                <span className="font-semibold tabular-nums">{t("workSchedule.weeklyTotal", { hours: total })}</span>
                <span className="text-muted-foreground"> · {t("workSchedule.workingDaysCount", { count: workingDays })}</span>
                {updatedAt && !dirty && (
                  <p className="text-xs text-muted-foreground">
                    {t("workSchedule.lastUpdated", { date: formatDate(locale, updatedAt, { dateStyle: "medium", timeStyle: "short" }) })}
                  </p>
                )}
                {hasIssues && <p className="text-xs text-destructive">{t("workSchedule.fixIssues")}</p>}
              </div>
              <div className="flex items-center gap-2">
                {justSaved && !dirty && <span className="text-sm text-muted-foreground">{t("workSchedule.saved")}</span>}
                {username && !dirty && !isNew && (
                  <Link
                    href={`/team/${encodeURIComponent(username)}?tab=schedule`}
                    className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {t("workSchedule.viewOnProfile")}
                  </Link>
                )}
                {dirty && saved && (
                  <Button variant="ghost" size="sm" onClick={() => update(saved)} disabled={isPending}>
                    <RotateCcw />
                    {t("workSchedule.undo")}
                  </Button>
                )}
                <Button onClick={save} disabled={!dirty || hasIssues || isPending}>
                  {isPending ? t("common.saving") : t("common.save")}
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function DayRow({
  index,
  day,
  issue,
  disabled,
  onChange,
}: {
  index: number;
  day: DaySchedule;
  issue: ReturnType<typeof dayIssue>;
  disabled: boolean;
  onChange: (patch: Partial<DaySchedule>) => void;
}) {
  const t = useT();
  const segments = daySegments(day);
  const hours = roundHours(dayMinutes(day));

  function setBreak(bi: number, patch: Partial<DaySchedule["breaks"][number]>) {
    onChange({ breaks: day.breaks.map((b, j) => (j === bi ? { ...b, ...patch } : b)) });
  }

  function addBreak() {
    // Start the new break an hour before the shift ends, capped to the shift, so it's valid at once.
    const end = day.end;
    const [h, m] = end.split(":").map(Number);
    const start = `${String((h + 23) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    onChange({ breaks: [...day.breaks, { start, end, label: "" }] });
  }

  const breakHours = roundHours(dayBreakMinutes(day));
  const timed = day.working && day.hasHours;

  return (
    <div className={cn("space-y-2 px-3 py-2.5", issue && "bg-destructive/5")}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label className="flex w-32 items-center gap-2">
          <Switch
            checked={day.working}
            onCheckedChange={(checked) => onChange({ working: checked })}
            disabled={disabled}
            aria-label={t(`workSchedule.days.${DAY_KEYS[index]}`)}
          />
          <span className={cn("text-sm font-medium", !day.working && "text-muted-foreground")}>
            {t(`workSchedule.days.${DAY_KEYS[index]}`)}
          </span>
        </label>

        {day.working ? (
          <>
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground" title={t("workSchedule.setHoursHint")}>
              <Switch
                size="sm"
                checked={day.hasHours}
                onCheckedChange={(checked) => onChange({ hasHours: checked })}
                disabled={disabled}
              />
              {t("workSchedule.setHours")}
            </label>
            {timed && (
              <div className="flex items-center gap-1.5">
                <span aria-hidden className={cn("size-2.5 rounded-sm", WORK_BAR)} />
                <Input
                  type="time"
                  value={day.start}
                  onChange={(e) => e.target.value && onChange({ start: e.target.value })}
                  disabled={disabled}
                  aria-label={t("workSchedule.start")}
                  className={TIME_INPUT}
                />
                <span className="text-muted-foreground">–</span>
                <Input
                  type="time"
                  value={day.end}
                  onChange={(e) => e.target.value && onChange({ end: e.target.value })}
                  disabled={disabled}
                  aria-label={t("workSchedule.end")}
                  className={TIME_INPUT}
                />
                {isOvernight(day) && day.start !== day.end && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                    {t("workSchedule.nextDay")}
                  </span>
                )}
              </div>
            )}
            <div className="ml-auto text-right">
              {timed ? (
                <>
                  <p className="text-sm font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                    {t("workSchedule.hoursShort", { hours })}
                  </p>
                  {breakHours > 0 && (
                    <p className="text-[11px] tabular-nums text-amber-700 dark:text-amber-400">
                      {t("workSchedule.breakShort", { hours: breakHours })}
                    </p>
                  )}
                </>
              ) : (
                <span className="text-xs text-muted-foreground">{t("workSchedule.noSetHoursShort")}</span>
              )}
            </div>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">{t("workSchedule.dayOff")}</span>
        )}
      </div>

      {day.working && !day.hasHours && (
        <div className="pl-0 sm:pl-[8.75rem]">
          <UntimedBar />
        </div>
      )}

      {timed && (
        <div className="space-y-2 pl-0 sm:pl-[8.75rem]">
          <DayBar work={wrapToDay(segments.work)} breaks={wrapToDay(segments.breaks)} className="h-3" />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">{t("workSchedule.workPeriods")}</span>
            {segments.work.map(([s, e], wi) => (
              <span key={wi} className={WORK_CHIP}>
                {`${fromMinutes(s)}–${fromMinutes(e)}`}
              </span>
            ))}
          </div>
          <div className="space-y-1.5 rounded-md border-l-2 border-amber-400 bg-amber-500/5 py-1.5 pr-1.5 pl-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 dark:text-amber-300">
              <span aria-hidden className={cn("size-2.5 rounded-sm", BREAK_BAR)} />
              {t("workSchedule.breaksTitle")}
              {day.breaks.length === 0 && (
                <span className="font-normal text-muted-foreground">· {t("workSchedule.noBreaks")}</span>
              )}
            </p>
            {day.breaks.map((b, bi) => (
              <div key={bi} className="flex flex-wrap items-center gap-1.5">
                <Input
                  type="time"
                  value={b.start}
                  onChange={(e) => e.target.value && setBreak(bi, { start: e.target.value })}
                  disabled={disabled}
                  aria-label={t("workSchedule.breakStart")}
                  className={TIME_INPUT}
                />
                <span className="text-muted-foreground">–</span>
                <Input
                  type="time"
                  value={b.end}
                  onChange={(e) => e.target.value && setBreak(bi, { end: e.target.value })}
                  disabled={disabled}
                  aria-label={t("workSchedule.breakEnd")}
                  className={TIME_INPUT}
                />
                <Input
                  value={b.label}
                  maxLength={BREAK_LABEL_MAX}
                  onChange={(e) => setBreak(bi, { label: e.target.value })}
                  disabled={disabled}
                  placeholder={t("workSchedule.breakLabelPlaceholder")}
                  aria-label={t("workSchedule.breakLabel")}
                  className="h-8 min-w-0 flex-1 basis-28"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onChange({ breaks: day.breaks.filter((_, j) => j !== bi) })}
                  disabled={disabled}
                  aria-label={t("workSchedule.removeBreak")}
                  title={t("workSchedule.removeBreak")}
                >
                  <X />
                </Button>
              </div>
            ))}
            {day.breaks.length < MAX_BREAKS && (
              <Button variant="ghost" size="xs" onClick={addBreak} disabled={disabled} className="text-amber-800 dark:text-amber-300">
                <Plus />
                {t("workSchedule.addBreak")}
              </Button>
            )}
          </div>
          {issue && <p className="text-xs text-destructive">{t(`workSchedule.issues.${issue}`)}</p>}
        </div>
      )}
    </div>
  );
}
