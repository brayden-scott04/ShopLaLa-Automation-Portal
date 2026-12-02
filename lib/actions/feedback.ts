"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getItemAccess, requireItemEdit } from "@/lib/permissions";
import { getT } from "@/lib/i18n/server";
import {
  MAX_FEEDBACK_COMMENT,
  MAX_FEEDBACK_NOTE,
  MAX_FEEDBACK_PATH,
  isFeedbackCategory,
  type FeedbackCategory,
  type FeedbackEvent,
  type FeedbackEventKind,
  type FeedbackItem,
  type FeedbackStatus,
} from "@/lib/feedback-constants";

// Feedback: anyone signed in can submit from the bottom-right widget. Reading the list needs
// access to Others → Feedback; notes, resolve/reopen and delete need edit access there. Both
// tables have RLS on with no policies, so everything uses the service client after these checks.

type Result<T> = { data: T | null; error: string | null };

const SECTION = "others" as const;
const PAGE_ID = "feedback";

export async function submitFeedback(input: {
  category: FeedbackCategory;
  comment: string;
  pagePath: string;
}): Promise<Result<true>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const t = await getT();

  if (!isFeedbackCategory(input.category)) return { data: null, error: t("errors.feedbackCategory") };
  const comment = (input.comment ?? "").trim();
  if (comment.length > MAX_FEEDBACK_COMMENT) {
    return { data: null, error: t("errors.feedbackTooLong", { max: MAX_FEEDBACK_COMMENT }) };
  }
  const path = (input.pagePath ?? "").trim().slice(0, MAX_FEEDBACK_PATH);
  if (!path.startsWith("/")) return { data: null, error: "Not found" };

  const db = createServiceClient();
  const { error } = await db.from("feedback").insert({
    username: session.username,
    page_path: path,
    category: input.category,
    comment,
  });
  if (error) return { data: null, error: error.message };
  return { data: true, error: null };
}

interface FeedbackRow {
  id: string;
  username: string | null;
  page_path: string;
  category: FeedbackCategory;
  comment: string;
  status: FeedbackStatus;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  feedback_events: {
    id: string;
    actor: string | null;
    kind: FeedbackEventKind;
    body: string;
    created_at: string;
  }[];
}

function toItem(row: FeedbackRow): FeedbackItem {
  const events: FeedbackEvent[] = (row.feedback_events ?? [])
    .map((e) => ({ id: e.id, actor: e.actor, kind: e.kind, body: e.body, createdAt: e.created_at }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return {
    id: row.id,
    username: row.username,
    pagePath: row.page_path,
    category: row.category,
    comment: row.comment,
    status: row.status,
    resolvedBy: row.resolved_by,
    resolvedAt: row.resolved_at,
    createdAt: row.created_at,
    events,
  };
}

const SELECT =
  "id, username, page_path, category, comment, status, resolved_by, resolved_at, created_at, feedback_events (id, actor, kind, body, created_at)";

export async function listFeedback(): Promise<Result<FeedbackItem[]>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if ((await getItemAccess(SECTION, PAGE_ID)) === "none") return { data: null, error: "Forbidden" };

  const db = createServiceClient();
  const { data, error } = await db
    .from("feedback")
    .select(SELECT)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) return { data: null, error: error.message };
  return { data: (data as unknown as FeedbackRow[]).map(toItem), error: null };
}

async function getOne(id: string): Promise<Result<FeedbackItem>> {
  const db = createServiceClient();
  const { data, error } = await db.from("feedback").select(SELECT).eq("id", id).maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: "Not found" };
  return { data: toItem(data as unknown as FeedbackRow), error: null };
}

async function cleanNote(body: string, required: boolean): Promise<string | { error: string }> {
  const text = (body ?? "").trim();
  const t = await getT();
  if (required && !text) return { error: t("errors.feedbackNoteEmpty") };
  if (text.length > MAX_FEEDBACK_NOTE) return { error: t("errors.feedbackTooLong", { max: MAX_FEEDBACK_NOTE }) };
  return text;
}

/** Adds a note, labelled with the current account. Returns the updated entry. */
export async function addFeedbackNote(id: string, body: string): Promise<Result<FeedbackItem>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const denied = await requireItemEdit(SECTION, PAGE_ID);
  if (denied) return { data: null, error: denied };
  const note = await cleanNote(body, true);
  if (typeof note !== "string") return { data: null, error: note.error };

  const db = createServiceClient();
  const { error } = await db
    .from("feedback_events")
    .insert({ feedback_id: id, actor: session.username, kind: "note", body: note });
  if (error) return { data: null, error: error.code === "23503" ? "Not found" : error.message };
  return getOne(id);
}

/** Marks resolved (with an optional note on what was done) or reopens. Both are logged. */
export async function setFeedbackStatus(
  id: string,
  status: FeedbackStatus,
  body = ""
): Promise<Result<FeedbackItem>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const denied = await requireItemEdit(SECTION, PAGE_ID);
  if (denied) return { data: null, error: denied };
  if (status !== "open" && status !== "resolved") return { data: null, error: "Not found" };
  const note = await cleanNote(body, false);
  if (typeof note !== "string") return { data: null, error: note.error };

  const db = createServiceClient();
  const resolved = status === "resolved";
  const { data: updated, error } = await db
    .from("feedback")
    .update({
      status,
      resolved_by: resolved ? session.username : null,
      resolved_at: resolved ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .select("id");
  if (error) return { data: null, error: error.message };
  if (!updated?.length) return { data: null, error: "Not found" };

  const { error: eventError } = await db.from("feedback_events").insert({
    feedback_id: id,
    actor: session.username,
    kind: resolved ? "resolved" : "reopened",
    body: note,
  });
  if (eventError) return { data: null, error: eventError.message };
  return getOne(id);
}

/** Permanently deletes one entry and its notes. The page asks for confirmation first. */
export async function deleteFeedback(id: string): Promise<Result<true>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const denied = await requireItemEdit(SECTION, PAGE_ID);
  if (denied) return { data: null, error: denied };

  const db = createServiceClient();
  const { error } = await db.from("feedback").delete().eq("id", id);
  if (error) return { data: null, error: error.message };
  return { data: true, error: null };
}
