"use server";

// The Company Inbox's "Blocked senders" dialog: list, add, edit and remove addresses whose
// new mail is moved straight to Trash. Delete-driven auto-blocking lives in lib/actions/mail.ts.
// Viewing needs page access; changes need edit access to the page.

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { fetchBlockedSenders, toBlockedSender } from "@/lib/mail-blocklist";
import {
  BLOCK_NOTE_MAX,
  OWN_MAILBOXES,
  normalizeBlockAddress,
  type BlockedSender,
} from "@/lib/mail-blocklist-constants";

type Result<T> = { data: T | null; error: string | null };

const COLS =
  "id, address, note, source, source_account, source_subject, added_by, created_at, blocked_since, blocked_count, last_blocked_at";

async function requireView(): Promise<string | null> {
  const session = await getSession();
  if (!session) return "Unauthorized";
  const { role, permissions } = await getMyPermissions();
  return isAllowed(role, permissions, "others", "company-inbox") ? null : "Forbidden";
}

async function requireEdit(): Promise<{ username: string | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { username: null, error: "Unauthorized" };
  const denied = await requireItemEdit("others", "company-inbox");
  return denied ? { username: null, error: denied } : { username: session.username, error: null };
}

function checkAddress(raw: string): { address: string | null; error: string | null } {
  const address = normalizeBlockAddress(raw);
  if (!address) return { address: null, error: `"${raw.trim()}" doesn't look like a valid email address` };
  if (OWN_MAILBOXES.includes(address)) {
    return { address: null, error: "You can't block one of our own mailboxes" };
  }
  return { address, error: null };
}

const clipNote = (note: string | undefined) => (note ?? "").trim().slice(0, BLOCK_NOTE_MAX);

function duplicateError(error: { code?: string; message: string }, address: string): string {
  return error.code === "23505" ? `${address} is already blocked` : error.message;
}

export async function listBlockedSenders(): Promise<Result<BlockedSender[]>> {
  const denied = await requireView();
  if (denied) return { data: null, error: denied };
  return fetchBlockedSenders();
}

export async function addBlockedSender(input: { address: string; note?: string }): Promise<Result<BlockedSender>> {
  const { username, error: denied } = await requireEdit();
  if (denied) return { data: null, error: denied };

  const { address, error } = checkAddress(input.address);
  if (!address) return { data: null, error };

  const { data, error: dbError } = await createServiceClient()
    .from("mail_blocked_senders")
    .insert({ address, note: clipNote(input.note), source: "manual", added_by: username })
    .select(COLS)
    .single();
  if (dbError) return { data: null, error: duplicateError(dbError, address) };
  return { data: toBlockedSender(data), error: null };
}

export async function updateBlockedSender(
  id: string,
  input: { address: string; note?: string }
): Promise<Result<BlockedSender>> {
  const { error: denied } = await requireEdit();
  if (denied) return { data: null, error: denied };

  const { address, error } = checkAddress(input.address);
  if (!address) return { data: null, error };

  const supabase = createServiceClient();
  const { data: current, error: readError } = await supabase
    .from("mail_blocked_senders")
    .select("address")
    .eq("id", id)
    .maybeSingle();
  if (readError) return { data: null, error: readError.message };
  if (!current) return { data: null, error: "Not found" };

  const now = new Date().toISOString();
  const changes: Record<string, unknown> = { address, note: clipNote(input.note), updated_at: now };
  // A corrected address only catches mail from now on, and its old counts belonged to the old one.
  if (address !== current.address) {
    changes.blocked_since = now;
    changes.blocked_count = 0;
    changes.last_blocked_at = null;
  }

  const { data, error: dbError } = await supabase
    .from("mail_blocked_senders")
    .update(changes)
    .eq("id", id)
    .select(COLS)
    .single();
  if (dbError) return { data: null, error: duplicateError(dbError, address) };
  return { data: toBlockedSender(data), error: null };
}

export async function removeBlockedSender(id: string): Promise<Result<{ ok: true }>> {
  const { error: denied } = await requireEdit();
  if (denied) return { data: null, error: denied };

  const { error } = await createServiceClient().from("mail_blocked_senders").delete().eq("id", id);
  if (error) return { data: null, error: error.message };
  return { data: { ok: true }, error: null };
}
