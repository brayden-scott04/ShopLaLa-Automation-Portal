"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { canManageProfiles, toRole, type Role } from "@/lib/roles";
import { TEAM_NAME_MAX, type TeamWithMembers } from "@/lib/staff-profile-constants";
import { listProfileTasks, type ProfileTask } from "@/lib/actions/tasks";

import { getT } from "@/lib/i18n/server";
import type { MessageKey, Vars } from "@/lib/i18n/translate";

/** Error text in the caller's language. */
async function tr(key: MessageKey, vars?: Vars): Promise<string> {
  return (await getT())(key, vars);
}

type Result<T> = { data: T | null; error: string | null };

export interface StaffProfile {
  member: {
    username: string;
    role: Role;
    job_role: string | null;
    people_manager: string | null;
    profile_reviewed_on: string | null;
  };
  functionalManagers: string[];
  /** Teams this person belongs to, with every member of each. */
  teams: TeamWithMembers[];
  /** Every team, for the "Add to team" picker. */
  allTeams: { id: string; name: string }[];
  /**
   * The person's non-personal Tasks (owned or assigned), for "Current tasks & projects".
   * null for viewers who aren't admins or leaders: they don't get the section at all.
   */
  tasks: ProfileTask[] | null;
  /** All staff usernames, for the manager and member pickers. */
  directory: string[];
  canEdit: boolean;
}

/**
 * Server actions are independently callable POST endpoints, so every write re-checks the role
 * here rather than trusting the page to hide its controls.
 */
async function requireProfileEditor() {
  const session = await getSession();
  if (!session) return { session: null, error: "Unauthorized" as const };
  if (!canManageProfiles(session.role)) return { session: null, error: "Forbidden" as const };
  return { session, error: null };
}

async function friendlyError(error: { message: string; code?: string } | null): Promise<string | null> {
  if (!error) return null;
  if (error.code === "23503") return tr("errors.staffOrPriorityGone");
  if (error.code === "23514") return tr("errors.ownManager");
  return error.message;
}

/** Any signed-in staff member can view anyone's profile. */
export async function getStaffProfile(username: string): Promise<Result<StaffProfile>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const client = await createClient();
  const canEdit = canManageProfiles(session.role);
  const [memberRes, fmRes, myTeamsRes, allTeamsRes, dirRes, tasksRes] = await Promise.all([
    client
      .from("staff")
      .select("username, role, job_role, people_manager, profile_reviewed_on")
      .eq("username", username)
      .maybeSingle(),
    client.from("staff_functional_managers").select("manager_username").eq("username", username).order("position"),
    client.from("team_members").select("team_id").eq("username", username),
    client.from("teams").select("id, name").order("name"),
    client.from("staff").select("username").order("username"),
    canEdit ? listProfileTasks(username) : Promise.resolve({ data: null, error: null }),
  ]);
  for (const res of [memberRes, fmRes, myTeamsRes, allTeamsRes, dirRes]) {
    if (res.error) return { data: null, error: res.error.message };
  }
  if (!memberRes.data) return { data: null, error: "Not found" };
  if (tasksRes.error) return { data: null, error: tasksRes.error };

  const teamIds = (myTeamsRes.data ?? []).map((t) => t.team_id as string);
  let teams: TeamWithMembers[] = [];
  if (teamIds.length > 0) {
    const { data: members, error } = await client
      .from("team_members")
      .select("team_id, username")
      .in("team_id", teamIds)
      .order("username");
    if (error) return { data: null, error: error.message };
    teams = (allTeamsRes.data ?? [])
      .filter((t) => teamIds.includes(t.id))
      .map((t) => ({
        id: t.id,
        name: t.name,
        members: (members ?? []).filter((m) => m.team_id === t.id).map((m) => m.username as string),
      }));
  }

  return {
    data: {
      member: { ...memberRes.data, role: toRole(memberRes.data.role) },
      functionalManagers: (fmRes.data ?? []).map((r) => r.manager_username as string),
      teams,
      allTeams: allTeamsRes.data ?? [],
      tasks: tasksRes.data,
      directory: (dirRes.data ?? []).map((r) => r.username as string),
      canEdit,
    },
    error: null,
  };
}

// ── Reporting lines ─────────────────────────────────────────────────────────

export async function setPeopleManager(username: string, manager: string | null): Promise<Result<null>> {
  const { error } = await requireProfileEditor();
  if (error) return { data: null, error };
  if (manager === username) return { data: null, error: await tr("errors.ownManager") };

  const { error: dbError } = await createServiceClient()
    .from("staff")
    .update({ people_manager: manager || null })
    .eq("username", username);
  return { data: null, error: await friendlyError(dbError) };
}

export async function addFunctionalManager(username: string, manager: string): Promise<Result<null>> {
  const { error } = await requireProfileEditor();
  if (error) return { data: null, error };
  if (manager === username) return { data: null, error: await tr("errors.ownManager") };

  const service = createServiceClient();
  const { data: last } = await service
    .from("staff_functional_managers")
    .select("position")
    .eq("username", username)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error: dbError } = await service
    .from("staff_functional_managers")
    .upsert({ username, manager_username: manager, position: (last?.position ?? 0) + 1 });
  return { data: null, error: await friendlyError(dbError) };
}

export async function removeFunctionalManager(username: string, manager: string): Promise<Result<null>> {
  const { error } = await requireProfileEditor();
  if (error) return { data: null, error };

  const { error: dbError } = await createServiceClient()
    .from("staff_functional_managers")
    .delete()
    .eq("username", username)
    .eq("manager_username", manager);
  return { data: null, error: await friendlyError(dbError) };
}

/** `date` is "YYYY-MM-DD", or null to clear. */
export async function setProfileReviewedOn(username: string, date: string | null): Promise<Result<null>> {
  const { error } = await requireProfileEditor();
  if (error) return { data: null, error };
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { data: null, error: await tr("errors.invalidDate") };

  const { error: dbError } = await createServiceClient()
    .from("staff")
    .update({ profile_reviewed_on: date || null })
    .eq("username", username);
  return { data: null, error: await friendlyError(dbError) };
}

// ── Teams ───────────────────────────────────────────────────────────────────

export async function createTeam(name: string): Promise<Result<{ id: string; name: string }>> {
  const { session, error } = await requireProfileEditor();
  if (error) return { data: null, error };

  const trimmed = name.trim();
  if (!trimmed) return { data: null, error: await tr("errors.enterTeamName") };
  if (trimmed.length > TEAM_NAME_MAX) return { data: null, error: await tr("errors.teamNameTooLong", { max: TEAM_NAME_MAX }) };

  const { data, error: dbError } = await createServiceClient()
    .from("teams")
    .insert({ name: trimmed, created_by: session!.username })
    .select("id, name")
    .single();
  if (dbError?.code === "23505") return { data: null, error: await tr("errors.teamExists") };
  return { data, error: await friendlyError(dbError) };
}

export async function addTeamMember(teamId: string, username: string): Promise<Result<null>> {
  const { error } = await requireProfileEditor();
  if (error) return { data: null, error };

  const { error: dbError } = await createServiceClient()
    .from("team_members")
    .upsert({ team_id: teamId, username }, { ignoreDuplicates: true });
  return { data: null, error: await friendlyError(dbError) };
}

/** Removing the last member also deletes the team, so empty teams don't pile up in the picker. */
export async function removeTeamMember(teamId: string, username: string): Promise<Result<null>> {
  const { error } = await requireProfileEditor();
  if (error) return { data: null, error };

  const service = createServiceClient();
  const { error: dbError } = await service.from("team_members").delete().eq("team_id", teamId).eq("username", username);
  if (dbError) return { data: null, error: await friendlyError(dbError) };

  const { count } = await service.from("team_members").select("username", { count: "exact", head: true }).eq("team_id", teamId);
  if (count === 0) await service.from("teams").delete().eq("id", teamId);
  return { data: null, error: null };
}
