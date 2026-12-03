"use client";

// Small pieces shared by the Skills tab, the skill dashboard (/team/skills/<id>) and the leaders'
// overview (/team/skills).

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { isDecline, isImprovement } from "@/lib/skills-analytics";
import { SKILL_LEVEL_BADGE, type Skill, type SkillHistoryRow, type SkillLevel } from "@/lib/skills-constants";

/** The catalogue's optional Chinese text wins in 中文 mode; otherwise (or when blank) the English. */
export function skillText(skill: Skill, zh: boolean) {
  return {
    task: (zh && skill.task_zh) || skill.task,
    description: (zh && skill.description_zh) || skill.description,
  };
}

export function skillHref(skillId: string, from?: string) {
  return `/team/skills/${skillId}${from ? `?from=${encodeURIComponent(from)}` : ""}`;
}

export function LevelBadge({ level, className }: { level: SkillLevel | null; className?: string }) {
  const t = useT();
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        level ? SKILL_LEVEL_BADGE[level] : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {level ? t(`skills.levels.${level}`) : t("skillsDashboard.notApplicable")}
    </span>
  );
}

export function NewBadge() {
  const t = useT();
  return (
    <span className="rounded-full bg-amber-500/15 px-1.5 py-px text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-400">
      {t("skillsDashboard.newBadge")}
    </span>
  );
}

/**
 * Level changes, newest first. `subject` picks what each row is about: the skill (on a person's
 * page) or the person (on a skill's page). Baseline rows read as "Starting level".
 */
export function HistoryList({
  rows,
  subject,
  skillsById,
  from,
  limit = 12,
}: {
  rows: SkillHistoryRow[];
  subject: "skill" | "person" | "both";
  skillsById?: Map<string, Skill>;
  /** Carried into skill links so the skill page can point back at this person. */
  from?: string;
  limit?: number;
}) {
  const t = useT();
  const locale = useLocale();
  const zh = locale === "zh";

  if (rows.length === 0) return <p className="py-4 text-center text-sm text-muted-foreground">{t("skillsDashboard.noHistory")}</p>;

  return (
    <ul className="divide-y divide-border">
      {rows.slice(0, limit).map((row) => {
        const skill = skillsById?.get(row.skill_id);
        const up = isImprovement(row);
        const down = isDecline(row);
        return (
          <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
              {subject !== "skill" && (
                <Link
                  href={`/team/${encodeURIComponent(row.username)}?tab=skills`}
                  className="font-medium underline-offset-4 hover:text-primary hover:underline"
                >
                  {row.username}
                </Link>
              )}
              {subject !== "person" && skill && (
                <Link href={skillHref(skill.id, from ?? row.username)} className="truncate underline-offset-4 hover:text-primary hover:underline">
                  {skillText(skill, zh).task}
                  {skill.market && <span className="ml-1 text-xs text-muted-foreground">({skill.market})</span>}
                </Link>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {row.is_baseline ? (
                <>
                  <span className="text-xs text-muted-foreground">{t("skillsDashboard.started")}</span>
                  <LevelBadge level={row.new_level} />
                </>
              ) : (
                <>
                  <LevelBadge level={row.old_level} />
                  <ArrowRight
                    className={cn(
                      "size-3.5",
                      up ? "text-emerald-600 dark:text-emerald-400" : down ? "text-red-600 dark:text-red-400" : "text-muted-foreground",
                    )}
                  />
                  <LevelBadge level={row.new_level} />
                </>
              )}
            </div>
            <span className="w-full text-xs text-muted-foreground sm:w-auto">
              {formatDate(locale, row.changed_at)}
              {row.changed_by && !row.is_baseline ? ` · ${t("skillsDashboard.by", { user: row.changed_by })}` : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
