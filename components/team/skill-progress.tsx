"use client";

import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { isImprovement, levelTimeline, sinceCutoff, trackingStart } from "@/lib/skills-analytics";
import type { Skill, SkillHistoryRow, SkillLevel } from "@/lib/skills-constants";
import { HistoryList } from "@/components/team/skill-bits";

/** Tailwind palette vars, matching SKILL_LEVEL_DOT (red / emerald / blue). */
export const LEVEL_COLOR: Record<SkillLevel, string> = {
  in_charge: "var(--color-red-500)",
  can_do: "var(--color-emerald-500)",
  learning: "var(--color-blue-500)",
};

/** The progress card on /team/<username>?tab=skills. */
export function SkillProgress({
  username,
  history,
  levels,
  skills,
}: {
  username: string;
  history: SkillHistoryRow[];
  levels: Record<string, SkillLevel>;
  skills: Skill[];
}) {
  const t = useT();
  const locale = useLocale();

  const chartConfig = useMemo(
    () =>
      ({
        in_charge: { label: t("skills.levels.in_charge"), color: LEVEL_COLOR.in_charge },
        can_do: { label: t("skills.levels.can_do"), color: LEVEL_COLOR.can_do },
        learning: { label: t("skills.levels.learning"), color: LEVEL_COLOR.learning },
      }) satisfies ChartConfig,
    [t],
  );

  const timeline = useMemo(() => levelTimeline(history, levels), [history, levels]);
  const skillsById = useMemo(() => new Map(skills.map((s) => [s.id, s])), [skills]);
  const started = trackingStart(history);

  const improved = (days: number | null) => {
    const cutoff = sinceCutoff(days);
    return history.filter((r) => isImprovement(r) && Date.parse(r.changed_at) >= cutoff).length;
  };
  const learning = Object.values(levels).filter((l) => l === "learning").length;
  // Real changes first, newest first; the baseline only fills in when there's little else.
  const changes = useMemo(
    () => [...history].sort((a, b) => Number(a.is_baseline) - Number(b.is_baseline) || b.changed_at.localeCompare(a.changed_at)),
    [history],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-baseline justify-between gap-2">
          {t("skillsDashboard.progressTitle")}
          <span className="text-xs font-normal text-muted-foreground">
            {started
              ? t("skillsDashboard.trackingSince", { date: formatDate(locale, started) })
              : t("skillsDashboard.historyNotSetUp")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MiniStat label={t("skillsDashboard.improved30")} value={improved(30)} />
          <MiniStat label={t("skillsDashboard.improved90")} value={improved(90)} />
          <MiniStat label={t("skillsDashboard.improvedAll")} value={improved(null)} />
          <MiniStat label={t("skillsDashboard.learningNow")} value={learning} />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">{t("skillsDashboard.levelsOverTime")}</p>
            <ChartContainer config={chartConfig} className="h-52 w-full">
              <AreaChart data={timeline} margin={{ left: 0, right: 8, top: 4 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                  tickFormatter={(d: string) => formatDate(locale, d, { month: "short", day: "numeric" })}
                />
                <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                <ChartTooltip
                  content={<ChartTooltipContent labelFormatter={(d) => formatDate(locale, String(d))} />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                {(["learning", "can_do", "in_charge"] as const).map((level) => (
                  <Area
                    key={level}
                    dataKey={level}
                    type="stepAfter"
                    stackId="levels"
                    stroke={`var(--color-${level})`}
                    fill={`var(--color-${level})`}
                    fillOpacity={0.25}
                    isAnimationActive={false}
                  />
                ))}
              </AreaChart>
            </ChartContainer>
          </div>
          <div className="min-w-0">
            <p className="mb-2 text-xs font-medium text-muted-foreground">{t("skillsDashboard.recentChanges")}</p>
            <div className="max-h-56 overflow-y-auto rounded-lg border border-border">
              <HistoryList rows={changes} subject="skill" skillsById={skillsById} from={username} limit={30} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function MiniStat({ label, value, hint, tone }: { label: string; value: number | string; hint?: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border px-3 py-2.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-xl font-semibold tabular-nums ${tone ?? ""}`}>{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
