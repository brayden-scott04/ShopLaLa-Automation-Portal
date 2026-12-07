"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { toRole, type Role } from "@/lib/roles";
import { getT } from "@/lib/i18n/server";
import {
  dayIssue,
  parseStoredSchedule,
  workScheduleSchema,
  type WorkSchedule,
  type WorkScheduleInput,
} from "@/lib/work-schedule";

type Result<T> = { data: T | null; error: string | null };

export interface TeamScheduleEntry {
  username: string;
  role: Role;
  job_role: string | null;
  /** null = hasn't set a schedule yet. */
  schedule: WorkSchedule | null;
}

export interface TeamSchedules {
  people: TeamScheduleEntry[];
  teams: { id: string; name: string; members: string[] }[];
  me: string;
}

// staff_work_schedules has RLS on with no policies: the service client is used after the session
// check. A missing table (migration not run yet) reads as "nobody has a schedule".
const MISSING_TABLE = "42P01";

function isMissingTable(error: { code?: string; message: string } | null) {
  if (!error) return false;
  if (error.code === MISSING_TABLE) return true;
  return /staff_work_schedules/.test(error.message) && /does not exist|schema cache/.test(error.message);
}

/** Anyone signed in can read anyone's schedule. `null` data = not set. */
export async function getWorkSchedule(username: string): Promise<Result<WorkSchedule | null>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const { data, error } = await createServiceClient()
    .from("staff_work_schedules")
    .select("timezone, days, updated_at")
    .eq("username", username)
    .maybeSingle();
  if (isMissingTable(error)) return { data: null, error: null };
  if (error) return { data: null, error: error.message };
  return { data: data ? parseStoredSchedule(data) : null, error: null };
}

export async function getMyWorkSchedule(): Promise<Result<{ username: string; schedule: WorkSchedule | null }>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const { data, error } = await getWorkSchedule(session.username);
  if (error) return { data: null, error };
  return { data: { username: session.username, schedule: data }, error: null };
}

/** Saves the caller's own schedule. Nobody can write someone else's. */
export async function saveMyWorkSchedule(input: WorkScheduleInput): Promise<Result<WorkSchedule>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const t = await getT();

  const parsed = workScheduleSchema.safeParse(input);
  if (!parsed.success) return { data: null, error: t("errors.workScheduleInvalid") };
  if (parsed.data.days.some((d) => dayIssue(d) !== null)) {
    return { data: null, error: t("errors.workScheduleInvalid") };
  }
  // Off days keep their times and breaks, so switching a day back on restores them.
  const days = parsed.data.days.map((d) => ({ ...d, breaks: d.breaks.map((b) => ({ ...b, label: b.label.trim() })) }));

  const { data, error } = await createServiceClient()
    .from("staff_work_schedules")
    .upsert(
      { username: session.username, timezone: parsed.data.timezone, days, updated_at: new Date().toISOString() },
      { onConflict: "username" },
    )
    .select("timezone, days, updated_at")
    .single();
  if (isMissingTable(error)) return { data: null, error: t("errors.workScheduleNotReady") };
  if (error) return { data: null, error: error.code === "23503" ? t("errors.workScheduleNoAccount") : error.message };
  return { data: parseStoredSchedule(data), error: null };
}

/** Everything /team/schedule needs: every staff member, their schedule (or null) and the teams. */
export async function getTeamSchedules(): Promise<Result<TeamSchedules>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const client = createServiceClient();
  const [staffRes, schedRes, teamsRes, membersRes] = await Promise.all([
    client.from("staff").select("username, role, job_role").order("username"),
    client.from("staff_work_schedules").select("username, timezone, days, updated_at"),
    client.from("teams").select("id, name").order("name"),
    client.from("team_members").select("team_id, username"),
  ]);
  if (staffRes.error) return { data: null, error: staffRes.error.message };
  if (schedRes.error && !isMissingTable(schedRes.error)) return { data: null, error: schedRes.error.message };
  // Teams are only a filter: if they can't be read, the page still works without it.
  const members = membersRes.data ?? [];

  const byUser = new Map((schedRes.data ?? []).map((r) => [r.username as string, parseStoredSchedule(r)]));
  return {
    data: {
      people: (staffRes.data ?? []).map((s) => ({
        username: s.username as string,
        role: toRole(s.role),
        job_role: (s.job_role as string | null) ?? null,
        schedule: byUser.get(s.username as string) ?? null,
      })),
      teams: (teamsRes.data ?? []).map((team) => ({
        id: team.id as string,
        name: team.name as string,
        members: members.filter((m) => m.team_id === team.id).map((m) => m.username as string),
      })),
      me: session.username,
    },
    error: null,
  };
}
