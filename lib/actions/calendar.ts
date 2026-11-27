"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { requireItemEdit } from "@/lib/permissions";
import {
  TASK_COLORS,
  REPEAT_FREQS,
  type TaskColorKey,
  type CalendarRole,
  type CalendarMemberRole,
  type RepeatRule,
  type TaskException,
  CALENDAR_MEMBER_ROLES,
  SHARED_CALENDAR_ID,
  HOLIDAYS_CALENDAR_ID,
  HOLIDAYS_CALENDAR_NAME,
  fixedColorForCalendar,
  isUninvolved,
} from "@/lib/calendar-constants";
import { getHolidayTasks } from "@/lib/holidays";
import { addDays, diffDays } from "@/lib/calendar-date-utils";
import { expandTask } from "@/lib/calendar-recurrence";
import { notify, pushChange, timeValue } from "@/lib/notify";
import {
  calendarLink,
  isPingableCalendarName,
  PING_COOLDOWN_MS,
  type NotificationChange,
} from "@/lib/notifications-constants";

const TASK_COLUMNS =
  "id, calendar_id, title, notes, event_date, due_date, color, created_by, created_at, repeat_freq, repeat_interval, repeat_weekdays, repeat_until, repeat_month_week, repeat_month_weekday, start_time, end_time";

const MAX_NAME_LENGTH = 60;

export interface CalendarSummary {
  id: string;
  name: string;
  ownerUsername: string;
  myRole: CalendarRole;
  createdAt: string;
}

export interface CalendarMember {
  username: string;
  role: CalendarMemberRole;
  addedAt: string;
}

export interface CalendarTask {
  id: string;
  calendarId: string;
  calendarName: string;
  title: string;
  notes: string | null;
  eventDate: string;
  dueDate: string | null;
  color: TaskColorKey;
  createdBy: string;
  assignees: string[];
  /** People outside the calendar this one task is shared with. Empty on tasks shared with you. */
  sharedWith: string[];
  createdAt: string;
  repeat: RepeatRule | null;
  /** "HH:MM"; null start = all-day. End time is only ever set alongside a start time. */
  startTime: string | null;
  endTime: string | null;
  /** Set on expanded occurrences of a recurring task: the occurrence's own start date. */
  occurrenceDate?: string;
  /** On occurrences: the series' own anchor dates (what the edit form must show). */
  seriesEventDate?: string;
  seriesDueDate?: string | null;
  /** On a series row: per-occurrence edits/removals keyed by occurrence date. */
  exceptions?: Record<string, TaskException>;
  /** On an occurrence: it carries edits that differ from the series. */
  isException?: boolean;
}

export type DeleteScope = "this" | "following" | "all";

export interface OccurrenceUpdate {
  title: string;
  notes: string | null;
  startTime: string | null;
  endTime: string | null;
}

export interface TaskInput {
  calendarId: string;
  title: string;
  notes?: string | null;
  eventDate: string;
  dueDate?: string | null;
  color: TaskColorKey;
  assigneeUsernames?: string[];
  sharedWithUsernames?: string[];
  repeat?: RepeatRule | null;
  startTime?: string | null;
  endTime?: string | null;
}

export interface TaskUpdate {
  /** Moves the task (with its exceptions and shares) to another calendar. */
  calendarId?: string;
  title?: string;
  notes?: string | null;
  eventDate?: string;
  dueDate?: string | null;
  color?: TaskColorKey;
  assigneeUsernames?: string[];
  sharedWithUsernames?: string[];
  repeat?: RepeatRule | null;
  startTime?: string | null;
  endTime?: string | null;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function validateTimes(
  startTime: string | null | undefined,
  endTime: string | null | undefined,
  eventDate: string,
  dueDate: string | null | undefined
): string | null {
  if (startTime && !TIME_RE.test(startTime)) return "Invalid start time";
  if (endTime && !TIME_RE.test(endTime)) return "Invalid end time";
  if (endTime && !startTime) return "Set a start time before an end time";
  const sameDay = !dueDate || dueDate === eventDate;
  if (startTime && endTime && sameDay && endTime < startTime) return "End time can't be before the start time";
  return null;
}

function validateRepeat(repeat: RepeatRule | null | undefined, eventDate: string): string | null {
  if (!repeat) return null;
  if (!REPEAT_FREQS.includes(repeat.freq)) return "Invalid repeat frequency";
  if (!Number.isInteger(repeat.interval) || repeat.interval < 1 || repeat.interval > 999) {
    return "Repeat interval must be at least 1";
  }
  if (repeat.weekdays && repeat.weekdays.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
    return "Invalid repeat weekdays";
  }
  if (repeat.until && repeat.until < eventDate) return "Repeat end can't be before the start date";
  if (repeat.monthWeek != null || repeat.monthWeekday != null) {
    if (repeat.freq !== "monthly") return "Nth-weekday only applies to monthly repeats";
    if (repeat.monthWeek == null || ![1, 2, 3, 4, -1].includes(repeat.monthWeek)) return "Invalid week of month";
    if (repeat.monthWeekday == null || !Number.isInteger(repeat.monthWeekday) || repeat.monthWeekday < 0 || repeat.monthWeekday > 6) {
      return "Invalid weekday";
    }
  }
  return null;
}

function repeatColumns(repeat: RepeatRule | null | undefined) {
  if (!repeat) {
    return {
      repeat_freq: null,
      repeat_interval: 1,
      repeat_weekdays: null,
      repeat_until: null,
      repeat_month_week: null,
      repeat_month_weekday: null,
    };
  }
  const nth = repeat.freq === "monthly" && repeat.monthWeek != null && repeat.monthWeekday != null;
  return {
    repeat_freq: repeat.freq,
    repeat_interval: repeat.interval,
    repeat_weekdays: repeat.freq === "weekly" && repeat.weekdays?.length ? repeat.weekdays : null,
    repeat_until: repeat.until || null,
    repeat_month_week: nth ? repeat.monthWeek : null,
    repeat_month_weekday: nth ? repeat.monthWeekday : null,
  };
}

type AccessResult = { role: CalendarRole; ownerUsername: string; calendarName: string } | { error: string };

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

async function requireCalendarAccess(
  client: SupabaseServerClient,
  calendarId: string,
  username: string
): Promise<AccessResult> {
  const { data: cal, error } = await client
    .from("calendars")
    .select("owner_username, name")
    .eq("id", calendarId)
    .maybeSingle();
  if (error) return { error: error.message };
  if (!cal) return { error: "Calendar not found" };
  if (cal.owner_username === username) {
    return { role: "owner", ownerUsername: cal.owner_username, calendarName: cal.name };
  }

  const { data: member, error: memberError } = await client
    .from("calendar_members")
    .select("role")
    .eq("calendar_id", calendarId)
    .eq("username", username)
    .maybeSingle();
  if (memberError) return { error: memberError.message };
  if (!member) return { error: "You don't have access to this calendar" };

  return { role: member.role as CalendarRole, ownerUsername: cal.owner_username, calendarName: cal.name };
}

async function requireEditorAccess(
  client: SupabaseServerClient,
  calendarId: string,
  username: string
): Promise<AccessResult> {
  const access = await requireCalendarAccess(client, calendarId, username);
  if ("error" in access) return access;
  if (access.role === "viewer") return { error: "You only have view access to this calendar" };
  return access;
}

/**
 * Editor access to the task's calendar **and** being involved in the task: a task with assignees
 * can only be changed by them or its creator (see `isUninvolved`). Everyone else sees it greyed
 * out and read-only.
 */
async function requireTaskEditAccess(
  client: SupabaseServerClient,
  task: { id: string; calendar_id: string; created_by: string },
  username: string
): Promise<AccessResult> {
  const access = await requireEditorAccess(client, task.calendar_id, username);
  if ("error" in access) return access;
  if (task.created_by !== username) {
    const assignees = (await loadAssignees(client, [task.id])).get(task.id) ?? [];
    if (isUninvolved({ assignees, createdBy: task.created_by }, username)) {
      return { error: "You're not assigned to this, so you can only view it" };
    }
  }
  return access;
}

interface AccessibleCalendar {
  role: CalendarRole;
  name: string;
  ownerUsername: string;
  createdAt: string;
}

/** Every calendar the user can see (owned + shared-with-them), keyed by id. */
async function getAccessibleCalendarMap(
  client: SupabaseServerClient,
  username: string
): Promise<Map<string, AccessibleCalendar>> {
  const map = new Map<string, AccessibleCalendar>();

  const [{ data: owned }, { data: memberRows }] = await Promise.all([
    client.from("calendars").select("id, name, owner_username, created_at").eq("owner_username", username),
    client
      .from("calendar_members")
      .select("role, calendars(id, name, owner_username, created_at)")
      .eq("username", username),
  ]);

  (owned ?? []).forEach((c) => {
    map.set(c.id, { role: "owner", name: c.name, ownerUsername: c.owner_username, createdAt: c.created_at });
  });
  (memberRows ?? []).forEach((r) => {
    const cal = Array.isArray(r.calendars) ? r.calendars[0] : r.calendars;
    if (cal) {
      map.set(cal.id, {
        role: r.role as CalendarRole,
        name: cal.name,
        ownerUsername: cal.owner_username,
        createdAt: cal.created_at,
      });
    }
  });

  return map;
}

async function loadAssignees(
  client: SupabaseServerClient,
  taskIds: string[]
): Promise<Map<string, string[]>> {
  const assigneesByTask = new Map<string, string[]>();
  if (taskIds.length === 0) return assigneesByTask;

  const { data } = await client
    .from("calendar_task_assignees")
    .select("task_id, username")
    .in("task_id", taskIds);

  (data ?? []).forEach((row) => {
    const list = assigneesByTask.get(row.task_id) ?? [];
    list.push(row.username);
    assigneesByTask.set(row.task_id, list);
  });

  return assigneesByTask;
}

/** Per-occurrence edits/removals for the given series, keyed by task id then occurrence date. */
async function loadExceptions(
  client: SupabaseServerClient,
  taskIds: string[]
): Promise<Map<string, Record<string, TaskException>>> {
  const byTask = new Map<string, Record<string, TaskException>>();
  if (taskIds.length === 0) return byTask;

  const { data } = await client
    .from("calendar_task_exceptions")
    .select("task_id, occurrence_date, is_deleted, title, notes, time_overridden, start_time, end_time")
    .in("task_id", taskIds);

  (data ?? []).forEach((row) => {
    const map = byTask.get(row.task_id) ?? {};
    map[row.occurrence_date] = {
      isDeleted: row.is_deleted,
      title: row.title,
      notes: row.notes,
      timeOverridden: row.time_overridden,
      startTime: row.start_time ? row.start_time.slice(0, 5) : null,
      endTime: row.end_time ? row.end_time.slice(0, 5) : null,
    };
    byTask.set(row.task_id, map);
  });

  return byTask;
}

async function loadShares(
  client: SupabaseServerClient,
  taskIds: string[]
): Promise<Map<string, string[]>> {
  const sharesByTask = new Map<string, string[]>();
  if (taskIds.length === 0) return sharesByTask;

  const { data } = await client
    .from("calendar_task_shares")
    .select("task_id, username")
    .in("task_id", taskIds);

  (data ?? []).forEach((row) => {
    const list = sharesByTask.get(row.task_id) ?? [];
    list.push(row.username);
    sharesByTask.set(row.task_id, list);
  });

  return sharesByTask;
}

/** Tasks shared with the user one by one, from calendars they can't otherwise see. */
async function loadSharedInTaskRows(
  client: SupabaseServerClient,
  username: string,
  accessible: Map<string, AccessibleCalendar>
) {
  const { data: shareRows } = await client
    .from("calendar_task_shares")
    .select("task_id")
    .eq("username", username);
  const ids = (shareRows ?? []).map((r) => r.task_id);
  if (ids.length === 0) return [];

  const { data } = await client.from("calendar_tasks").select(TASK_COLUMNS).in("id", ids);
  return (data ?? []).filter((t) => !accessible.has(t.calendar_id));
}

/** Same window test the range queries run in SQL, for rows fetched by id. */
function rowTouchesRange(
  row: { event_date: string; due_date: string | null; repeat_freq: string | null; repeat_until: string | null },
  startDate: string,
  endDate: string
): boolean {
  if (row.event_date > endDate) return false;
  if (row.repeat_freq) return !row.repeat_until || row.repeat_until >= startDate;
  return row.event_date >= startDate || (!!row.due_date && row.due_date >= startDate);
}

/**
 * Cleans a share list for a task in `calendarId`: drops the caller and anyone who
 * already sees the calendar, and rejects usernames that aren't staff.
 */
async function resolveShares(
  client: SupabaseServerClient,
  calendarId: string,
  ownerUsername: string,
  usernames: string[],
  self: string
): Promise<{ usernames: string[] } | { error: string }> {
  const wanted = Array.from(new Set(usernames.map((u) => u.trim().toLowerCase()).filter(Boolean)));
  if (wanted.length === 0) return { usernames: [] };

  const [{ data: members }, { data: staffRows, error: staffError }] = await Promise.all([
    client.from("calendar_members").select("username").eq("calendar_id", calendarId),
    client.from("staff").select("username").in("username", wanted),
  ]);
  if (staffError) return { error: staffError.message };
  const known = new Set((staffRows ?? []).map((s) => s.username));
  if (wanted.some((u) => !known.has(u))) return { error: "Can only share with existing staff members" };

  const hasAccess = new Set([self, ownerUsername, ...(members ?? []).map((m) => m.username)]);
  return { usernames: wanted.filter((u) => !hasAccess.has(u)) };
}

// ---- Calendars ----

export async function getMyCalendars(): Promise<{ data: CalendarSummary[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const client = await createClient();
  const accessible = await getAccessibleCalendarMap(client, session.username);

  const data: CalendarSummary[] = Array.from(accessible.entries()).map(([id, c]) => ({
    id,
    name: c.name,
    ownerUsername: c.ownerUsername,
    myRole: c.role,
    createdAt: c.createdAt,
  }));

  data.sort((a, b) => {
    if (a.myRole === "owner" && b.myRole !== "owner") return -1;
    if (a.myRole !== "owner" && b.myRole === "owner") return 1;
    return a.createdAt.localeCompare(b.createdAt);
  });

  // Tasks shared one by one show under a read-only virtual calendar, listed last.
  const sharedIn = await loadSharedInTaskRows(client, session.username, accessible);
  if (sharedIn.length > 0) {
    data.push({
      id: SHARED_CALENDAR_ID,
      name: "Shared with me",
      ownerUsername: "",
      myRole: "viewer",
      createdAt: "",
    });
  }

  // Public holidays: built in for everyone, read-only.
  data.push({
    id: HOLIDAYS_CALENDAR_ID,
    name: HOLIDAYS_CALENDAR_NAME,
    ownerUsername: "",
    myRole: "viewer",
    createdAt: "",
  });

  return { data, error: null };
}

export async function createCalendar(
  name: string
): Promise<{ data: CalendarSummary | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const trimmed = name.trim();
  if (!trimmed) return { data: null, error: "Calendar name is required" };
  if (trimmed.length > MAX_NAME_LENGTH) return { data: null, error: "Calendar name is too long" };

  const service = createServiceClient();
  const { data, error } = await service
    .from("calendars")
    .insert({ owner_username: session.username, name: trimmed })
    .select("id, name, owner_username, created_at")
    .single();
  if (error) return { data: null, error: error.message };

  return {
    data: {
      id: data.id,
      name: data.name,
      ownerUsername: data.owner_username,
      myRole: "owner",
      createdAt: data.created_at,
    },
    error: null,
  };
}

export async function renameCalendar(
  calendarId: string,
  name: string
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const trimmed = name.trim();
  if (!trimmed) return { data: null, error: "Calendar name is required" };
  if (trimmed.length > MAX_NAME_LENGTH) return { data: null, error: "Calendar name is too long" };

  const service = createServiceClient();
  const { data, error } = await service
    .from("calendars")
    .update({ name: trimmed })
    .eq("id", calendarId)
    .eq("owner_username", session.username)
    .select("id")
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: "Only the calendar owner can rename it" };

  return { data: { ok: true }, error: null };
}

export async function deleteCalendar(
  calendarId: string
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const service = createServiceClient();
  const { data, error } = await service
    .from("calendars")
    .delete()
    .eq("id", calendarId)
    .eq("owner_username", session.username)
    .select("id")
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: "Only the calendar owner can delete it" };

  return { data: { ok: true }, error: null };
}

// ---- Calendar members (per-calendar sharing) ----

export async function getCalendarMembers(
  calendarId: string
): Promise<{ data: CalendarMember[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const client = await createClient();
  const access = await requireCalendarAccess(client, calendarId, session.username);
  if ("error" in access) return { data: null, error: access.error };

  const { data, error } = await client
    .from("calendar_members")
    .select("username, role, added_at")
    .eq("calendar_id", calendarId)
    .order("added_at", { ascending: true });
  if (error) return { data: null, error: error.message };

  return {
    data: data.map((m) => ({
      username: m.username,
      role: m.role as CalendarMemberRole,
      addedAt: m.added_at,
    })),
    error: null,
  };
}

export async function addCalendarMember(
  calendarId: string,
  username: string,
  role: CalendarMemberRole
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const normalized = username.trim().toLowerCase();
  if (!normalized) return { data: null, error: "Username is required" };
  if (!CALENDAR_MEMBER_ROLES.includes(role)) return { data: null, error: "Invalid role" };
  if (normalized === session.username) {
    return { data: null, error: "You already own this calendar" };
  }

  const client = await createClient();
  const { data: cal, error: calError } = await client
    .from("calendars")
    .select("owner_username")
    .eq("id", calendarId)
    .maybeSingle();
  if (calError) return { data: null, error: calError.message };
  if (!cal) return { data: null, error: "Calendar not found" };
  if (cal.owner_username !== session.username) {
    return { data: null, error: "Only the calendar owner can manage access" };
  }

  const { data: staffRow, error: staffError } = await client
    .from("staff")
    .select("username")
    .eq("username", normalized)
    .maybeSingle();
  if (staffError) return { data: null, error: staffError.message };
  if (!staffRow) return { data: null, error: "No staff member with that username" };

  const service = createServiceClient();
  const { error: insertError } = await service
    .from("calendar_members")
    .insert({ calendar_id: calendarId, username: normalized, role });
  if (insertError) {
    if (insertError.code === "23505") return { data: null, error: "That person already has access" };
    return { data: null, error: insertError.message };
  }

  return { data: { ok: true }, error: null };
}

export async function addCalendarMembers(
  calendarId: string,
  usernames: string[],
  role: CalendarMemberRole
): Promise<{ data: { added: number } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };
  if (!CALENDAR_MEMBER_ROLES.includes(role)) return { data: null, error: "Invalid role" };

  const normalized = Array.from(new Set(usernames.map((u) => u.trim().toLowerCase()).filter(Boolean))).filter(
    (u) => u !== session.username
  );
  if (normalized.length === 0) return { data: null, error: "Select at least one person" };

  const client = await createClient();
  const { data: cal, error: calError } = await client
    .from("calendars")
    .select("owner_username")
    .eq("id", calendarId)
    .maybeSingle();
  if (calError) return { data: null, error: calError.message };
  if (!cal) return { data: null, error: "Calendar not found" };
  if (cal.owner_username !== session.username) {
    return { data: null, error: "Only the calendar owner can manage access" };
  }

  const { data: staffRows, error: staffError } = await client
    .from("staff")
    .select("username")
    .in("username", normalized);
  if (staffError) return { data: null, error: staffError.message };
  const valid = (staffRows ?? []).map((s) => s.username);
  if (valid.length === 0) return { data: null, error: "No matching staff members" };

  const service = createServiceClient();
  const { error: insertError } = await service
    .from("calendar_members")
    .upsert(
      valid.map((username) => ({ calendar_id: calendarId, username, role })),
      { onConflict: "calendar_id,username", ignoreDuplicates: true }
    );
  if (insertError) return { data: null, error: insertError.message };

  return { data: { added: valid.length }, error: null };
}

export async function updateCalendarMemberRole(
  calendarId: string,
  username: string,
  role: CalendarMemberRole
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };
  if (!CALENDAR_MEMBER_ROLES.includes(role)) return { data: null, error: "Invalid role" };

  const client = await createClient();
  const { data: cal, error: calError } = await client
    .from("calendars")
    .select("owner_username")
    .eq("id", calendarId)
    .maybeSingle();
  if (calError) return { data: null, error: calError.message };
  if (!cal || cal.owner_username !== session.username) {
    return { data: null, error: "Only the calendar owner can manage access" };
  }

  const service = createServiceClient();
  const { data, error } = await service
    .from("calendar_members")
    .update({ role })
    .eq("calendar_id", calendarId)
    .eq("username", username)
    .select("username")
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: "That person doesn't have access to this calendar" };

  return { data: { ok: true }, error: null };
}

export async function removeCalendarMember(
  calendarId: string,
  username: string
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const client = await createClient();
  const { data: cal, error: calError } = await client
    .from("calendars")
    .select("owner_username")
    .eq("id", calendarId)
    .maybeSingle();
  if (calError) return { data: null, error: calError.message };
  if (!cal || cal.owner_username !== session.username) {
    return { data: null, error: "Only the calendar owner can manage access" };
  }

  const service = createServiceClient();
  const { error } = await service
    .from("calendar_members")
    .delete()
    .eq("calendar_id", calendarId)
    .eq("username", username);
  if (error) return { data: null, error: error.message };

  return { data: { ok: true }, error: null };
}

// ---- Tasks ----

function toCalendarTask(
  row: {
    id: string;
    calendar_id: string;
    title: string;
    notes: string | null;
    event_date: string;
    due_date: string | null;
    color: string;
    created_by: string;
    created_at: string;
    repeat_freq: string | null;
    repeat_interval: number | null;
    repeat_weekdays: number[] | null;
    repeat_until: string | null;
    repeat_month_week: number | null;
    repeat_month_weekday: number | null;
    start_time: string | null;
    end_time: string | null;
  },
  calendarName: string,
  assignees: string[],
  sharedWith: string[] = []
): CalendarTask {
  return {
    id: row.id,
    calendarId: row.calendar_id,
    calendarName,
    title: row.title,
    notes: row.notes,
    eventDate: row.event_date,
    dueDate: row.due_date,
    color: fixedColorForCalendar(calendarName) ?? (row.color as TaskColorKey),
    createdBy: row.created_by,
    assignees,
    sharedWith,
    createdAt: row.created_at,
    startTime: row.start_time ? row.start_time.slice(0, 5) : null,
    endTime: row.end_time ? row.end_time.slice(0, 5) : null,
    repeat: row.repeat_freq
      ? {
          freq: row.repeat_freq as RepeatRule["freq"],
          interval: row.repeat_interval ?? 1,
          weekdays: row.repeat_weekdays,
          until: row.repeat_until,
          monthWeek: row.repeat_month_week,
          monthWeekday: row.repeat_month_weekday,
        }
      : null,
  };
}

type TaskRow = Awaited<ReturnType<typeof loadSharedInTaskRows>>[number];

/**
 * Turns task rows into CalendarTasks with assignees, shares and exceptions. `sharedRows`
 * (tasks shared with the caller one by one) land on the virtual Shared-with-me calendar
 * and don't reveal who else they're shared with.
 */
async function hydrateTasks(
  client: SupabaseServerClient,
  ownRows: TaskRow[],
  sharedRows: TaskRow[],
  accessible: Map<string, AccessibleCalendar>
): Promise<CalendarTask[]> {
  const all = [...ownRows, ...sharedRows];
  const [assigneesByTask, sharesByTask, exceptionsByTask] = await Promise.all([
    loadAssignees(client, all.map((t) => t.id)),
    loadShares(client, ownRows.map((t) => t.id)),
    loadExceptions(client, all.filter((t) => t.repeat_freq).map((t) => t.id)),
  ]);

  const sharedIds = new Set(sharedRows.map((t) => t.id));
  return all.map((t) => {
    const assignees = assigneesByTask.get(t.id) ?? [];
    const task = sharedIds.has(t.id)
      ? { ...toCalendarTask(t, `Shared by ${t.created_by}`, assignees), calendarId: SHARED_CALENDAR_ID }
      : toCalendarTask(t, accessible.get(t.calendar_id)?.name ?? "", assignees, sharesByTask.get(t.id) ?? []);
    const exceptions = exceptionsByTask.get(t.id);
    return exceptions ? { ...task, exceptions } : task;
  });
}

export async function getTasksForRange(
  calendarIds: string[],
  startDate: string,
  endDate: string
): Promise<{ data: CalendarTask[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const client = await createClient();
  const accessible = await getAccessibleCalendarMap(client, session.username);
  const targetIds = calendarIds.filter((id) => accessible.has(id));
  const wantShared = calendarIds.includes(SHARED_CALENDAR_ID);
  const holidays = calendarIds.includes(HOLIDAYS_CALENDAR_ID) ? getHolidayTasks(startDate, endDate) : [];
  if (targetIds.length === 0 && !wantShared) return { data: holidays, error: null };

  let rows: TaskRow[] = [];
  if (targetIds.length > 0) {
    const { data: tasks, error } = await client
      .from("calendar_tasks")
      .select(TASK_COLUMNS)
      .in("calendar_id", targetIds)
      .or(
        `and(event_date.gte.${startDate},event_date.lte.${endDate}),and(event_date.lte.${endDate},due_date.gte.${startDate}),and(repeat_freq.not.is.null,event_date.lte.${endDate})`
      );
    if (error) return { data: null, error: error.message };
    rows = (tasks ?? []).filter((t) => !t.repeat_freq || !t.repeat_until || t.repeat_until >= startDate);
  }

  const sharedRows = wantShared
    ? (await loadSharedInTaskRows(client, session.username, accessible)).filter((t) =>
        rowTouchesRange(t, startDate, endDate)
      )
    : [];

  return { data: [...(await hydrateTasks(client, rows, sharedRows, accessible)), ...holidays], error: null };
}

/** Tasks in the next 7 days: created by or assigned to the caller, or shared with them. */
export async function getUpcomingTasks(): Promise<{ data: CalendarTask[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const client = await createClient();
  const accessible = await getAccessibleCalendarMap(client, session.username);
  const calendarIds = Array.from(accessible.keys());

  const now = new Date();
  const start = now.toISOString().slice(0, 10);
  const endDate = new Date(now);
  endDate.setDate(endDate.getDate() + 7);
  const end = endDate.toISOString().slice(0, 10);

  let relevant: TaskRow[] = [];
  if (calendarIds.length > 0) {
    const { data: tasks, error } = await client
      .from("calendar_tasks")
      .select(TASK_COLUMNS)
      .in("calendar_id", calendarIds)
      .or(
        `and(event_date.gte.${start},event_date.lte.${end}),and(due_date.gte.${start},due_date.lte.${end}),and(repeat_freq.not.is.null,event_date.lte.${end})`
      );
    if (error) return { data: null, error: error.message };

    const assigneesByTask = await loadAssignees(client, (tasks ?? []).map((t) => t.id));
    relevant = (tasks ?? []).filter(
      (t) => t.created_by === session.username || (assigneesByTask.get(t.id) ?? []).includes(session.username)
    );
  }

  const sharedRows = (await loadSharedInTaskRows(client, session.username, accessible)).filter((t) =>
    rowTouchesRange(t, start, end)
  );
  // International Calendar holidays are deliberately left out of Upcoming.
  if (relevant.length === 0 && sharedRows.length === 0) return { data: [], error: null };

  const result = (await hydrateTasks(client, relevant, sharedRows, accessible))
    .flatMap((t) => expandTask(t, start, end))
    .filter((t) => (t.dueDate ?? t.eventDate) >= start && t.eventDate <= end);

  // Sort by whichever of the task's dates actually falls in the window (a
  // due date far past the window shouldn't out-rank a near-term event date).
  function relevantDate(t: CalendarTask): string {
    const candidates = [t.eventDate, t.dueDate].filter(
      (d): d is string => !!d && d >= start && d <= end
    );
    candidates.sort();
    return candidates[0] ?? t.eventDate;
  }
  result.sort((a, b) => relevantDate(a).localeCompare(relevantDate(b)));

  return { data: result, error: null };
}

const SEARCH_LIMIT = 100;

/**
 * Calendar search: tasks in the given calendars whose title, notes or an assignee contains `query`
 * (case-insensitive), returned as series rows (recurring tasks once, not per occurrence). The
 * International Calendar is searched a year either side of today. Matches the Tasks page search:
 * filtered in JS rather than SQL, which keeps quoting simple at this table's size.
 */
export async function searchCalendarTasks(
  calendarIds: string[],
  query: string
): Promise<{ data: CalendarTask[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const q = query.trim().toLowerCase();
  if (!q) return { data: [], error: null };
  const matches = (...fields: (string | null | undefined)[]) =>
    fields.some((f) => !!f && f.toLowerCase().includes(q));

  const client = await createClient();
  const accessible = await getAccessibleCalendarMap(client, session.username);
  const targetIds = calendarIds.filter((id) => accessible.has(id));

  let rows: TaskRow[] = [];
  if (targetIds.length > 0) {
    const { data, error } = await client.from("calendar_tasks").select(TASK_COLUMNS).in("calendar_id", targetIds);
    if (error) return { data: null, error: error.message };
    rows = data ?? [];
  }
  const sharedRows = calendarIds.includes(SHARED_CALENDAR_ID)
    ? await loadSharedInTaskRows(client, session.username, accessible)
    : [];

  const assigneesByTask = await loadAssignees(client, [...rows, ...sharedRows].map((t) => t.id));
  const isMatch = (t: TaskRow) => matches(t.title, t.notes, ...(assigneesByTask.get(t.id) ?? []));
  const matchedRows = rows.filter(isMatch).slice(0, SEARCH_LIMIT);
  const matchedShared = sharedRows.filter(isMatch).slice(0, SEARCH_LIMIT);

  const tasks =
    matchedRows.length === 0 && matchedShared.length === 0
      ? []
      : await hydrateTasks(client, matchedRows, matchedShared, accessible);

  if (calendarIds.includes(HOLIDAYS_CALENDAR_ID)) {
    const year = new Date().getFullYear();
    tasks.push(
      ...getHolidayTasks(`${year - 1}-01-01`, `${year + 1}-12-31`).filter((t) => matches(t.title, t.notes))
    );
  }

  return { data: tasks.slice(0, SEARCH_LIMIT * 2), error: null };
}

async function assertAssigneesAllowed(
  client: SupabaseServerClient,
  calendarId: string,
  ownerUsername: string,
  assignees: string[]
): Promise<string | null> {
  if (assignees.length === 0) return null;
  const { data: members } = await client
    .from("calendar_members")
    .select("username")
    .eq("calendar_id", calendarId);
  const allowed = new Set([ownerUsername, ...(members ?? []).map((m) => m.username)]);
  if (assignees.some((u) => !allowed.has(u))) {
    return "Can only assign people with access to this calendar";
  }
  return null;
}

export async function createTask(
  input: TaskInput
): Promise<{ data: CalendarTask | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const title = input.title.trim();
  if (!title) return { data: null, error: "Title is required" };
  if (!input.eventDate) return { data: null, error: "Date is required" };
  if (!TASK_COLORS.some((c) => c.key === input.color)) return { data: null, error: "Invalid color" };
  if (input.dueDate && input.dueDate < input.eventDate) {
    return { data: null, error: "Due date can't be before the pinned date" };
  }

  const repeatError = validateRepeat(input.repeat, input.eventDate);
  if (repeatError) return { data: null, error: repeatError };
  const timeError = validateTimes(input.startTime, input.endTime, input.eventDate, input.dueDate);
  if (timeError) return { data: null, error: timeError };

  const client = await createClient();
  const access = await requireEditorAccess(client, input.calendarId, session.username);
  if ("error" in access) return { data: null, error: access.error };

  const assignees = Array.from(new Set(input.assigneeUsernames ?? []));
  const assigneeError = await assertAssigneesAllowed(client, input.calendarId, access.ownerUsername, assignees);
  if (assigneeError) return { data: null, error: assigneeError };

  const shares = await resolveShares(
    client,
    input.calendarId,
    access.ownerUsername,
    input.sharedWithUsernames ?? [],
    session.username
  );
  if ("error" in shares) return { data: null, error: shares.error };

  const service = createServiceClient();
  const { data: task, error } = await service
    .from("calendar_tasks")
    .insert({
      calendar_id: input.calendarId,
      title,
      notes: input.notes?.trim() || null,
      event_date: input.eventDate,
      due_date: input.dueDate || null,
      color: fixedColorForCalendar(access.calendarName) ?? input.color,
      created_by: session.username,
      start_time: input.startTime || null,
      end_time: input.startTime ? input.endTime || null : null,
      ...repeatColumns(input.repeat),
    })
    .select(TASK_COLUMNS)
    .single();
  if (error) return { data: null, error: error.message };

  if (assignees.length > 0) {
    const { error: assigneeInsertError } = await service
      .from("calendar_task_assignees")
      .insert(assignees.map((username) => ({ task_id: task.id, username })));
    if (assigneeInsertError) return { data: null, error: assigneeInsertError.message };
  }

  if (shares.usernames.length > 0) {
    const { error: shareInsertError } = await service
      .from("calendar_task_shares")
      .insert(shares.usernames.map((username) => ({ task_id: task.id, username })));
    if (shareInsertError) return { data: null, error: shareInsertError.message };
  }

  await notify({
    recipients: [...assignees, ...shares.usernames],
    actor: session.username,
    kind: "cal_assigned",
    sourceType: "calendar_task",
    sourceId: task.id,
    data: {
      title,
      date: input.eventDate,
      dueDate: input.dueDate || null,
      startTime: task.start_time?.slice(0, 5) ?? null,
      endTime: task.end_time?.slice(0, 5) ?? null,
      calendarName: access.calendarName,
    },
    link: calendarLink(input.eventDate),
  });

  return { data: toCalendarTask(task, "", assignees, shares.usernames), error: null };
}

export async function updateTask(
  taskId: string,
  updates: TaskUpdate
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const client = await createClient();
  const { data: existing, error: fetchError } = await client
    .from("calendar_tasks")
    .select(TASK_COLUMNS)
    .eq("id", taskId)
    .maybeSingle();
  if (fetchError) return { data: null, error: fetchError.message };
  if (!existing) return { data: null, error: "Task not found" };

  const access = await requireTaskEditAccess(client, existing, session.username);
  if ("error" in access) return { data: null, error: access.error };

  // Who was on it before the save, so the notification can tell added / removed / still-on apart.
  const [beforeAssigneeMap, beforeShareMap] = await Promise.all([
    loadAssignees(client, [taskId]),
    loadShares(client, [taskId]),
  ]);
  const beforeAssignees = beforeAssigneeMap.get(taskId) ?? [];
  const beforeShares = beforeShareMap.get(taskId) ?? [];

  // Moving needs edit rights on both ends; assignees and shares are then checked
  // against the destination calendar.
  const nextCalendarId = updates.calendarId ?? existing.calendar_id;
  const moving = nextCalendarId !== existing.calendar_id;
  let targetAccess = access;
  if (moving) {
    const destination = await requireEditorAccess(client, nextCalendarId, session.username);
    if ("error" in destination) return { data: null, error: destination.error };
    targetAccess = destination;
  }

  const nextEventDate = updates.eventDate ?? existing.event_date;
  const nextDueDate = updates.dueDate === undefined ? existing.due_date : updates.dueDate;
  if (nextDueDate && nextDueDate < nextEventDate) {
    return { data: null, error: "Due date can't be before the pinned date" };
  }
  if (updates.color !== undefined && !TASK_COLORS.some((c) => c.key === updates.color)) {
    return { data: null, error: "Invalid color" };
  }
  if (updates.repeat !== undefined) {
    const repeatError = validateRepeat(updates.repeat, nextEventDate);
    if (repeatError) return { data: null, error: repeatError };
  }
  const nextStart = updates.startTime === undefined ? existing.start_time?.slice(0, 5) ?? null : updates.startTime;
  const nextEnd = updates.endTime === undefined ? existing.end_time?.slice(0, 5) ?? null : updates.endTime;
  const timeError = validateTimes(nextStart, nextEnd, nextEventDate, nextDueDate);
  if (timeError) return { data: null, error: timeError };

  // When moving without a new list, the current assignees must still fit the destination.
  let assignees: string[] | null = null;
  if (updates.assigneeUsernames !== undefined || moving) {
    assignees =
      updates.assigneeUsernames !== undefined
        ? Array.from(new Set(updates.assigneeUsernames))
        : (await loadAssignees(client, [taskId])).get(taskId) ?? [];
    const assigneeError = await assertAssigneesAllowed(client, nextCalendarId, targetAccess.ownerUsername, assignees);
    if (assigneeError) return { data: null, error: assigneeError };
  }

  // Same for shares: anyone who now sees the destination calendar no longer needs one.
  let shares: string[] | null = null;
  if (updates.sharedWithUsernames !== undefined || moving) {
    const resolved = await resolveShares(
      client,
      nextCalendarId,
      targetAccess.ownerUsername,
      updates.sharedWithUsernames ?? (await loadShares(client, [taskId])).get(taskId) ?? [],
      session.username
    );
    if ("error" in resolved) return { data: null, error: resolved.error };
    shares = resolved.usernames;
  }

  const patch: Record<string, unknown> = {};
  if (moving) patch.calendar_id = nextCalendarId;
  if (updates.startTime !== undefined || updates.endTime !== undefined) {
    patch.start_time = nextStart || null;
    patch.end_time = nextStart ? nextEnd || null : null;
  }
  if (updates.repeat !== undefined) Object.assign(patch, repeatColumns(updates.repeat));
  if (updates.title !== undefined) {
    const title = updates.title.trim();
    if (!title) return { data: null, error: "Title is required" };
    patch.title = title;
  }
  if (updates.notes !== undefined) patch.notes = updates.notes?.trim() || null;
  if (updates.eventDate !== undefined) patch.event_date = updates.eventDate;
  if (updates.dueDate !== undefined) patch.due_date = updates.dueDate || null;
  if (updates.color !== undefined) patch.color = updates.color;
  // Leave / Meeting events always carry their calendar's colour, including when moved in.
  const fixedColor = fixedColorForCalendar(targetAccess.calendarName);
  if (fixedColor && (moving || updates.color !== undefined)) patch.color = fixedColor;

  const service = createServiceClient();

  if (Object.keys(patch).length > 0) {
    const { error: updateError } = await service.from("calendar_tasks").update(patch).eq("id", taskId);
    if (updateError) return { data: null, error: updateError.message };
  }

  if (assignees !== null && updates.assigneeUsernames !== undefined) {
    const { error: deleteError } = await service.from("calendar_task_assignees").delete().eq("task_id", taskId);
    if (deleteError) return { data: null, error: deleteError.message };
    if (assignees.length > 0) {
      const { error: insertError } = await service
        .from("calendar_task_assignees")
        .insert(assignees.map((username) => ({ task_id: taskId, username })));
      if (insertError) return { data: null, error: insertError.message };
    }
  }

  if (shares !== null) {
    const { error: deleteError } = await service.from("calendar_task_shares").delete().eq("task_id", taskId);
    if (deleteError) return { data: null, error: deleteError.message };
    if (shares.length > 0) {
      const { error: insertError } = await service
        .from("calendar_task_shares")
        .insert(shares.map((username) => ({ task_id: taskId, username })));
      if (insertError) return { data: null, error: insertError.message };
    }
  }

  // ---- Notifications: diff what actually changed (the form re-sends unchanged fields). ----
  const nextTitle = (patch.title as string | undefined) ?? existing.title;
  const nextNotes = updates.notes !== undefined ? (patch.notes as string | null) : existing.notes;
  const changes: NotificationChange[] = [];
  pushChange(changes, "title", existing.title, nextTitle);
  pushChange(changes, "date", existing.event_date, nextEventDate);
  pushChange(changes, "dueDate", existing.due_date, nextDueDate);
  pushChange(
    changes,
    "time",
    timeValue(existing.start_time, existing.end_time),
    timeValue(nextStart, nextStart ? nextEnd : null)
  );
  pushChange(changes, "notes", existing.notes, nextNotes, { withValues: false });
  if (updates.repeat !== undefined) {
    const before = JSON.stringify(repeatColumns(toCalendarTask(existing, "", []).repeat));
    if (before !== JSON.stringify(repeatColumns(updates.repeat))) changes.push({ field: "repeat" });
  }
  if (moving) changes.push({ field: "calendar", from: access.calendarName, to: targetAccess.calendarName });

  const beforeInvolved = new Set([...beforeAssignees, ...beforeShares]);
  const afterInvolved = new Set([...(assignees ?? beforeAssignees), ...(shares ?? beforeShares)]);
  const added = [...afterInvolved].filter((u) => !beforeInvolved.has(u));
  const removed = [...beforeInvolved].filter((u) => !afterInvolved.has(u));
  const stayed = [...afterInvolved].filter((u) => beforeInvolved.has(u));
  const base = {
    actor: session.username,
    sourceType: "calendar_task" as const,
    sourceId: taskId,
    link: calendarLink(nextEventDate),
  };
  const summary = {
    title: nextTitle,
    date: nextEventDate,
    dueDate: nextDueDate,
    startTime: nextStart || null,
    endTime: nextStart ? nextEnd || null : null,
    calendarName: targetAccess.calendarName,
  };

  await Promise.all([
    notify({ ...base, recipients: added, kind: "cal_assigned", data: summary }),
    notify({ ...base, recipients: removed, kind: "cal_unassigned", data: { title: nextTitle, date: nextEventDate } }),
    changes.length > 0
      ? notify({
          ...base,
          // The creator hears about edits too, unless they were just added/removed (they got that one).
          recipients: [...stayed, existing.created_by].filter((u) => !added.includes(u) && !removed.includes(u)),
          kind: "cal_updated",
          data: { ...summary, scope: "series", changes },
        })
      : Promise.resolve(0),
  ]);

  return { data: { ok: true }, error: null };
}

/** Everyone a calendar event concerns: assignees, people it's shared with, and its creator. */
async function involvedInTask(client: SupabaseServerClient, taskId: string, createdBy: string): Promise<string[]> {
  const [a, s] = await Promise.all([loadAssignees(client, [taskId]), loadShares(client, [taskId])]);
  return [...(a.get(taskId) ?? []), ...(s.get(taskId) ?? []), createdBy];
}

/** Copies a task (non-recurring copies, same span length and assignees) onto each of the given dates. */
export async function copyTaskToDates(
  taskId: string,
  dates: string[]
): Promise<{ data: { copied: number } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const targets = Array.from(new Set(dates)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  if (targets.length === 0) return { data: null, error: "Pick at least one day" };
  if (targets.length > 31) return { data: null, error: "Too many days selected" };

  const client = await createClient();
  const { data: source, error: fetchError } = await client
    .from("calendar_tasks")
    .select(TASK_COLUMNS)
    .eq("id", taskId)
    .maybeSingle();
  if (fetchError) return { data: null, error: fetchError.message };
  if (!source) return { data: null, error: "Task not found" };

  const access = await requireEditorAccess(client, source.calendar_id, session.username);
  if ("error" in access) return { data: null, error: access.error };

  const span = source.due_date ? diffDays(source.event_date, source.due_date) : null;
  const assigneesByTask = await loadAssignees(client, [taskId]);
  const assignees = assigneesByTask.get(taskId) ?? [];

  const service = createServiceClient();
  const { data: inserted, error } = await service
    .from("calendar_tasks")
    .insert(
      targets.map((date) => ({
        calendar_id: source.calendar_id,
        title: source.title,
        notes: source.notes,
        event_date: date,
        due_date: span === null ? null : addDays(date, span),
        color: fixedColorForCalendar(access.calendarName) ?? source.color,
        start_time: source.start_time,
        end_time: source.end_time,
        created_by: session.username,
      }))
    )
    .select("id");
  if (error) return { data: null, error: error.message };

  if (assignees.length > 0 && inserted?.length) {
    const { error: assigneeError } = await service
      .from("calendar_task_assignees")
      .insert(inserted.flatMap((t) => assignees.map((username) => ({ task_id: t.id, username }))));
    if (assigneeError) return { data: null, error: assigneeError.message };
  }

  const sortedTargets = [...targets].sort();
  await notify({
    recipients: assignees,
    actor: session.username,
    kind: "cal_assigned",
    sourceType: "calendar_task",
    sourceId: inserted?.[0]?.id ?? null,
    data: {
      title: source.title,
      date: sortedTargets[0],
      dates: sortedTargets,
      startTime: source.start_time?.slice(0, 5) ?? null,
      endTime: source.end_time?.slice(0, 5) ?? null,
      calendarName: access.calendarName,
    },
    link: calendarLink(sortedTargets[0]),
  });

  return { data: { copied: inserted?.length ?? 0 }, error: null };
}

export async function deleteTask(
  taskId: string
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const client = await createClient();
  const { data: existing, error: fetchError } = await client
    .from("calendar_tasks")
    .select("calendar_id, title, event_date, created_by")
    .eq("id", taskId)
    .maybeSingle();
  if (fetchError) return { data: null, error: fetchError.message };
  if (!existing) return { data: null, error: "Task not found" };

  const access = await requireTaskEditAccess(client, { ...existing, id: taskId }, session.username);
  if ("error" in access) return { data: null, error: access.error };

  // Read before the delete: the assignee/share rows cascade away with it.
  const involved = await involvedInTask(client, taskId, existing.created_by);

  const service = createServiceClient();
  const { error } = await service.from("calendar_tasks").delete().eq("id", taskId);
  if (error) return { data: null, error: error.message };

  await notify({
    recipients: involved,
    actor: session.username,
    kind: "cal_deleted",
    sourceType: "calendar_task",
    sourceId: taskId,
    data: { title: existing.title, date: existing.event_date, scope: "all", calendarName: access.calendarName },
    link: null,
  });

  return { data: { ok: true }, error: null };
}

/** Loads a recurring series and confirms `occurrenceDate` is one of its occurrences. */
async function loadOccurrenceTarget(
  client: SupabaseServerClient,
  taskId: string,
  occurrenceDate: string,
  username: string
) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate)) return { error: "Invalid occurrence date" } as const;

  const { data: row, error } = await client
    .from("calendar_tasks")
    .select(TASK_COLUMNS)
    .eq("id", taskId)
    .maybeSingle();
  if (error) return { error: error.message } as const;
  if (!row) return { error: "Task not found" } as const;
  if (!row.repeat_freq) return { error: "This task doesn't repeat" } as const;

  const access = await requireTaskEditAccess(client, row, username);
  if ("error" in access) return { error: access.error } as const;

  const series = toCalendarTask(row, "", []);
  if (!expandTask(series, occurrenceDate, occurrenceDate).some((t) => t.occurrenceDate === occurrenceDate)) {
    return { error: "That date isn't part of this repeating task" } as const;
  }
  return { row, series, calendarName: access.calendarName } as const;
}

/** The occurrence's current title/notes/times, i.e. the series with any existing edit applied. */
async function effectiveOccurrence(
  client: SupabaseServerClient,
  row: TaskRow,
  occurrenceDate: string
): Promise<{ exists: boolean; title: string; notes: string | null; time: string | null }> {
  const exc = (await loadExceptions(client, [row.id])).get(row.id)?.[occurrenceDate];
  const seriesTime = timeValue(row.start_time, row.end_time);
  if (!exc) return { exists: false, title: row.title, notes: row.notes, time: seriesTime };
  return {
    exists: true,
    title: exc.title ?? row.title,
    notes: exc.notes ?? row.notes,
    time: exc.timeOverridden ? timeValue(exc.startTime, exc.endTime) : seriesTime,
  };
}

function notifyOccurrence(
  actor: string,
  row: TaskRow,
  occurrenceDate: string,
  recipients: string[],
  data: Parameters<typeof notify>[0]["data"],
  kind: "cal_updated" | "cal_deleted"
) {
  return notify({
    recipients,
    actor,
    kind,
    sourceType: "calendar_task",
    sourceId: row.id,
    data: { title: row.title, date: occurrenceDate, ...data },
    link: kind === "cal_deleted" ? null : calendarLink(occurrenceDate),
  });
}

/** Edits one occurrence of a recurring task without touching the rest of the series. */
export async function updateOccurrence(
  taskId: string,
  occurrenceDate: string,
  updates: OccurrenceUpdate
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const title = updates.title.trim();
  if (!title) return { data: null, error: "Title is required" };

  const client = await createClient();
  const target = await loadOccurrenceTarget(client, taskId, occurrenceDate, session.username);
  if (target.error !== undefined) return { data: null, error: target.error };
  const { row } = target;

  const timeError = validateTimes(
    updates.startTime,
    updates.endTime,
    occurrenceDate,
    row.due_date && row.due_date !== row.event_date ? row.due_date : null
  );
  if (timeError) return { data: null, error: timeError };

  const startTime = updates.startTime || null;
  const endTime = startTime ? updates.endTime || null : null;
  const seriesStart = row.start_time ? row.start_time.slice(0, 5) : null;
  const seriesEnd = row.end_time ? row.end_time.slice(0, 5) : null;
  const seriesNotes = row.notes ?? "";
  const nextNotes = updates.notes?.trim() ?? "";

  const timeOverridden = startTime !== seriesStart || endTime !== seriesEnd;
  const titleOverride = title !== row.title ? title : null;
  const notesOverride = nextNotes !== seriesNotes ? nextNotes : null;

  // What this day looked like before, so "2pm → 1pm" is exact even on a second edit of the same day.
  const before = await effectiveOccurrence(client, row, occurrenceDate);
  const changes: NotificationChange[] = [];
  pushChange(changes, "title", before.title, title);
  pushChange(changes, "time", before.time, timeValue(startTime, endTime));
  pushChange(changes, "notes", before.notes ?? "", nextNotes, { withValues: false });
  const sendChanges = async () => {
    if (changes.length === 0) return;
    const recipients = await involvedInTask(client, taskId, row.created_by);
    await notifyOccurrence(
      session.username,
      { ...row, title },
      occurrenceDate,
      recipients,
      { scope: "occurrence", changes, startTime, endTime, calendarName: target.calendarName },
      "cal_updated"
    );
  };

  const service = createServiceClient();

  // Nothing differs from the series: drop any previous edit instead of storing a no-op row.
  if (!timeOverridden && titleOverride === null && notesOverride === null) {
    const { error } = await service
      .from("calendar_task_exceptions")
      .delete()
      .eq("task_id", taskId)
      .eq("occurrence_date", occurrenceDate);
    if (error) return { data: null, error: error.message };
    await sendChanges();
    return { data: { ok: true }, error: null };
  }

  const { error } = await service.from("calendar_task_exceptions").upsert(
    {
      task_id: taskId,
      occurrence_date: occurrenceDate,
      is_deleted: false,
      title: titleOverride,
      notes: notesOverride,
      time_overridden: timeOverridden,
      start_time: timeOverridden ? startTime : null,
      end_time: timeOverridden ? endTime : null,
    },
    { onConflict: "task_id,occurrence_date" }
  );
  if (error) return { data: null, error: error.message };

  await sendChanges();
  return { data: { ok: true }, error: null };
}

/** Puts one occurrence back to the series' title, notes and times (also undoes a removal). */
export async function resetOccurrence(
  taskId: string,
  occurrenceDate: string
): Promise<{ data: { ok: true } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const client = await createClient();
  const target = await loadOccurrenceTarget(client, taskId, occurrenceDate, session.username);
  if (target.error !== undefined) return { data: null, error: target.error };
  const before = await effectiveOccurrence(client, target.row, occurrenceDate);

  const service = createServiceClient();
  const { error } = await service
    .from("calendar_task_exceptions")
    .delete()
    .eq("task_id", taskId)
    .eq("occurrence_date", occurrenceDate);
  if (error) return { data: null, error: error.message };

  if (before.exists) {
    const { row } = target;
    await notifyOccurrence(
      session.username,
      row,
      occurrenceDate,
      await involvedInTask(client, taskId, row.created_by),
      {
        scope: "occurrence",
        changes: [{ field: "reset" }],
        startTime: row.start_time?.slice(0, 5) ?? null,
        endTime: row.end_time?.slice(0, 5) ?? null,
        calendarName: target.calendarName,
      },
      "cal_updated"
    );
  }

  return { data: { ok: true }, error: null };
}

/**
 * Deletes part of a recurring series. `this` hides one occurrence, `following` ends
 * the series the day before it, `all` removes the whole task.
 */
export async function deleteOccurrences(
  taskId: string,
  occurrenceDate: string,
  scope: DeleteScope
): Promise<{ data: { ok: true } | null; error: string | null }> {
  if (scope === "all") return deleteTask(taskId);
  if (scope !== "this" && scope !== "following") return { data: null, error: "Invalid delete scope" };

  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };

  const client = await createClient();
  const target = await loadOccurrenceTarget(client, taskId, occurrenceDate, session.username);
  if (target.error !== undefined) return { data: null, error: target.error };

  const service = createServiceClient();

  if (scope === "this") {
    const { error } = await service.from("calendar_task_exceptions").upsert(
      {
        task_id: taskId,
        occurrence_date: occurrenceDate,
        is_deleted: true,
        title: null,
        notes: null,
        time_overridden: false,
        start_time: null,
        end_time: null,
      },
      { onConflict: "task_id,occurrence_date" }
    );
    if (error) return { data: null, error: error.message };
    await notifyOccurrence(
      session.username,
      target.row,
      occurrenceDate,
      await involvedInTask(client, taskId, target.row.created_by),
      { scope: "this", calendarName: target.calendarName },
      "cal_deleted"
    );
    return { data: { ok: true }, error: null };
  }

  // "following": nothing left before this occurrence means the whole series goes.
  const lastKept = addDays(occurrenceDate, -1);
  if (lastKept < target.row.event_date) return deleteTask(taskId);

  const { error: updateError } = await service
    .from("calendar_tasks")
    .update({ repeat_until: lastKept })
    .eq("id", taskId);
  if (updateError) return { data: null, error: updateError.message };

  // Edits past the new end date can never show again; don't leave them behind.
  const { error: cleanupError } = await service
    .from("calendar_task_exceptions")
    .delete()
    .eq("task_id", taskId)
    .gte("occurrence_date", occurrenceDate);
  if (cleanupError) return { data: null, error: cleanupError.message };

  await notifyOccurrence(
    session.username,
    target.row,
    occurrenceDate,
    await involvedInTask(client, taskId, target.row.created_by),
    { scope: "following", calendarName: target.calendarName },
    "cal_deleted"
  );

  return { data: { ok: true }, error: null };
}

// ---- Ping (reminder) ----

/**
 * Sends a "REMINDER" notification about one day of an event to its assignees (all of them, or
 * the `usernames` picked). Anyone who can see the calendar may ping; Leave and the virtual
 * Shared-with-me / International calendars can't be pinged. The same person is pinged about the
 * same day at most once per PING_COOLDOWN_MS — those are counted in `skipped`.
 */
export async function pingCalendarTask(
  taskId: string,
  occurrenceDate: string,
  usernames: string[] | null
): Promise<{ data: { sent: number; skipped: number } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  // View-only access to the Calendar page means no changes, whatever the calendar's own roles say.
  const viewOnly = await requireItemEdit("others", "calendar");
  if (viewOnly) return { data: null, error: viewOnly };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate)) return { data: null, error: "Invalid date" };

  const client = await createClient();
  const { data: row, error } = await client.from("calendar_tasks").select(TASK_COLUMNS).eq("id", taskId).maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!row) return { data: null, error: "Task not found" };

  const access = await requireCalendarAccess(client, row.calendar_id, session.username);
  if ("error" in access) return { data: null, error: access.error };
  if (!isPingableCalendarName(access.calendarName)) {
    return { data: null, error: "Events on this calendar can't be pinged" };
  }

  // The day must be one the event is actually on; a repeating day uses its own edits (title, time).
  const series = toCalendarTask(row, access.calendarName, []);
  const exceptions = row.repeat_freq ? (await loadExceptions(client, [taskId])).get(taskId) : undefined;
  const occurrence = expandTask(exceptions ? { ...series, exceptions } : series, occurrenceDate, occurrenceDate).find(
    (t) => occurrenceDate >= t.eventDate && occurrenceDate <= (t.dueDate ?? t.eventDate)
  );
  if (!occurrence) return { data: null, error: "The event isn't on that day" };

  const assignees = (await loadAssignees(client, [taskId])).get(taskId) ?? [];
  const pool = assignees.filter((u) => u !== session.username);
  const wanted = usernames === null ? pool : pool.filter((u) => usernames.includes(u));
  if (wanted.length === 0) return { data: null, error: "Pick at least one assignee to remind" };

  const service = createServiceClient();
  const since = new Date(Date.now() - PING_COOLDOWN_MS).toISOString();
  const { data: recent, error: recentError } = await service
    .from("notifications")
    .select("recipient, data")
    .eq("kind", "cal_ping")
    .eq("source_id", taskId)
    .in("recipient", wanted)
    .gte("created_at", since);
  if (recentError) return { data: null, error: recentError.message };
  const justPinged = new Set(
    (recent ?? []).filter((r) => (r.data as { date?: string })?.date === occurrenceDate).map((r) => r.recipient as string)
  );
  const recipients = wanted.filter((u) => !justPinged.has(u));
  if (recipients.length === 0) {
    return { data: null, error: "Already reminded in the last minute. Try again shortly." };
  }

  const sent = await notify({
    recipients,
    actor: session.username,
    kind: "cal_ping",
    sourceType: "calendar_task",
    sourceId: taskId,
    data: {
      title: occurrence.title,
      date: occurrenceDate,
      startTime: occurrence.startTime,
      endTime: occurrence.endTime,
      calendarName: access.calendarName,
    },
    link: calendarLink(occurrenceDate),
  });
  if (sent === 0) return { data: null, error: "Couldn't send the reminder. Try again." };

  return { data: { sent, skipped: justPinged.size }, error: null };
}
