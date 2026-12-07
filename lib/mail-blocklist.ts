// Server-only blocklist storage for the Company Inbox, used by lib/actions/mail.ts (auto-block
// on delete, auto-trash on load, unblock on restore) and lib/actions/mail-blocklist.ts (the
// "Blocked senders" dialog). Deliberately NOT a "use server" module: none of these may be
// callable from the browser without the callers' access checks. Table:
// sql/mail_blocked_senders_migration.sql.
import { createServiceClient } from "@/lib/supabase/service";
import type { BlockedSender, BlockSource } from "@/lib/mail-blocklist-constants";

const COLS =
  "id, address, note, source, source_account, source_subject, added_by, created_at, blocked_since, blocked_count, last_blocked_at";

interface Row {
  id: string;
  address: string;
  note: string;
  source: BlockSource;
  source_account: string | null;
  source_subject: string | null;
  added_by: string | null;
  created_at: string;
  blocked_since: string;
  blocked_count: number;
  last_blocked_at: string | null;
}

export function toBlockedSender(r: Row): BlockedSender {
  return {
    id: r.id,
    address: r.address,
    note: r.note,
    source: r.source,
    sourceAccount: r.source_account,
    sourceSubject: r.source_subject,
    addedBy: r.added_by,
    createdAt: r.created_at,
    blockedSince: r.blocked_since,
    blockedCount: r.blocked_count,
    lastBlockedAt: r.last_blocked_at,
  };
}

export async function fetchBlockedSenders(): Promise<{ data: BlockedSender[] | null; error: string | null }> {
  const { data, error } = await createServiceClient()
    .from("mail_blocked_senders")
    .select(COLS)
    .order("created_at", { ascending: false });
  if (error) return { data: null, error: error.message };
  return { data: (data as Row[]).map(toBlockedSender), error: null };
}

/** address → when blocking started. Empty (never throws) if the table is missing or unreachable. */
export async function loadBlockMap(): Promise<Map<string, Date>> {
  const { data, error } = await createServiceClient()
    .from("mail_blocked_senders")
    .select("address, blocked_since");
  const out = new Map<string, Date>();
  if (error || !data) return out;
  for (const r of data as { address: string; blocked_since: string }[]) {
    out.set(r.address, new Date(r.blocked_since));
  }
  return out;
}

/**
 * Adds `address` after a delete. Leaves an existing entry untouched (so its note and
 * blocked_since survive) and reports whether a new row was created, so Undo knows whether
 * to take it off again.
 */
export async function autoBlockSender(input: {
  address: string;
  account: string;
  subject: string;
  actor: string;
}): Promise<{ added: boolean; error: string | null }> {
  const { data, error } = await createServiceClient()
    .from("mail_blocked_senders")
    .upsert(
      {
        address: input.address,
        source: "auto_delete",
        source_account: input.account,
        source_subject: input.subject.slice(0, 500),
        added_by: input.actor,
      },
      { onConflict: "address", ignoreDuplicates: true }
    )
    .select("id");
  if (error) return { added: false, error: error.message };
  return { added: (data?.length ?? 0) > 0, error: null };
}

/** Removes these exact addresses; returns the ones that were on the list. */
export async function unblockAddresses(addresses: string[]): Promise<string[]> {
  const list = [...new Set(addresses.map((a) => a.toLowerCase()).filter(Boolean))];
  if (list.length === 0) return [];
  const { data, error } = await createServiceClient()
    .from("mail_blocked_senders")
    .delete()
    .in("address", list)
    .select("address");
  if (error || !data) return [];
  return (data as { address: string }[]).map((r) => r.address);
}

/** Bumps blocked_count / last_blocked_at for each address that just caught mail. Best-effort. */
export async function recordBlockedHits(hits: Map<string, number>): Promise<void> {
  if (hits.size === 0) return;
  const supabase = createServiceClient();
  const now = new Date().toISOString();
  const { data } = await supabase
    .from("mail_blocked_senders")
    .select("address, blocked_count")
    .in("address", [...hits.keys()]);
  await Promise.all(
    ((data ?? []) as { address: string; blocked_count: number }[]).map((r) =>
      supabase
        .from("mail_blocked_senders")
        .update({ blocked_count: r.blocked_count + (hits.get(r.address) ?? 0), last_blocked_at: now })
        .eq("address", r.address)
    )
  );
}
