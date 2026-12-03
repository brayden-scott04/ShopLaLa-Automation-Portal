// Pure helpers behind the Skills dashboards: the progress card on /team/<username>?tab=skills,
// /team/skills/<id> and the leaders' /team/skills overview. Plain module (not "use server") so
// both server actions and client views can import it.

import {
  SKILL_TEAMS,
  type Skill,
  type SkillAssignment,
  type SkillHistoryRow,
  type SkillLevel,
  type SkillTeam,
} from "@/lib/skills-constants";

/** Not applicable < learning < can do < in charge. */
export const LEVEL_RANK: Record<SkillLevel | "none", number> = {
  none: 0,
  learning: 1,
  can_do: 2,
  in_charge: 3,
};

export const rankOf = (level: SkillLevel | null | undefined) => LEVEL_RANK[level ?? "none"];

/** A real change that moved someone up. Baseline rows are the starting point, never a gain. */
export const isImprovement = (row: SkillHistoryRow) =>
  !row.is_baseline && rankOf(row.new_level) > rankOf(row.old_level);

export const isDecline = (row: SkillHistoryRow) =>
  !row.is_baseline && rankOf(row.new_level) < rankOf(row.old_level);

/** Same as the Skills tab's "Total skills": in charge or can do. */
export const isCapable = (level: SkillLevel | null | undefined) => level === "in_charge" || level === "can_do";

/** Skills added within this many days get a "New" badge and appear under "Recently added". */
export const NEW_SKILL_DAYS = 14;

const DAY_MS = 86_400_000;

export function isNewSkill(skill: Skill, now = Date.now()): boolean {
  return !!skill.created_at && now - Date.parse(skill.created_at) < NEW_SKILL_DAYS * DAY_MS;
}

/** null = all time. */
export function sinceCutoff(days: number | null, now = Date.now()): number {
  return days === null ? -Infinity : now - days * DAY_MS;
}

export interface Coverage {
  in_charge: number;
  can_do: number;
  learning: number;
  /** in charge + can do */
  capable: number;
  /** People who hold any skill in this skill's team (the people it is relevant to). */
  relevant: number;
  /** capable / relevant, 0–1 (0 when nobody is relevant). */
  pct: number;
}

/** People who hold at least one skill, at any level, in each skill team. */
export function teamMembers(skills: Skill[], assignments: SkillAssignment[]): Map<SkillTeam, Set<string>> {
  const teamOf = new Map(skills.map((s) => [s.id, s.team]));
  const out = new Map<SkillTeam, Set<string>>(SKILL_TEAMS.map((t) => [t, new Set<string>()]));
  for (const a of assignments) {
    const team = teamOf.get(a.skill_id);
    if (team) out.get(team)!.add(a.username);
  }
  return out;
}

export function skillCoverage(skills: Skill[], assignments: SkillAssignment[]): Map<string, Coverage> {
  const members = teamMembers(skills, assignments);
  const out = new Map<string, Coverage>();
  for (const s of skills) {
    out.set(s.id, { in_charge: 0, can_do: 0, learning: 0, capable: 0, relevant: members.get(s.team)?.size ?? 0, pct: 0 });
  }
  for (const a of assignments) {
    const c = out.get(a.skill_id);
    if (!c) continue;
    c[a.level]++;
    if (isCapable(a.level)) c.capable++;
  }
  for (const c of out.values()) c.pct = c.relevant ? c.capable / c.relevant : 0;
  return out;
}

export interface GapSkill {
  skill: Skill;
  coverage: Coverage;
  noOneCapable: boolean;
  /** Exactly one person can do it: a single point of failure. */
  singlePointOfFailure: boolean;
  /** Nobody is in charge of it. */
  noOwner: boolean;
}

/**
 * Skills that fewer than half of the relevant people (anyone holding a skill in that team) can
 * do. Nobody-capable first, then lowest coverage, then fewest capable people.
 */
export function gapSkills(skills: Skill[], coverage: Map<string, Coverage>): GapSkill[] {
  return skills
    .map((skill) => {
      const c = coverage.get(skill.id)!;
      return {
        skill,
        coverage: c,
        noOneCapable: c.capable === 0,
        singlePointOfFailure: c.capable === 1,
        noOwner: c.in_charge === 0,
      };
    })
    .filter((g) => g.noOneCapable || g.coverage.pct < 0.5)
    .sort(
      (a, b) =>
        Number(b.noOneCapable) - Number(a.noOneCapable) ||
        a.coverage.pct - b.coverage.pct ||
        a.coverage.capable - b.coverage.capable ||
        a.skill.position - b.skill.position,
    );
}

export interface TeamCoverageRow {
  team: SkillTeam;
  skills: number;
  /** Skills with nobody capable / one capable / two or more capable. */
  uncovered: number;
  single: number;
  covered: number;
  people: number;
}

export function teamCoverage(skills: Skill[], coverage: Map<string, Coverage>, assignments: SkillAssignment[]): TeamCoverageRow[] {
  const members = teamMembers(skills, assignments);
  return SKILL_TEAMS.map((team) => {
    const inTeam = skills.filter((s) => s.team === team);
    const row: TeamCoverageRow = { team, skills: inTeam.length, uncovered: 0, single: 0, covered: 0, people: members.get(team)?.size ?? 0 };
    for (const s of inTeam) {
      const capable = coverage.get(s.id)?.capable ?? 0;
      if (capable === 0) row.uncovered++;
      else if (capable === 1) row.single++;
      else row.covered++;
    }
    return row;
  }).filter((r) => r.skills > 0);
}

export interface TimelinePoint {
  /** YYYY-MM-DD */
  date: string;
  in_charge: number;
  can_do: number;
  learning: number;
}

const dayOf = (iso: string) => iso.slice(0, 10);

/**
 * One person's level counts after each day with a change, rebuilt by replaying their history
 * oldest first, ending with today from their current levels. With no history (tracking not set
 * up yet) it is a single point.
 */
export function levelTimeline(history: SkillHistoryRow[], current: Record<string, SkillLevel>): TimelinePoint[] {
  const rows = [...history].sort((a, b) => a.changed_at.localeCompare(b.changed_at));
  const levels = new Map<string, SkillLevel>();
  const byDay = new Map<string, TimelinePoint>();
  const snapshot = (date: string): TimelinePoint => {
    const p: TimelinePoint = { date, in_charge: 0, can_do: 0, learning: 0 };
    for (const l of levels.values()) p[l]++;
    return p;
  };
  for (const r of rows) {
    if (r.new_level) levels.set(r.skill_id, r.new_level);
    else levels.delete(r.skill_id);
    byDay.set(dayOf(r.changed_at), snapshot(dayOf(r.changed_at)));
  }
  const today = new Date().toISOString().slice(0, 10);
  const now: TimelinePoint = { date: today, in_charge: 0, can_do: 0, learning: 0 };
  for (const l of Object.values(current)) now[l]++;
  byDay.set(today, now);
  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** When tracking started: the earliest baseline row, if any. */
export function trackingStart(history: SkillHistoryRow[]): string | null {
  let first: string | null = null;
  for (const r of history) if (r.is_baseline && (!first || r.changed_at < first)) first = r.changed_at;
  return first;
}
