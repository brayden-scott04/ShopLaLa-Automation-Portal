"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChartColumnBig } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { getSkillsOverview, type SkillsOverview as Overview } from "@/lib/actions/skills";
import {
  NEW_SKILL_DAYS,
  gapSkills,
  isCapable,
  isImprovement,
  isNewSkill,
  sinceCutoff,
  skillCoverage,
  teamCoverage,
} from "@/lib/skills-analytics";
import { SKILL_LEVEL_DOT, SKILL_LEVELS, SKILL_TEAMS, type Skill, type SkillHistoryRow, type SkillLevel, type SkillTeam } from "@/lib/skills-constants";
import { SKILLS_POLL_MS, useVisiblePolling } from "@/lib/use-visible-polling";
import { HistoryList, NewBadge, skillHref, skillText } from "@/components/team/skill-bits";
import { MiniStat } from "@/components/team/skill-progress";
import { CoverageBar } from "@/components/team/skill-detail-view";

type Period = "30" | "90" | "all";
const GAPS_PREVIEW = 15;

/** /team/skills: team-wide coverage, gaps and progress. Admins and leaders only. */
export function SkillsOverview() {
  const t = useT();
  const locale = useLocale();
  const zh = locale === "zh";
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>("30");
  const [team, setTeam] = useState<SkillTeam | "">("");
  const [showAllGaps, setShowAllGaps] = useState(false);

  async function load() {
    const { data, error } = await getSkillsOverview();
    setError(error);
    if (data) setData(data);
  }
  useEffect(() => {
    getSkillsOverview().then(({ data, error }) => {
      setError(error);
      setData(data);
    });
  }, []);
  useVisiblePolling(load, SKILLS_POLL_MS, !!data);

  const stats = useMemo(() => {
    if (!data) return null;
    const cutoff = sinceCutoff(period === "all" ? null : Number(period));
    const skills = team ? data.skills.filter((s) => s.team === team) : data.skills;
    const skillIds = new Set(skills.map((s) => s.id));
    const skillsById = new Map(data.skills.map((s) => [s.id, s]));
    const assignments = data.assignments.filter((a) => skillIds.has(a.skill_id));
    // Relevance is measured per team over every assignment, so a team filter doesn't change it.
    const coverage = skillCoverage(data.skills, data.assignments);
    const history = data.history.filter((h) => skillIds.has(h.skill_id));
    const improvements = history
      .filter((h) => isImprovement(h) && Date.parse(h.changed_at) >= cutoff)
      .sort((a, b) => b.changed_at.localeCompare(a.changed_at));

    // People: everyone with at least one skill in scope.
    const byPerson = new Map<string, { capable: number; learning: number; improved: number; last: SkillHistoryRow | null }>();
    for (const a of assignments) {
      const p = byPerson.get(a.username) ?? { capable: 0, learning: 0, improved: 0, last: null };
      if (isCapable(a.level)) p.capable++;
      else p.learning++;
      byPerson.set(a.username, p);
    }
    for (const h of improvements) {
      const p = byPerson.get(h.username);
      if (p) p.improved++;
    }
    for (const h of history) {
      if (h.is_baseline) continue;
      const p = byPerson.get(h.username);
      if (p && (!p.last || h.changed_at > p.last.changed_at)) p.last = h;
    }
    const people = [...byPerson.entries()]
      .map(([username, p]) => ({ username, ...p }))
      .sort((a, b) => b.improved - a.improved || b.capable - a.capable || a.username.localeCompare(b.username));

    const levelOf = new Map(assignments.map((a) => [`${a.username}|${a.skill_id}`, a.level]));

    return {
      skills,
      skillsById,
      coverage,
      gaps: gapSkills(skills, coverage),
      teams: teamCoverage(skills, coverage, data.assignments),
      covered: skills.filter((s) => (coverage.get(s.id)?.capable ?? 0) > 0).length,
      uncovered: skills.filter((s) => (coverage.get(s.id)?.capable ?? 0) === 0).length,
      single: skills.filter((s) => coverage.get(s.id)?.capable === 1).length,
      improvements,
      people,
      levelOf,
      recentSkills: skills.filter((s) => isNewSkill(s)).sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? "")),
    };
  }, [data, period, team]);

  const teamChartConfig = useMemo(
    () =>
      ({
        uncovered: { label: t("skillsDashboard.seriesUncovered"), color: "var(--color-red-500)" },
        single: { label: t("skillsDashboard.seriesSingle"), color: "var(--color-amber-500)" },
        covered: { label: t("skillsDashboard.seriesCovered"), color: "var(--color-emerald-500)" },
      }) satisfies ChartConfig,
    [t],
  );

  const teamLabel = (name: string) => t.dynamic(`skills.teams.${name}`, name);

  return (
    <>
      <PageHeader icon={ChartColumnBig} title={t("skillsDashboard.overviewTitle")} description={t("skillsDashboard.overviewDescription")} />

      <div className="space-y-6 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/team" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" />
            {t("team.backToTeam")}
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={team}
              onChange={(e) => setTeam(e.target.value as SkillTeam | "")}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring dark:bg-input/30"
            >
              <option value="">{t("skillsDashboard.allTeams")}</option>
              {SKILL_TEAMS.map((name) => (
                <option key={name} value={name}>
                  {teamLabel(name)}
                </option>
              ))}
            </select>
            <SegmentedControl<Period>
              value={period}
              onValueChange={setPeriod}
              options={[
                { value: "30", label: t("skillsDashboard.period30") },
                { value: "90", label: t("skillsDashboard.period90") },
                { value: "all", label: t("skillsDashboard.periodAll") },
              ]}
            />
          </div>
        </div>

        {error && <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}

        {!data || !stats ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-72 rounded-xl" />
          </div>
        ) : (
          <>
            {data.history.length === 0 && (
              <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
                {t("skillsDashboard.historyNotSetUp")}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <MiniStat
                label={t("skillsDashboard.kpiStaff")}
                value={stats.people.length}
                hint={t("skillsDashboard.kpiStaffHint", { total: data.staff.length })}
              />
              <MiniStat label={t("skillsDashboard.kpiSkills")} value={stats.skills.length} />
              <MiniStat
                label={t("skillsDashboard.kpiCovered")}
                value={`${stats.covered}/${stats.skills.length}`}
                hint={t("skillsDashboard.kpiCoveredHint")}
              />
              <MiniStat label={t("skillsDashboard.kpiUncovered")} value={stats.uncovered} tone={stats.uncovered ? "text-red-600 dark:text-red-400" : ""} />
              <MiniStat label={t("skillsDashboard.kpiSingle")} value={stats.single} tone={stats.single ? "text-amber-600 dark:text-amber-400" : ""} />
              <MiniStat
                label={t("skillsDashboard.kpiImprovements")}
                value={stats.improvements.length}
                hint={t("skillsDashboard.kpiImprovementsHint")}
                tone={stats.improvements.length ? "text-emerald-600 dark:text-emerald-400" : ""}
              />
            </div>

            {/* Where we're lacking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {t("skillsDashboard.gapsTitle")}
                  <span className="text-sm font-normal text-muted-foreground">{stats.gaps.length}</span>
                </CardTitle>
                <p className="text-xs text-muted-foreground">{t("skillsDashboard.gapsHint")}</p>
              </CardHeader>
              <CardContent className="p-0">
                {stats.gaps.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-muted-foreground">{t("skillsDashboard.gapsNone")}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-y border-border bg-muted/50 text-left text-xs text-muted-foreground">
                          <th className="px-4 py-2 font-medium">{t("skillsDashboard.colSkill")}</th>
                          <th className="px-4 py-2 font-medium">{t("skillsDashboard.colTeam")}</th>
                          <th className="w-48 px-4 py-2 font-medium">{t("skillsDashboard.coverage")}</th>
                          <th className="px-4 py-2 text-right font-medium">{t("skillsDashboard.colCapable")}</th>
                          <th className="px-4 py-2 text-right font-medium">{t("skillsDashboard.colLearning")}</th>
                          <th className="px-4 py-2 font-medium">{t("skillsDashboard.colFlags")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(showAllGaps ? stats.gaps : stats.gaps.slice(0, GAPS_PREVIEW)).map((g) => (
                          <tr key={g.skill.id} className="border-b border-border last:border-0">
                            <td className="px-4 py-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Link href={skillHref(g.skill.id)} className="font-medium underline-offset-4 hover:text-primary hover:underline">
                                  {skillText(g.skill, zh).task}
                                </Link>
                                {g.skill.market && <span className="text-xs text-muted-foreground">({g.skill.market})</span>}
                                {isNewSkill(g.skill) && <NewBadge />}
                              </div>
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">{teamLabel(g.skill.team)}</td>
                            <td className="px-4 py-2">
                              <CoverageBar pct={g.coverage.pct} />
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">
                              {g.coverage.capable}/{g.coverage.relevant}
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">{g.coverage.learning}</td>
                            <td className="px-4 py-2">
                              <div className="flex flex-wrap gap-1">
                                {g.noOneCapable && <Flag tone="red">{t("skillsDashboard.flagNobody")}</Flag>}
                                {g.singlePointOfFailure && <Flag tone="amber">{t("skillsDashboard.flagSingle")}</Flag>}
                                {g.noOwner && !g.noOneCapable && <Flag tone="muted">{t("skillsDashboard.flagNoOwner")}</Flag>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {stats.gaps.length > GAPS_PREVIEW && (
                  <div className="border-t border-border px-4 py-2 text-center">
                    <button type="button" onClick={() => setShowAllGaps((v) => !v)} className="text-sm text-primary hover:underline">
                      {showAllGaps ? t("skillsDashboard.showFewer") : t("skillsDashboard.showAllCount", { count: stats.gaps.length })}
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("skillsDashboard.teamCoverageTitle")}</CardTitle>
                  <p className="text-xs text-muted-foreground">{t("skillsDashboard.teamCoverageHint")}</p>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={teamChartConfig} className="aspect-auto h-64 w-full">
                    <BarChart data={stats.teams.map((r) => ({ ...r, label: teamLabel(r.team) }))} layout="vertical" margin={{ left: 8, right: 16 }}>
                      <CartesianGrid horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="label" width={96} tickLine={false} axisLine={false} />
                      <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar dataKey="uncovered" stackId="c" fill="var(--color-uncovered)" isAnimationActive={false} />
                      <Bar dataKey="single" stackId="c" fill="var(--color-single)" isAnimationActive={false} />
                      <Bar dataKey="covered" stackId="c" fill="var(--color-covered)" radius={[0, 4, 4, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("skillsDashboard.improvementsTitle")}</CardTitle>
                </CardHeader>
                <CardContent className="max-h-80 overflow-y-auto p-0">
                  {stats.improvements.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-muted-foreground">{t("skillsDashboard.noImprovements")}</p>
                  ) : (
                    <HistoryList rows={stats.improvements} subject="both" skillsById={stats.skillsById} limit={50} />
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("skillsDashboard.peopleTitle")}</CardTitle>
                </CardHeader>
                <CardContent className="max-h-96 overflow-auto p-0">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-card">
                      <tr className="border-b border-border text-left text-xs text-muted-foreground">
                        <th className="px-4 py-2 font-medium">{t("skillsDashboard.colPerson")}</th>
                        <th className="px-4 py-2 text-right font-medium">{t("skillsDashboard.colCapable")}</th>
                        <th className="px-4 py-2 text-right font-medium">{t("skillsDashboard.colLearning")}</th>
                        <th className="px-4 py-2 text-right font-medium">{t("skillsDashboard.colImproved")}</th>
                        <th className="px-4 py-2 font-medium">{t("skillsDashboard.colLastChange")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.people.map((p) => (
                        <tr key={p.username} className="border-b border-border last:border-0">
                          <td className="px-4 py-2">
                            <Link
                              href={`/team/${encodeURIComponent(p.username)}?tab=skills`}
                              className="font-medium underline-offset-4 hover:text-primary hover:underline"
                            >
                              {p.username}
                            </Link>
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums">{p.capable}</td>
                          <td className="px-4 py-2 text-right tabular-nums">{p.learning}</td>
                          <td className={cn("px-4 py-2 text-right tabular-nums", p.improved && "font-semibold text-emerald-600 dark:text-emerald-400")}>
                            {p.improved}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">
                            {p.last ? formatDate(locale, p.last.changed_at) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("skillsDashboard.recentSkillsTitle")}</CardTitle>
                </CardHeader>
                <CardContent className="max-h-96 overflow-y-auto p-0">
                  {stats.recentSkills.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                      {t("skillsDashboard.noRecentSkills", { days: NEW_SKILL_DAYS })}
                    </p>
                  ) : (
                    <ul className="divide-y divide-border">
                      {stats.recentSkills.map((s) => {
                        const c = stats.coverage.get(s.id)!;
                        return (
                          <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
                            <div className="min-w-0 flex-1">
                              <Link href={skillHref(s.id)} className="font-medium underline-offset-4 hover:text-primary hover:underline">
                                {skillText(s, zh).task}
                              </Link>
                              {s.market && <span className="ml-1 text-xs text-muted-foreground">({s.market})</span>}
                              <p className="text-xs text-muted-foreground">
                                {teamLabel(s.team)}
                                {s.created_at ? ` · ${t("skillsDashboard.addedOn", { date: formatDate(locale, s.created_at) })}` : ""}
                              </p>
                            </div>
                            <CoverageBar pct={c.pct} className="w-36" />
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            <SkillsMatrix
              skills={stats.skills}
              people={stats.people.map((p) => p.username)}
              levelOf={stats.levelOf}
              teamLabel={teamLabel}
              zh={zh}
            />
          </>
        )}
      </div>
    </>
  );
}

function Flag({ tone, children }: { tone: "red" | "amber" | "muted"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-px text-[11px] font-medium whitespace-nowrap",
        tone === "red" && "bg-red-500/10 text-red-600 dark:text-red-400",
        tone === "amber" && "bg-amber-500/10 text-amber-700 dark:text-amber-400",
        tone === "muted" && "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

/** People × skills heatmap, grouped by team. Scrolls both ways inside its card. */
function SkillsMatrix({
  skills,
  people,
  levelOf,
  teamLabel,
  zh,
}: {
  skills: Skill[];
  people: string[];
  levelOf: Map<string, SkillLevel>;
  teamLabel: (team: string) => string;
  zh: boolean;
}) {
  const t = useT();
  const cols = [...people].sort();
  const groups = SKILL_TEAMS.map((team) => ({ team, skills: skills.filter((s) => s.team === team) })).filter((g) => g.skills.length);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("skillsDashboard.matrixTitle")}</CardTitle>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{t("skillsDashboard.matrixHint")}</span>
          {SKILL_LEVELS.map((l) => (
            <span key={l} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-sm", SKILL_LEVEL_DOT[l])} />
              {t(`skills.levels.${l}`)}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[640px] overflow-auto">
          <table className="border-separate border-spacing-0 text-xs">
            <thead className="sticky top-0 z-20 bg-card">
              <tr>
                <th className="sticky left-0 z-30 min-w-56 border-b border-border bg-card px-4 py-2 text-left font-medium text-muted-foreground">
                  {t("skillsDashboard.colSkill")}
                </th>
                {cols.map((u) => (
                  <th key={u} className="h-28 border-b border-border px-0.5 align-bottom">
                    <Link
                      href={`/team/${encodeURIComponent(u)}?tab=skills`}
                      className="inline-block max-h-24 truncate font-medium [writing-mode:vertical-rl] rotate-180 hover:text-primary"
                    >
                      {u}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((g) => (
              <tbody key={g.team}>
                <tr>
                  <td colSpan={cols.length + 1} className="sticky left-0 bg-muted/60 px-4 py-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {teamLabel(g.team)}
                  </td>
                </tr>
                {g.skills.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/40">
                    <td className="sticky left-0 z-10 max-w-72 truncate border-b border-border bg-card px-4 py-1">
                      <Link href={skillHref(s.id)} className="underline-offset-4 hover:text-primary hover:underline">
                        {skillText(s, zh).task}
                      </Link>
                      {s.market && <span className="ml-1 text-muted-foreground">({s.market})</span>}
                    </td>
                    {cols.map((u) => {
                      const level = levelOf.get(`${u}|${s.id}`);
                      return (
                        <td key={u} className="border-b border-border p-0.5 text-center">
                          <Link
                            href={skillHref(s.id, u)}
                            title={level ? `${u} · ${t(`skills.levels.${level}`)}` : u}
                            className={cn(
                              "mx-auto block size-4 rounded-sm",
                              level ? SKILL_LEVEL_DOT[level] : "bg-muted",
                              level === "learning" && "opacity-70",
                            )}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
