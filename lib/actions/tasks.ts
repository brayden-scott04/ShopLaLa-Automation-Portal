"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { canManageProfiles } from "@/lib/roles";
import { MAX_TASK_TITLE_LENGTH, MAX_TASK_NOTES_LENGTH, MAX_TASK_UPDATE_LENGTH } from "@/lib/tasks-constants";
import { notify, pushChange } from "@/lib/notify";
import { PING_COOLDOWN_MS, taskLink, type NotificationChange, type NotificationKind } from "@/lib/notifications-constants";

export interface Task {
  id: string;
  title: string;
  notes: string | null;
  date: string | null;
  dueDate: string | null;
  priority: number;
  done: boolean;
  /** Visible to the owner only: no assignees, and left off the person's profile. */
  personal: boolean;
  owner: string;
  assignees: string[];
  /** Assignees allowed to edit the task's fields. The owner always can and isn't listed here. */
  editors: string[];
  /** Progress log, newest first. */
  updates: TaskProgressUpdate[];
  /** One entry per assignee other than the owner (the owner never acknowledges their own task). */
  acknowledgements: TaskAcknowledgement[];
  /** Updates by someone else, posted or edited since the caller last marked updates read. */
  unreadUpdateIds: string[];
  /** The caller is an assignee other than the owner, so has an "Acknowledge task" button. */
  canAcknowledge: boolean;
  /** The caller is an assignee who hasn't acknowledged the task yet. */
  needsAck: boolean;
  /** The caller (owner or assignee) can mark updates read. */
  canReadUpdates: boolean;
  /** needsAck, or there are unread updates: drives the row highlight and page banner. */
  needsAttention: boolean;
  createdAt: string;
  /** Owner and assignees can see the task. */
  canView: boolean;
  /** Owner, plus assignees the owner has given edit access. */
  canEdit: boolean;
  /** Only the owner decides who can edit. */
  canManageEditors: boolean;
  /** Only the owner ticks a task done. */
  canMarkDone: boolean;
  canDelete: boolean;
}

export interface TaskAcknowledgement {
  username: string;
  /** null = not acknowledged yet. */
  acknowledgedAt: string | null;
  /** When they last marked updates read; null = never. */
  updatesReadAt: string | null;
  /** Updates by someone else they haven't marked read. */
  unreadUpdates: number;
}

export interface TaskProgressUpdate {
  id: string;
  username: string;
  body: string;
  createdAt: string;
  /** Set once the author edits it. */
  editedAt: string | null;
}

export interface TrackedTaskInput {
  title: string;
  notes: string;
  date: string | null;
  dueDate: string | null;
  priority: number;
  /** Owner only: make the task personal. Personal tasks drop every assignee but the owner. */
  personal: boolean;
  assignees: string[];
  /** Assignees with edit access. Only applied when the caller is the owner. */
  editors: string[];
  /** Optional progress update to post with the save (existing tasks only). */
  update?: string;
}

type TaskRow = {
  id: string;
  title: string;
  notes: string | null;
  task_date: string | null;
  due_date: string | null;
  priority: number;
  done: boolean;
  is_personal: boolean;
  owner_username: string;
  owner_read_at: string | null;
  created_at: string;
};

const TASK_COLUMNS = "id, title, notes, task_date, due_date, priority, done, is_personal, owner_username, owner_read_at, created_at";
const UPDATE_COLUMNS = "id, username, body, created_at, edited_at";
const ASSIGNEE_COLUMNS = "task_id, username, acknowledged_at, updates_read_at, can_edit";

type TaskUpdateRow = { id: string; username: string; body: string; created_at: string; edited_at: string | null };

function toTaskUpdate(row: TaskUpdateRow): TaskProgressUpdate {
  return { id: row.id, username: row.username, body: row.body, createdAt: row.created_at, editedAt: row.edited_at };
}

function validate(input: TrackedTaskInput): string | null {
  const title = input.title.trim();
  if (!title) return "Title is required";
  if (title.length > MAX_TASK_TITLE_LENGTH) return `Title must be ${MAX_TASK_TITLE_LENGTH} characters or fewer`;
  if (input.notes.length > MAX_TASK_NOTES_LENGTH) return `Notes must be ${MAX_TASK_NOTES_LENGTH} characters or fewer`;
  if (!Number.isInteger(input.priority) || input.priority < 1 || input.priority > 5) return "Priority must be 1-5";
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  if (input.date !== null && !isoDate.test(input.date)) return "Invalid date";
  if (input.dueDate !== null && !isoDate.test(input.dueDate)) return "Invalid due date";
  return null;
}

function validateUpdateText(text: string): string | null {
  if (!text) return "Update is empty";
  if (text.length > MAX_TASK_UPDATE_LENGTH) return `Update must be ${MAX_TASK_UPDATE_LENGTH} characters or fewer`;
  return null;
}

/**
 * Updates by someone other than `who` posted or edited after `since` (all of them if `since` is null).
 * Compared as dates, because Postgres and toISOString() format timestamps differently.
 */
function updatesNewTo(updates: TaskProgressUpdate[], who: string, since: string | null): TaskProgressUpdate[] {
  const sinceMs = since === null ? -Infinity : Date.parse(since);
  return updates.filter((u) => u.username !== who && Date.parse(u.editedAt ?? u.createdAt) > sinceMs);
}

type AssigneeRow = {
  task_id: string;
  username: string;
  acknowledged_at: string | null;
  updates_read_at: string | null;
  can_edit: boolean;
};

function toTask(
  row: TaskRow,
  allLinks: AssigneeRow[],
  updates: TaskProgressUpdate[],
  username: string
): Task {
  const isOwner = row.owner_username === username;
  // A personal task is the owner's alone, even if an assignee row was somehow left behind.
  const links = row.is_personal ? allLinks.filter((l) => l.username === row.owner_username) : allLinks;
  const assignees = links.map((l) => l.username);
  const mine = links.find((l) => l.username === username);
  const canAcknowledge = !isOwner && mine !== undefined;
  const needsAck = !isOwner && mine !== undefined && mine.acknowledged_at === null;
  const canReadUpdates = isOwner || mine !== undefined;
  const unread = canReadUpdates
    ? updatesNewTo(updates, username, isOwner ? row.owner_read_at : (mine?.updates_read_at ?? null))
    : [];
  return {
    id: row.id,
    title: row.title,
    notes: row.notes,
    date: row.task_date,
    dueDate: row.due_date,
    priority: row.priority,
    done: row.done,
    personal: row.is_personal,
    owner: row.owner_username,
    assignees,
    editors: links.filter((l) => l.can_edit && l.username !== row.owner_username).map((l) => l.username),
    updates,
    acknowledgements: links
      .filter((l) => l.username !== row.owner_username)
      .map((l) => ({
        username: l.username,
        acknowledgedAt: l.acknowledged_at,
        updatesReadAt: l.updates_read_at,
        unreadUpdates: updatesNewTo(updates, l.username, l.updates_read_at).length,
      })),
    unreadUpdateIds: unread.map((u) => u.id),
    canAcknowledge,
    needsAck,
    canReadUpdates,
    needsAttention: needsAck || unread.length > 0,
    createdAt: row.created_at,
    // Visible only to owner + assignees (personal: owner only). Admins included, no override.
    canView: isOwner || mine !== undefined,
    canEdit: isOwner || mine?.can_edit === true,
    canManageEditors: isOwner,
    canMarkDone: isOwner,
    canDelete: isOwner,
  };
}

/** A personal task keeps only its owner (if they ticked themselves); everyone else is dropped. */
function assigneesFor(input: Pick<TrackedTaskInput, "personal" | "assignees">, owner: string): string[] {
  return input.personal ? input.assignees.filter((u) => u.toLowerCase() === owner) : input.assignees;
}

type AssigneeDiff = { error: string | null; added: string[]; removed: string[] };

/**
 * Replaces the assignee set, keeping only usernames that exist in `staff`. Only removed/added rows are
 * touched, so assignees who stay keep their acknowledgement. Reports who was added/removed.
 *
 * `editors` (owner only) sets who may edit. null leaves existing rows' access alone and adds new
 * assignees as view-only, so a non-owner editor can't hand out edit access.
 */
async function setAssignees(taskId: string, usernames: string[], editors: string[] | null): Promise<AssigneeDiff> {
  const fail = (error: string): AssigneeDiff => ({ error, added: [], removed: [] });
  const db = createServiceClient();
  const wanted = [...new Set(usernames.map((u) => u.toLowerCase()))];
  const editorSet = editors === null ? null : new Set(editors.map((u) => u.toLowerCase()));

  const { data: valid, error: staffError } = wanted.length
    ? await db.from("staff").select("username").in("username", wanted)
    : { data: [], error: null };
  if (staffError) return fail(staffError.message);
  const next = new Set((valid ?? []).map((s) => s.username as string));

  const { data: current, error: currentError } = await db
    .from("task_assignees")
    .select("username, can_edit")
    .eq("task_id", taskId);
  if (currentError) return fail(currentError.message);
  const currentRows = (current ?? []) as { username: string; can_edit: boolean }[];
  const existing = new Set(currentRows.map((r) => r.username));

  const removed = [...existing].filter((u) => !next.has(u));
  if (removed.length) {
    const { error } = await db.from("task_assignees").delete().eq("task_id", taskId).in("username", removed);
    if (error) return fail(error.message);
  }

  if (editorSet) {
    for (const value of [true, false]) {
      const flip = currentRows
        .filter((r) => next.has(r.username) && editorSet.has(r.username) === value && r.can_edit !== value)
        .map((r) => r.username);
      if (flip.length) {
        const { error } = await db
          .from("task_assignees")
          .update({ can_edit: value })
          .eq("task_id", taskId)
          .in("username", flip);
        if (error) return fail(error.message);
      }
    }
  }

  const added = [...next].filter((u) => !existing.has(u));
  if (added.length) {
    const { error } = await db
      .from("task_assignees")
      .insert(added.map((username) => ({ task_id: taskId, username, can_edit: editorSet?.has(username) ?? false })));
    if (error) return fail(error.message);
  }
  return { error: null, added, removed };
}

/** Notifies the people on a task (default: owner + assignees) except the actor. */
function notifyTask(
  actor: string,
  task: { id: string; title: string; owner: string; assignees: string[] },
  kind: NotificationKind,
  data: Parameters<typeof notify>[0]["data"] = {},
  recipients: string[] = [task.owner, ...task.assignees]
) {
  return notify({
    recipients,
    actor,
    kind,
    sourceType: "task",
    sourceId: task.id,
    data: { title: task.title, ...data },
    link: kind === "task_deleted" ? null : taskLink(task.id),
  });
}

/** Loads one task from the caller's point of view; null if missing or not visible to them. */
async function loadVisible(taskId: string, username: string): Promise<Task | null> {
  const db = createServiceClient();
  const { data: row, error: rowError } = await db.from("tasks").select(TASK_COLUMNS).eq("id", taskId).maybeSingle();
  // A failed query (e.g. a column whose migration hasn't run) would otherwise look like "not found".
  if (rowError) console.error("loadVisible tasks:", rowError.message);
  if (!row) return null;
  const { data: a, error: linkError } = await db.from("task_assignees").select(ASSIGNEE_COLUMNS).eq("task_id", taskId);
  if (linkError) console.error("loadVisible task_assignees:", linkError.message);
  const links = (a ?? []) as AssigneeRow[];
  const { data: u, error: updateError } = await db
    .from("task_updates")
    .select(UPDATE_COLUMNS)
    .eq("task_id", taskId)
    .order("created_at", { ascending: false });
  if (updateError) console.error("loadVisible task_updates:", updateError.message);
  const updates = ((u ?? []) as TaskUpdateRow[]).map(toTaskUpdate);
  const task = toTask(row as TaskRow, links, updates, username);
  return task.canView ? task : null;
}

export async function listTasks(): Promise<{ data: Task[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const db = createServiceClient();

  const { data: rows, error } = await db.from("tasks").select(TASK_COLUMNS);
  if (error) return { data: null, error: error.message };

  const { data: links, error: linkError } = await db.from("task_assignees").select(ASSIGNEE_COLUMNS);
  if (linkError) return { data: null, error: linkError.message };

  const byTask = new Map<string, AssigneeRow[]>();
  for (const l of (links ?? []) as AssigneeRow[]) {
    const list = byTask.get(l.task_id) ?? [];
    list.push(l);
    byTask.set(l.task_id, list);
  }

  const { data: updateRows, error: updateError } = await db
    .from("task_updates")
    .select(`task_id, ${UPDATE_COLUMNS}`)
    .order("created_at", { ascending: false });
  if (updateError) return { data: null, error: updateError.message };

  const updatesByTask = new Map<string, TaskProgressUpdate[]>();
  for (const u of (updateRows ?? []) as (TaskUpdateRow & { task_id: string })[]) {
    const list = updatesByTask.get(u.task_id) ?? [];
    list.push(toTaskUpdate(u));
    updatesByTask.set(u.task_id, list);
  }

  const tasks = (rows as TaskRow[])
    .map((r) => toTask(r, byTask.get(r.id) ?? [], updatesByTask.get(r.id) ?? [], session.username))
    .filter((t) => t.canView);
  return { data: tasks, error: null };
}

/** One row of the "Current tasks & projects" list on /team/<username>. */
export interface ProfileTask {
  id: string;
  title: string;
  priority: number;
  done: boolean;
  dueDate: string | null;
  owner: string;
  /** Assignees other than the profile's person and the owner. */
  workingWith: string[];
}

/**
 * Every non-personal task `username` owns or is assigned to, for their profile page. Admins and
 * leaders only (`canManageProfiles`), so this deliberately overrides the owner/assignee privacy
 * rule above. Personal tasks never leave their owner's own Tasks page.
 */
export async function listProfileTasks(username: string): Promise<{ data: ProfileTask[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if (!canManageProfiles(session.role)) return { data: null, error: "Forbidden" };
  // Goes into a PostgREST or() filter below, so it must be a plain staff username.
  if (!/^[a-z0-9_-]{3,32}$/.test(username)) return { data: null, error: "Not found" };
  const db = createServiceClient();

  const { data: mine, error: mineError } = await db.from("task_assignees").select("task_id").eq("username", username);
  if (mineError) return { data: null, error: mineError.message };
  const assignedIds = (mine ?? []).map((r) => r.task_id as string);

  let query = db
    .from("tasks")
    .select("id, title, priority, done, due_date, owner_username")
    .eq("is_personal", false);
  query = assignedIds.length
    ? query.or(`owner_username.eq.${username},id.in.(${assignedIds.join(",")})`)
    : query.eq("owner_username", username);
  const { data: rows, error } = await query;
  if (error) return { data: null, error: error.message };
  const tasks = (rows ?? []) as {
    id: string;
    title: string;
    priority: number;
    done: boolean;
    due_date: string | null;
    owner_username: string;
  }[];
  if (tasks.length === 0) return { data: [], error: null };

  const { data: links, error: linkError } = await db
    .from("task_assignees")
    .select("task_id, username")
    .in("task_id", tasks.map((t) => t.id));
  if (linkError) return { data: null, error: linkError.message };

  return {
    data: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      done: t.done,
      dueDate: t.due_date,
      owner: t.owner_username,
      // The owner has their own column, so only the other assignees are listed here.
      workingWith: (links ?? [])
        .filter((l) => l.task_id === t.id)
        .map((l) => l.username as string)
        .filter((u) => u !== username && u !== t.owner_username),
    })),
    error: null,
  };
}

export async function createTrackedTask(input: TrackedTaskInput): Promise<{ data: Task | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const invalid = validate(input);
  if (invalid) return { data: null, error: invalid };

  const db = createServiceClient();
  const { data: row, error } = await db
    .from("tasks")
    .insert({
      title: input.title.trim(),
      notes: input.notes.trim() || null,
      task_date: input.date,
      due_date: input.dueDate,
      priority: input.priority,
      is_personal: input.personal,
      owner_username: session.username,
    })
    .select(TASK_COLUMNS)
    .single();
  if (error || !row) return { data: null, error: error?.message ?? "Failed to create task" };

  const assigned = await setAssignees(row.id, assigneesFor(input, session.username), input.editors);
  if (assigned.error) return { data: null, error: assigned.error };

  await notifyTask(
    session.username,
    { id: row.id, title: row.title, owner: row.owner_username, assignees: assigned.added },
    "task_assigned",
    { dueDate: row.due_date, priority: row.priority },
    assigned.added
  );

  return { data: await loadVisible(row.id, session.username), error: null };
}

/**
 * Saves the task's fields and, if `input.update` has text, posts it as a progress update.
 * `data` is null on success when the editor removed their own access (task no longer visible).
 */
export async function updateTrackedTask(id: string, input: TrackedTaskInput): Promise<{ data: Task | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const invalid = validate(input);
  if (invalid) return { data: null, error: invalid };
  const updateText = input.update?.trim() ?? "";
  if (updateText) {
    const badUpdate = validateUpdateText(updateText);
    if (badUpdate) return { data: null, error: badUpdate };
  }
  const before = await loadVisible(id, session.username);
  if (!before) return { data: null, error: "Task not found" };
  if (!before.canEdit) return { data: null, error: `Only ${before.owner} and the people they allow can edit this task` };

  // Only the owner switches a task personal; anyone else keeps it as it was.
  const personal = before.canManageEditors ? input.personal : before.personal;

  const db = createServiceClient();
  const { error } = await db
    .from("tasks")
    .update({
      title: input.title.trim(),
      notes: input.notes.trim() || null,
      task_date: input.date,
      due_date: input.dueDate,
      priority: input.priority,
      is_personal: personal,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { data: null, error: error.message };

  const assigned = await setAssignees(
    id,
    assigneesFor({ ...input, personal }, before.owner),
    before.canManageEditors ? input.editors : null
  );
  if (assigned.error) return { data: null, error: assigned.error };

  const title = input.title.trim();
  const changes: NotificationChange[] = [];
  pushChange(changes, "title", before.title, title);
  pushChange(changes, "priority", String(before.priority), String(input.priority));
  pushChange(changes, "date", before.date, input.date);
  pushChange(changes, "dueDate", before.dueDate, input.dueDate);
  pushChange(changes, "notes", before.notes, input.notes.trim(), { withValues: false });

  const after = { id, title, owner: before.owner, assignees: assigneesFor({ ...input, personal }, before.owner) };
  const stayed = [before.owner, ...before.assignees].filter((u) => !assigned.removed.includes(u));
  await Promise.all([
    notifyTask(session.username, after, "task_assigned", { dueDate: input.dueDate, priority: input.priority }, assigned.added),
    notifyTask(session.username, after, "task_unassigned", {}, assigned.removed),
    changes.length > 0
      ? notifyTask(session.username, after, "task_updated", { changes, dueDate: input.dueDate }, stayed)
      : Promise.resolve(0),
  ]);

  if (updateText) {
    const posted = await insertUpdate(session.username, { ...after, assignees: stayed }, updateText);
    if (posted.error) return { data: null, error: posted.error };
  }

  return { data: await loadVisible(id, session.username), error: null };
}

export async function setTaskDone(id: string, done: boolean): Promise<{ error: string | null }> {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };
  const task = await loadVisible(id, session.username);
  if (!task) return { error: "Task not found" };
  if (!task.canMarkDone) return { error: "Only the owner can mark this task done" };

  const db = createServiceClient();
  const { error } = await db
    .from("tasks")
    .update({ done, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  if (task.done !== done) await notifyTask(session.username, task, "task_done", { done });
  return { error: null };
}

/** Newest first. Same visibility as the task itself. */
export async function listTaskUpdates(taskId: string): Promise<{ data: TaskProgressUpdate[] | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if (!(await loadVisible(taskId, session.username))) return { data: null, error: "Task not found" };

  const db = createServiceClient();
  const { data, error } = await db
    .from("task_updates")
    .select(UPDATE_COLUMNS)
    .eq("task_id", taskId)
    .order("created_at", { ascending: false });
  if (error) return { data: null, error: error.message };
  return { data: (data as TaskUpdateRow[]).map(toTaskUpdate), error: null };
}

/** Inserts a progress update and notifies the people on the task. */
async function insertUpdate(
  actor: string,
  task: { id: string; title: string; owner: string; assignees: string[] },
  text: string
): Promise<{ data: TaskProgressUpdate | null; error: string | null }> {
  const db = createServiceClient();
  const { data, error } = await db
    .from("task_updates")
    .insert({ task_id: task.id, username: actor, body: text })
    .select(UPDATE_COLUMNS)
    .single();
  if (error || !data) return { data: null, error: error?.message ?? "Failed to add update" };
  await notifyTask(actor, task, "task_progress", {
    body: text.length > 200 ? `${text.slice(0, 199)}…` : text,
  });
  return { data: toTaskUpdate(data as TaskUpdateRow), error: null };
}

/**
 * Posts a progress update. Anyone who can see the task may post, including view-only assignees.
 * Updates never touch the task's notes.
 */
export async function addTaskUpdate(taskId: string, body: string): Promise<{ data: TaskProgressUpdate | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const text = body.trim();
  const invalid = validateUpdateText(text);
  if (invalid) return { data: null, error: invalid };
  const task = await loadVisible(taskId, session.username);
  if (!task) return { data: null, error: "Task not found" };
  return insertUpdate(session.username, task, text);
}

/** Only the author can edit their update. Sets `edited_at`, so it shows as new to everyone else again. */
export async function editTaskUpdate(
  updateId: string,
  body: string
): Promise<{ data: TaskProgressUpdate | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const text = body.trim();
  const invalid = validateUpdateText(text);
  if (invalid) return { data: null, error: invalid };

  const db = createServiceClient();
  const { data: existing } = await db
    .from("task_updates")
    .select("task_id, username")
    .eq("id", updateId)
    .maybeSingle();
  if (!existing || !(await loadVisible(existing.task_id as string, session.username))) {
    return { data: null, error: "Update not found" };
  }
  if (existing.username !== session.username) return { data: null, error: "You can only edit your own updates" };

  const { data, error } = await db
    .from("task_updates")
    .update({ body: text, edited_at: new Date().toISOString() })
    .eq("id", updateId)
    .select(UPDATE_COLUMNS)
    .single();
  if (error || !data) return { data: null, error: error?.message ?? "Failed to edit update" };
  return { data: toTaskUpdate(data as TaskUpdateRow), error: null };
}

/**
 * Ticks/unticks "Acknowledge task" for the caller (they've seen the task itself) and returns the
 * refreshed task. Only assignees other than the owner. Independent of reading updates.
 */
export async function setTaskAcknowledged(
  id: string,
  acknowledged: boolean
): Promise<{ data: Task | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const task = await loadVisible(id, session.username);
  if (!task) return { data: null, error: "Task not found" };
  if (!task.canAcknowledge) return { data: null, error: "Only assignees can acknowledge this task" };

  const db = createServiceClient();
  const { error } = await db
    .from("task_assignees")
    .update({ acknowledged_at: acknowledged ? new Date().toISOString() : null })
    .eq("task_id", id)
    .eq("username", session.username);
  if (error) return { data: null, error: error.message };
  if (acknowledged) await notifyTask(session.username, task, "task_ack", {}, [task.owner]);
  return { data: await loadVisible(id, session.username), error: null };
}

/**
 * Marks every current update read (or unread) for the caller and returns the refreshed task.
 * Assignees store it on their assignment, the owner on the task. No notification.
 */
export async function setTaskUpdatesRead(
  id: string,
  read: boolean
): Promise<{ data: Task | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const task = await loadVisible(id, session.username);
  if (!task) return { data: null, error: "Task not found" };
  if (!task.canReadUpdates) return { data: null, error: "Only people on this task can mark its updates read" };

  const at = read ? new Date().toISOString() : null;
  const db = createServiceClient();
  const { error } =
    task.owner === session.username
      ? await db.from("tasks").update({ owner_read_at: at }).eq("id", id)
      : await db
          .from("task_assignees")
          .update({ updates_read_at: at })
          .eq("task_id", id)
          .eq("username", session.username);
  if (error) return { data: null, error: error.message };
  return { data: await loadVisible(id, session.username), error: null };
}

export async function deleteTrackedTask(id: string): Promise<{ error: string | null }> {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };
  const task = await loadVisible(id, session.username);
  if (!task) return { error: "Task not found" };
  if (!task.canDelete) return { error: "Only the owner can delete this task" };

  const db = createServiceClient();
  const { error } = await db.from("tasks").delete().eq("id", id);
  if (error) return { error: error.message };
  await notifyTask(session.username, task, "task_deleted");
  return { error: null };
}

/**
 * Sends a "REMINDER" about a task to the people on it (owner + assignees, minus the sender):
 * everyone, or just `usernames`. Anyone who can see the task may ping it. At most one ping per
 * person per task per PING_COOLDOWN_MS; those are counted in `skipped`.
 */
export async function pingTrackedTask(
  id: string,
  usernames: string[] | null
): Promise<{ data: { sent: number; skipped: number } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const task = await loadVisible(id, session.username);
  if (!task) return { data: null, error: "Task not found" };

  const pool = [...new Set([task.owner, ...task.assignees])].filter((u) => u !== session.username);
  const wanted = usernames === null ? pool : pool.filter((u) => usernames.includes(u));
  if (wanted.length === 0) return { data: null, error: "Pick at least one person to remind" };

  const db = createServiceClient();
  const { data: recent, error } = await db
    .from("notifications")
    .select("recipient")
    .eq("kind", "task_ping")
    .eq("source_id", id)
    .in("recipient", wanted)
    .gte("created_at", new Date(Date.now() - PING_COOLDOWN_MS).toISOString());
  if (error) return { data: null, error: error.message };
  const justPinged = new Set((recent ?? []).map((r) => r.recipient as string));
  const recipients = wanted.filter((u) => !justPinged.has(u));
  if (recipients.length === 0) return { data: null, error: "Already reminded in the last minute. Try again shortly." };

  const sent = await notifyTask(
    session.username,
    task,
    "task_ping",
    { dueDate: task.dueDate, date: task.date, priority: task.priority },
    recipients
  );
  if (sent === 0) return { data: null, error: "Couldn't send the reminder. Try again." };
  return { data: { sent, skipped: justPinged.size }, error: null };
}
