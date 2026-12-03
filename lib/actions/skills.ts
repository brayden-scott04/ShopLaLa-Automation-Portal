"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { canManageProfiles, toRole, type Role } from "@/lib/roles";
import {
  SKILL_DESCRIPTION_MAX,
  SKILL_LEVELS,
  SKILL_MARKET_MAX,
  SKILL_TASK_MAX,
  SKILL_TEAMS,
  type Skill,
  type SkillAssignment,
  type SkillHistoryRow,
  type SkillLevel,
  type SkillTeam,
} from "@/lib/skills-constants";

import { getT } from "@/lib/i18n/server";
import type { MessageKey, Vars } from "@/lib/i18n/translate";

/** Error text in the caller's language. */
async function tr(key: MessageKey, vars?: Vars): Promise<string> {
  return (await getT())(key, vars);
}

type Result<T> = { data: T | null; error: string | null };

export interface StaffSkillsView {
  member: { username: string; role: Role; job_role: string | null };
  skills: Skill[];
  levels: Record<string, SkillLevel>;
  /** This person's level changes, newest first. Empty until the history migration is applied. */
  history: SkillHistoryRow[];
  canEdit: boolean;
}

export interface SkillDetailView {
  skill: Skill;
  /** Every staff member, with their level on this skill (null = not applicable). */
  people: { username: string; role: Role; job_role: string | null; level: SkillLevel | null }[];
  /** Changes on this skill, newest first (latest 100). */
  history: SkillHistoryRow[];
  /** The same task in the same team for other markets / descriptions, with their levels. */
  siblings: Skill[];
  siblingAssignments: SkillAssignment[];
  /** Every assignment in this skill's team, so coverage can be measured against the team. */
  teamAssignments: SkillAssignment[];
  teamSkills: Skill[];
}

export interface SkillsOverview {
  staff: { username: string; role: Role; job_role: string | null }[];
  skills: Skill[];
  assignments: SkillAssignment[];
  /** Every history row, oldest first. Empty until the history migration is applied. */
  history: SkillHistoryRow[];
}

const PAGE = 1000;

/**
 * PostgREST caps a response at 1000 rows; staff_skills and the history will outgrow that, and a
 * silently truncated dashboard would be wrong, so page until a short page comes back.
 */
async function fetchAllRows<T>(
  query: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: { message: string; code?: string } | null }>,
): Promise<{ rows: T[]; error: { message: string; code?: string } | null }> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await query(from, from + PAGE - 1);
    if (error) return { rows, error };
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) return { rows, error: null };
  }
}

/** 42P01 = the table doesn't exist: sql/staff_skill_history_migration.sql isn't applied yet. */
function historyOrEmpty(res: { rows: SkillHistoryRow[]; error: { message: string; code?: string } | null }) {
  if (!res.error) return { rows: res.rows, error: null };
  const missing = res.error.code === "42P01" || res.error.code === "PGRST205" || /staff_skill_history/.test(res.error.message);
  return missing ? { rows: [], error: null } : { rows: [], error: res.error.message };
}

/**
 * Server actions are independently callable POST endpoints, so writes re-check the role
 * here rather than trusting the page to hide its controls.
 */
async function requireSkillsEditor() {
  const session = await getSession();
  if (!session) return { session: null, error: "Unauthorized" as const };
  if (!canManageProfiles(session.role)) return { session: null, error: "Forbidden" as const };
  return { session, error: null };
}

/** Any signed-in staff member can view anyone's skills. */
export async function getStaffSkills(username: string): Promise<Result<StaffSkillsView>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const client = await createClient();
  const [memberRes, skillsRes, levelsRes, historyRes] = await Promise.all([
    client.from("staff").select("username, role, job_role").eq("username", username).maybeSingle(),
    // "*" rather than a column list: the _zh columns only exist after sql/staff_language_migration.sql.
    client.from("skills").select("*").order("position"),
    client.from("staff_skills").select("skill_id, level").eq("username", username),
    fetchAllRows<SkillHistoryRow>((from, to) =>
      client
        .from("staff_skill_history")
        .select("*")
        .eq("username", username)
        .order("changed_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);
  const history = historyOrEmpty(historyRes);
  if (memberRes.error) return { data: null, error: memberRes.error.message };
  if (!memberRes.data) return { data: null, error: "Not found" };
  if (skillsRes.error) return { data: null, error: skillsRes.error.message };
  if (levelsRes.error) return { data: null, error: levelsRes.error.message };
  if (history.error) return { data: null, error: history.error };

  const levels: Record<string, SkillLevel> = {};
  for (const row of levelsRes.data ?? []) levels[row.skill_id] = row.level as SkillLevel;

  return {
    data: {
      member: { ...memberRes.data, role: toRole(memberRes.data.role) },
      skills: (skillsRes.data ?? []) as Skill[],
      levels,
      history: history.rows,
      canEdit: canManageProfiles(session.role),
    },
    error: null,
  };
}

/** `null` marks the skill not applicable to this person (deletes the row). */
export async function setStaffSkillLevel(
  username: string,
  skillId: string,
  level: SkillLevel | null,
): Promise<Result<null>> {
  const { session, error } = await requireSkillsEditor();
  if (error) return { data: null, error };
  if (level !== null && !SKILL_LEVELS.includes(level)) return { data: null, error: await tr("errors.invalidLevel") };

  const service = createServiceClient();
  const { error: dbError } =
    level === null
      ? await clearStaffSkill(service, username, skillId, session!.username)
      : await service.from("staff_skills").upsert({
          username,
          skill_id: skillId,
          level,
          updated_at: new Date().toISOString(),
          updated_by: session!.username,
        });

  return { data: null, error: dbError?.message ?? null };
}

/**
 * Stamps who made the change before deleting, so the history trigger (which only sees the old
 * row on DELETE) records the right person.
 */
async function clearStaffSkill(
  service: ReturnType<typeof createServiceClient>,
  username: string,
  skillId: string,
  actor: string,
) {
  const stamp = await service
    .from("staff_skills")
    .update({ updated_by: actor })
    .eq("username", username)
    .eq("skill_id", skillId);
  if (stamp.error) return stamp;
  return service.from("staff_skills").delete().eq("username", username).eq("skill_id", skillId);
}

/** Any signed-in staff member: the skill, who holds it at what level, and its change history. */
export async function getSkillDetail(skillId: string): Promise<Result<SkillDetailView>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if (!/^[0-9a-f-]{36}$/i.test(skillId)) return { data: null, error: "Not found" };

  const client = await createClient();
  const { data: skill, error: skillError } = await client.from("skills").select("*").eq("id", skillId).maybeSingle();
  if (skillError) return { data: null, error: skillError.message };
  if (!skill) return { data: null, error: "Not found" };

  const [staffRes, teamSkillsRes, historyRes] = await Promise.all([
    client.from("staff").select("username, role, job_role").order("username"),
    client.from("skills").select("*").eq("team", skill.team).order("position"),
    fetchAllRows<SkillHistoryRow>((from, to) =>
      client
        .from("staff_skill_history")
        .select("*")
        .eq("skill_id", skillId)
        .order("changed_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);
  if (staffRes.error) return { data: null, error: staffRes.error.message };
  if (teamSkillsRes.error) return { data: null, error: teamSkillsRes.error.message };
  const history = historyOrEmpty(historyRes);
  if (history.error) return { data: null, error: history.error };

  const teamSkills = (teamSkillsRes.data ?? []) as Skill[];
  const teamAssignmentsRes = await fetchAllRows<SkillAssignment>((from, to) =>
    client
      .from("staff_skills")
      .select("username, skill_id, level")
      .in("skill_id", teamSkills.map((s) => s.id))
      .order("username")
      .order("skill_id")
      .range(from, to),
  );
  if (teamAssignmentsRes.error) return { data: null, error: teamAssignmentsRes.error.message };
  const teamAssignments = teamAssignmentsRes.rows;

  const levelOf = new Map(teamAssignments.filter((a) => a.skill_id === skillId).map((a) => [a.username, a.level]));
  const task = (skill.task as string).toLowerCase();
  const siblings = teamSkills.filter((s) => s.id !== skillId && s.task.toLowerCase() === task);
  const siblingIds = new Set(siblings.map((s) => s.id));

  return {
    data: {
      skill: skill as Skill,
      people: (staffRes.data ?? []).map((m) => ({
        username: m.username,
        role: toRole(m.role),
        job_role: m.job_role,
        level: levelOf.get(m.username) ?? null,
      })),
      history: history.rows.slice(0, 100),
      siblings,
      siblingAssignments: teamAssignments.filter((a) => siblingIds.has(a.skill_id)),
      teamAssignments,
      teamSkills,
    },
    error: null,
  };
}

/** Admins and leaders only: everything the /team/skills overview needs, in one round-trip. */
export async function getSkillsOverview(): Promise<Result<SkillsOverview>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if (!canManageProfiles(session.role)) return { data: null, error: "Forbidden" };

  const client = await createClient();
  const [staffRes, skillsRes, assignmentsRes, historyRes] = await Promise.all([
    client.from("staff").select("username, role, job_role").order("username"),
    client.from("skills").select("*").order("position"),
    fetchAllRows<SkillAssignment>((from, to) =>
      client.from("staff_skills").select("username, skill_id, level").order("username").order("skill_id").range(from, to),
    ),
    fetchAllRows<SkillHistoryRow>((from, to) =>
      client.from("staff_skill_history").select("*").order("changed_at").order("id").range(from, to),
    ),
  ]);
  if (staffRes.error) return { data: null, error: staffRes.error.message };
  if (skillsRes.error) return { data: null, error: skillsRes.error.message };
  if (assignmentsRes.error) return { data: null, error: assignmentsRes.error.message };
  const history = historyOrEmpty(historyRes);
  if (history.error) return { data: null, error: history.error };

  return {
    data: {
      staff: (staffRes.data ?? []).map((m) => ({ username: m.username, role: toRole(m.role), job_role: m.job_role })),
      skills: (skillsRes.data ?? []) as Skill[],
      assignments: assignmentsRes.rows,
      history: history.rows,
    },
    error: null,
  };
}

export async function createSkill(input: {
  team: string;
  task: string;
  market: string;
  description: string;
  taskZh?: string;
  descriptionZh?: string;
}): Promise<Result<Skill>> {
  const { session, error } = await requireSkillsEditor();
  if (error) return { data: null, error };

  const team = input.team as SkillTeam;
  const task = input.task.trim();
  const market = input.market.trim();
  const description = input.description.trim();
  const taskZh = input.taskZh?.trim() ?? "";
  const descriptionZh = input.descriptionZh?.trim() ?? "";
  if (!SKILL_TEAMS.includes(team)) return { data: null, error: await tr("errors.pickTeam") };
  if (!task) return { data: null, error: await tr("errors.enterSkill") };
  if (task.length > SKILL_TASK_MAX || taskZh.length > SKILL_TASK_MAX) return { data: null, error: await tr("errors.skillTooLong", { max: SKILL_TASK_MAX }) };
  if (market.length > SKILL_MARKET_MAX) return { data: null, error: await tr("errors.marketTooLong", { max: SKILL_MARKET_MAX }) };
  if (description.length > SKILL_DESCRIPTION_MAX || descriptionZh.length > SKILL_DESCRIPTION_MAX) {
    return { data: null, error: await tr("errors.descriptionTooLong", { max: SKILL_DESCRIPTION_MAX }) };
  }

  const service = createServiceClient();
  const { data: last } = await service
    .from("skills")
    .select("position")
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error: dbError } = await service
    .from("skills")
    .insert({
      team,
      task,
      market: market || null,
      description: description || null,
      position: (last?.position ?? 0) + 1,
      created_by: session!.username,
      // Only sent when filled, so adding an English-only skill works before the _zh columns exist.
      ...(taskZh ? { task_zh: taskZh } : {}),
      ...(descriptionZh ? { description_zh: descriptionZh } : {}),
    })
    .select("*")
    .single();

  if (dbError) {
    return {
      data: null,
      error: dbError.code === "23505" ? await tr("errors.skillExists") : dbError.message,
    };
  }
  return { data: data as Skill, error: null };
}
