"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { getSkillDetail, type SkillDetailView as Detail } from "@/lib/actions/skills";
import { isCapable, isNewSkill, skillCoverage } from "@/lib/skills-analytics";
import { SKILL_LEVEL_DOT, SKILL_LEVELS, type SkillLevel } from "@/lib/skills-constants";
import { SKILLS_POLL_MS, useVisiblePolling } from "@/lib/use-visible-polling";
import { HistoryList, LevelBadge, NewBadge, skillHref, skillText } from "@/components/team/skill-bits";
import { LEVEL_COLOR } from "@/components/team/skill-progress";

/** /team/skills/<id>: who holds a skill at what level, its coverage and its change history. */
export function SkillDetailView({ skillId, from }: { skillId: string; from?: string }) {
  const t = useT();
  const locale = useLocale();
  const zh = locale === "zh";
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    const { data, error } = await getSkillDetail(skillId);
    setError(error);
    if (data) setDetail(data);
    setIsLoading(false);
  }, [skillId]);

  useEffect(() => {
    getSkillDetail(skillId).then(({ data, error }) => {
      setError(error);
      setDetail(data);
      setIsLoading(false);
    });
  }, [skillId]);
  useVisiblePolling(load, SKILLS_POLL_MS, !!detail);

  const coverage = useMemo(
    () => (detail ? skillCoverage(detail.teamSkills, detail.teamAssignments) : null),
    [detail],
  );

  const chartConfig = useMemo(
    () =>
      ({
        count: { label: t("skillsDashboard.colPerson") },
      }) satisfies ChartConfig,
    [t],
  );

  const notFound = error === "Not found";
  const text = detail ? skillText(detail.skill, zh) : null;
  const backHref = from ? `/team/${encodeURIComponent(from)}?tab=skills` : "/team";

  return (
    <>
      <PageHeader
        icon={GraduationCap}
        guidePath="/team/skills/skill"
        title={text?.task ?? t("skillsDashboard.breakdown")}
        description={notFound ? t("skillsDashboard.skillNotFound") : t("skillsDashboard.pageDescription")}
      />

      <div className="space-y-6 p-6 md:p-8">
        <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          {from ? t("skillsDashboard.backTo", { name: from }) : t("team.backToTeam")}
        </Link>

        {error && !notFound && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
        )}

        {notFound ? (
          <p className="text-sm text-muted-foreground">{t("skillsDashboard.skillNotFound")}</p>
        ) : isLoading || !detail || !coverage || !text ? (
          <div className="space-y-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : (
          (() => {
            const c = coverage.get(detail.skill.id)!;
            const notApplicable = detail.people.length - c.in_charge - c.can_do - c.learning;
            const bars = [
              ...SKILL_LEVELS.map((l) => ({ key: l, name: t(`skills.levels.${l}`), count: c[l], fill: LEVEL_COLOR[l] })),
              { key: "none", name: t("skillsDashboard.notApplicable"), count: notApplicable, fill: "var(--color-muted-foreground)" },
            ];
            const person = from ? detail.people.find((p) => p.username === from) : undefined;
            const teamName = t.dynamic(`skills.teams.${detail.skill.team}`, detail.skill.team);
            const siblingCoverage = skillCoverage(detail.teamSkills, detail.teamAssignments);

            return (
              <>
                {/* What the skill is */}
                <Card>
                  <CardContent className="space-y-2 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium">{teamName}</span>
                      {detail.skill.market && (
                        <span className="rounded border border-border px-1.5 py-px text-xs text-muted-foreground">{detail.skill.market}</span>
                      )}
                      {isNewSkill(detail.skill) && <NewBadge />}
                      {detail.skill.created_at && (
                        <span className="text-xs text-muted-foreground">
                          {t("skillsDashboard.addedOn", { date: formatDate(locale, detail.skill.created_at) })}
                        </span>
                      )}
                    </div>
                    {text.description && <p className="text-sm text-muted-foreground">{text.description}</p>}
                  </CardContent>
                </Card>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>{t("skillsDashboard.breakdown")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <CoverageBar pct={c.pct} />
                      <p className="text-sm text-muted-foreground">
                        {c.relevant
                          ? t("skillsDashboard.coverageOfTeam", { capable: c.capable, relevant: c.relevant, team: teamName })
                          : t("skillsDashboard.coverageNoTeam", { team: teamName })}
                      </p>
                      <ChartContainer config={chartConfig} className="aspect-auto h-44 w-full">
                        <BarChart data={bars} layout="vertical" margin={{ left: 8, right: 16 }}>
                          <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                          <YAxis type="category" dataKey="name" width={100} tickLine={false} axisLine={false} />
                          <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
                          <Bar dataKey="count" radius={4} isAnimationActive={false}>
                            {bars.map((b) => (
                              <Cell key={b.key} fill={b.fill} fillOpacity={b.key === "none" ? 0.3 : 0.85} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {person ? (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                          {t("skillsDashboard.personLevel", { name: person.username })}
                          <LevelBadge level={person.level} />
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <p className="px-4 pb-1 text-xs font-medium text-muted-foreground">
                          {t("skillsDashboard.personHistory", { name: person.username })}
                        </p>
                        <HistoryList rows={detail.history.filter((h) => h.username === person.username)} subject="skill" limit={20} />
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("skillsDashboard.skillChanges")}</CardTitle>
                      </CardHeader>
                      <CardContent className="max-h-80 overflow-y-auto p-0">
                        <HistoryList rows={detail.history.filter((h) => !h.is_baseline)} subject="person" limit={50} />
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Who has it, by level */}
                <Card>
                  <CardHeader>
                    <CardTitle>{t("skillsDashboard.whoHasIt")}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      {SKILL_LEVELS.map((level) => {
                        const holders = detail.people.filter((p) => p.level === level);
                        return (
                          <div key={level} className="rounded-lg border border-border p-3">
                            <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                              <span className={cn("size-2 rounded-full", SKILL_LEVEL_DOT[level])} />
                              {t(`skills.levels.${level}`)}
                              <span className="ml-auto tabular-nums">{holders.length}</span>
                            </p>
                            {holders.length === 0 ? (
                              <p className="text-sm text-muted-foreground">{t("skillsDashboard.nobody")}</p>
                            ) : (
                              <ul className="flex flex-wrap gap-1.5">
                                {holders.map((p) => (
                                  <li key={p.username}>
                                    <PersonChip username={p.username} level={level} highlight={p.username === from} />
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">{t("skillsDashboard.notApplicableCount", { count: notApplicable })}</p>
                  </CardContent>
                </Card>

                <div className="grid gap-6 lg:grid-cols-2">
                  {detail.siblings.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("skillsDashboard.otherMarkets")}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <ul className="divide-y divide-border">
                          {detail.siblings.map((s) => {
                            const sc = siblingCoverage.get(s.id)!;
                            const personLevel = from
                              ? detail.siblingAssignments.find((a) => a.skill_id === s.id && a.username === from)?.level ?? null
                              : undefined;
                            return (
                              <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
                                <Link href={skillHref(s.id, from)} className="min-w-0 flex-1 underline-offset-4 hover:text-primary hover:underline">
                                  {s.market ?? s.description ?? t("skillsDashboard.noMarket")}
                                </Link>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                  {t("skillsDashboard.colCapable")}: {sc.capable}/{sc.relevant}
                                </span>
                                {personLevel !== undefined && <LevelBadge level={personLevel} />}
                              </li>
                            );
                          })}
                        </ul>
                      </CardContent>
                    </Card>
                  )}

                  {person && (
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("skillsDashboard.skillChanges")}</CardTitle>
                      </CardHeader>
                      <CardContent className="max-h-80 overflow-y-auto p-0">
                        <HistoryList rows={detail.history.filter((h) => !h.is_baseline)} subject="person" limit={50} />
                      </CardContent>
                    </Card>
                  )}
                </div>
              </>
            );
          })()
        )}
      </div>
    </>
  );
}

function PersonChip({ username, level, highlight }: { username: string; level: SkillLevel; highlight: boolean }) {
  return (
    <Link
      href={`/team/${encodeURIComponent(username)}?tab=skills`}
      className={cn(
        "inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium hover:border-primary hover:text-primary",
        highlight ? "border-primary bg-primary/10 text-primary" : "border-border",
        isCapable(level) ? "" : "text-muted-foreground",
      )}
    >
      {username}
    </Link>
  );
}

/** 0–1 coverage as a bar: red under 50%, amber under 75%, green above. */
export function CoverageBar({ pct, className }: { pct: number; className?: string }) {
  const tone = pct < 0.5 ? "bg-red-500" : pct < 0.75 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${Math.round(pct * 100)}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-medium tabular-nums">{Math.round(pct * 100)}%</span>
    </div>
  );
}
