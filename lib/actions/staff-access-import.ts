"use server";

import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { sanitizeStoredAccess } from "@/lib/permissions";
import { planDeletes } from "@/lib/import-sync";
import {
  type AccessLevel,
  type Role,
  type StoredAccess,
  fromStoredAccess,
  personalLevel,
  toRole,
  withPersonalLevel,
} from "@/lib/roles";
import {
  STAFF_ACCESS_KIND,
  type AccessColumn,
  type ParseIssue,
  parseStaffAccessWorkbook,
} from "@/lib/xlsx/staff-access";
import { deleteStaffMember } from "@/lib/actions/staff";

/**
 * Manage Users → Import access: applies an edited "Export access" workbook (lib/xlsx/staff-access.ts).
 * Admin only. Preview first, then apply, which re-reads the file rather than trusting the preview.
 *
 *  - Each page cell sets that person's level (Edit / View / blank = none). Admin rows are ignored.
 *  - A username removed from an exported file is deleted, through deleteStaffMember, with their
 *    calendar events transferred to the chosen person (or deleted). Admins and the importer are
 *    never deleted. A file without the export marker never deletes.
 *  - Rows for accounts that don't exist (deleted or renamed since the export) are skipped.
 */

export interface AccessChange {
  page: string;
  from: AccessLevel;
  to: AccessLevel;
}

export interface AccessImportUser {
  username: string;
  role: Role;
  changes: AccessChange[];
}

export interface AccessImportDeletion {
  username: string;
  /** Calendar events they created, which need a new creator (or deleting). */
  createdEvents: number;
}

export interface AccessImportPreview {
  fromExport: boolean;
  exportedAt: string | null;
  exportedBy: string | null;
  changed: AccessImportUser[];
  unchangedCount: number;
  /** Admin rows in the file: always full access, so ignored. */
  adminRows: string[];
  /** Rows whose username has no account. */
  notFound: { line: number; username: string }[];
  issues: ParseIssue[];
  deletes: AccessImportDeletion[];
  /** Removed from the file but never deleted by an import. */
  protectedRemoved: { username: string; reason: "admin" | "self" }[];
  /** Who can take over deleted users' calendar events. */
  transferCandidates: string[];
}

type StaffRow = { id: string; username: string; role: Role; access: StoredAccess };

interface Plan {
  preview: AccessImportPreview;
  writes: { id: string; access: StoredAccess }[];
  deleteRows: StaffRow[];
}

async function requireAdminSession() {
  const session = await getSession();
  return session?.role === "admin" ? session : null;
}

/** The level as the portal treats it: "view" on a page with no view-only level is "edit". */
const effective = (col: AccessColumn, level: AccessLevel): AccessLevel =>
  level === "view" && col.noViewOnly ? "edit" : level;

async function plan(formData: FormData, me: string): Promise<{ data: Plan | null; error: string | null }> {
  const t = await getT();
  const file = formData.get("file");
  if (!(file instanceof File)) return { data: null, error: t("admin.importNoFile") };
  if (file.size > 5_000_000) return { data: null, error: t("admin.importTooLarge") };

  const parsed = parseStaffAccessWorkbook(Buffer.from(await file.arrayBuffer()));
  if (!parsed.data) {
    return { data: null, error: parsed.error === "read" ? t("admin.importUnreadable") : t("admin.importNoHeader") };
  }
  const { workbook, rows, issues } = parsed.data;

  const service = createServiceClient();
  const { data: staffData, error: staffError } = await service
    .from("staff")
    .select("id, username, role, permissions")
    .order("created_at", { ascending: true });
  if (staffError) return { data: null, error: staffError.message };
  const staff: StaffRow[] = (staffData ?? []).map((s) => ({
    id: s.id,
    username: s.username,
    role: toRole(s.role),
    access: sanitizeStoredAccess(s.permissions),
  }));
  const byUsername = new Map(staff.map((s) => [s.username, s]));

  const changed: AccessImportUser[] = [];
  const writes: Plan["writes"] = [];
  const adminRows: string[] = [];
  const notFound: AccessImportPreview["notFound"] = [];
  let unchangedCount = 0;

  for (const row of rows) {
    const member = byUsername.get(row.username);
    if (!member) {
      notFound.push({ line: row.line, username: row.username });
      continue;
    }
    if (member.role === "admin") {
      adminRows.push(member.username);
      continue;
    }
    let next = member.access;
    const changes: AccessChange[] = [];
    for (const [col, level] of row.levels) {
      const from = effective(col, personalLevel(member.access, col.section, col.id));
      const to = effective(col, level);
      if (from === to) continue;
      changes.push({ page: col.header, from, to });
      next = withPersonalLevel(next, col.section, col.id, to);
    }
    if (changes.length === 0) {
      unchangedCount++;
      continue;
    }
    changed.push({ username: member.username, role: member.role, changes });
    writes.push({ id: member.id, access: sanitizeStoredAccess(fromStoredAccess(next)) });
  }

  // Rows that failed to parse were still in the file, so they're never treated as removed.
  const inFile = [
    ...rows.map((r) => r.username),
    ...issues.flatMap((i) => ("username" in i ? [i.username] : [])),
  ];
  const sync = planDeletes(workbook, STAFF_ACCESS_KIND, inFile, new Set(byUsername.keys()));

  const protectedRemoved: AccessImportPreview["protectedRemoved"] = [];
  const deleteRows: StaffRow[] = [];
  for (const { key } of sync.deletes) {
    const member = byUsername.get(key)!;
    if (member.username === me) protectedRemoved.push({ username: key, reason: "self" });
    else if (member.role === "admin") protectedRemoved.push({ username: key, reason: "admin" });
    else deleteRows.push(member);
  }

  const eventCounts = new Map<string, number>();
  if (deleteRows.length) {
    const { data: events, error: eventsError } = await service
      .from("calendar_tasks")
      .select("created_by")
      .in("created_by", deleteRows.map((d) => d.username));
    if (eventsError) return { data: null, error: eventsError.message };
    for (const e of events ?? []) eventCounts.set(e.created_by, (eventCounts.get(e.created_by) ?? 0) + 1);
  }
  const deleting = new Set(deleteRows.map((d) => d.username));

  return {
    data: {
      preview: {
        fromExport: sync.fromExport,
        exportedAt: sync.exportedAt,
        exportedBy: sync.exportedBy,
        changed,
        unchangedCount,
        adminRows,
        notFound,
        issues,
        deletes: deleteRows.map((d) => ({ username: d.username, createdEvents: eventCounts.get(d.username) ?? 0 })),
        protectedRemoved,
        transferCandidates: staff.map((s) => s.username).filter((u) => !deleting.has(u)),
      },
      writes,
      deleteRows,
    },
    error: null,
  };
}

/** Reads the uploaded file and reports what importing it would do. Writes nothing. */
export async function previewStaffAccessImport(
  formData: FormData
): Promise<{ data: AccessImportPreview | null; error: string | null }> {
  const session = await requireAdminSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const res = await plan(formData, session.username);
  return { data: res.data?.preview ?? null, error: res.error };
}

/**
 * Applies the file. formData carries:
 *  - "file": the same workbook the preview read (re-parsed here);
 *  - "eventsTo": who takes over deleted users' calendar events, or "" to delete those events;
 *  - "confirmDeletes": JSON array of the usernames the preview listed for deletion. If the
 *    accounts changed since the preview, the import stops instead of deleting someone unseen.
 */
export async function applyStaffAccessImport(
  formData: FormData
): Promise<{ data: { updated: number; deleted: number } | null; error: string | null }> {
  const session = await requireAdminSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const t = await getT();

  const res = await plan(formData, session.username);
  if (!res.data) return { data: null, error: res.error };
  const { writes, deleteRows, preview } = res.data;

  let confirmed: string[] = [];
  try {
    const raw = JSON.parse(String(formData.get("confirmDeletes") ?? "[]"));
    if (Array.isArray(raw)) confirmed = raw.map(String);
  } catch {
    confirmed = [];
  }
  const planned = deleteRows.map((d) => d.username).sort();
  if (planned.join("\n") !== [...new Set(confirmed)].sort().join("\n")) {
    return { data: null, error: t("admin.importDeletesChanged") };
  }

  const eventsTo = String(formData.get("eventsTo") ?? "");
  if (eventsTo && !preview.transferCandidates.includes(eventsTo)) {
    return { data: null, error: t("errors.deleteTransferInvalid") };
  }

  const service = createServiceClient();
  let updated = 0;
  for (const w of writes) {
    const { error } = await service.from("staff").update({ permissions: fromStoredAccess(w.access) }).eq("id", w.id);
    if (error) return { data: null, error: t("admin.importStopped", { count: updated, message: error.message }) };
    updated++;
  }

  let deleted = 0;
  for (const member of deleteRows) {
    const { data: events, error: eventsError } = await service
      .from("calendar_tasks")
      .select("id")
      .eq("created_by", member.username);
    if (eventsError) return { data: null, error: eventsError.message };
    const transfers = Object.fromEntries((events ?? []).map((e) => [e.id, eventsTo || null]));
    const { error } = await deleteStaffMember(member.id, transfers);
    if (error) {
      return {
        data: null,
        error: t("admin.importDeleteStopped", { updated, deleted, name: member.username, message: error }),
      };
    }
    deleted++;
  }

  return { data: { updated, deleted }, error: null };
}
