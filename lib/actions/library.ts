"use server";

import { randomUUID } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { getItemAccess } from "@/lib/permissions";
import { getT } from "@/lib/i18n/server";
import { canManageProfiles, toRole, type Role } from "@/lib/roles";
import { notify } from "@/lib/notify";
import { NAV_GROUPS } from "@/lib/nav";
import { FIXED_LANDING_PAGES } from "@/lib/default-page";
import { runInLibraryContext } from "@/lib/library/context";
import { LIBRARY_ADAPTERS, type AdapterOptions } from "@/lib/library/adapters";
import { changeSetsDiffer, type ChangeSet } from "@/lib/library/changeset";
import { LIBRARY_TARGETS, TARGET_KEYS, isTargetKey, type TargetKey } from "@/lib/library/targets";
import {
  BACKUPS_KEPT,
  DECLINED_FILE_DAYS,
  LIBRARY_DEPARTMENTS,
  MAX_DENY_REASON,
  MAX_DESCRIPTION,
  MAX_TITLE,
  RECENT_LIMIT,
  departmentsForTeams,
  isAllowedFile,
  isLibraryDepartment,
  libraryRequestLink,
  maxBytes,
  type LibraryDepartment,
  type LibraryDocument,
  type LibraryOverview,
  type LibraryRequest,
  type LibraryRequestDetail,
  type LibraryTargetStatus,
  type RequestKind,
  type RequestStatus,
} from "@/lib/library/constants";

// Central Library (/library). Everyone signed in can view it. Uploading needs membership of the
// department (Teams: lib/library/constants.ts → departmentsForTeams; admins: every department).
// Approving, denying, restoring and removing documents need a leader or admin, read from the
// staff table rather than the session cookie. Both tables have RLS on with no policies, so all
// access is the service client after these checks. Files live in the private "library" bucket.
//
// Data uploads are previewed and applied through each page's own import actions, run inside
// runInLibraryContext (lib/library/context.ts), and every apply first stores a backup.

type Result<T> = { data: T | null; error: string | null };

const BUCKET = "library";
const SIGNED_URL_SECONDS = 120;

const REQUEST_COLUMNS =
  "id, kind, department, target, page_path, title, description, file_path, file_name, mime, size, options, status, preview, result, snapshot_path, restored_from, submitted_by, submitted_at, decided_by, decided_at, deny_reason, files_pruned_at";

interface RequestRow {
  id: string;
  kind: RequestKind;
  department: LibraryDepartment;
  target: string | null;
  page_path: string | null;
  title: string;
  description: string;
  file_path: string;
  file_name: string;
  mime: string | null;
  size: number;
  options: AdapterOptions | null;
  status: RequestStatus;
  preview: ChangeSet | null;
  result: Record<string, unknown> | null;
  snapshot_path: string | null;
  restored_from: string | null;
  submitted_by: string | null;
  submitted_at: string;
  decided_by: string | null;
  decided_at: string | null;
  deny_reason: string | null;
  files_pruned_at: string | null;
}

interface DocumentRow {
  id: string;
  department: LibraryDepartment;
  page_path: string | null;
  title: string;
  description: string;
  file_path: string;
  file_name: string;
  mime: string | null;
  size: number;
  published_by: string | null;
  published_at: string;
}

function toRequest(r: RequestRow): LibraryRequest {
  return {
    id: r.id,
    kind: r.kind,
    department: r.department,
    target: isTargetKey(r.target) ? r.target : null,
    pagePath: r.page_path,
    title: r.title,
    description: r.description,
    fileName: r.file_name,
    mime: r.mime,
    size: Number(r.size) || 0,
    status: r.status,
    preview: r.preview,
    result: r.result,
    hasFile: !r.files_pruned_at,
    hasSnapshot: Boolean(r.snapshot_path) && !r.files_pruned_at,
    restoredFrom: r.restored_from,
    submittedBy: r.submitted_by,
    submittedAt: r.submitted_at,
    decidedBy: r.decided_by,
    decidedAt: r.decided_at,
    denyReason: r.deny_reason,
  };
}

function toDocument(r: DocumentRow): LibraryDocument {
  return {
    id: r.id,
    department: r.department,
    pagePath: r.page_path,
    title: r.title,
    description: r.description,
    fileName: r.file_name,
    mime: r.mime,
    size: Number(r.size) || 0,
    publishedBy: r.published_by,
    publishedAt: r.published_at,
  };
}

interface Me {
  username: string;
  role: Role;
  departments: LibraryDepartment[];
  isApprover: boolean;
}

/** The signed-in person, their current role (from the staff table) and departments (from Teams). */
async function getMe(): Promise<Me | null> {
  const session = await getSession();
  if (!session) return null;
  const db = createServiceClient();
  const [staffRes, teamsRes] = await Promise.all([
    db.from("staff").select("role").eq("username", session.username).maybeSingle(),
    db.from("team_members").select("team_id").eq("username", session.username),
  ]);
  if (!staffRes.data) return null;
  const role = toRole(staffRes.data.role);
  let departments: LibraryDepartment[] = [];
  if (role === "admin") departments = [...LIBRARY_DEPARTMENTS];
  else {
    const ids = (teamsRes.data ?? []).map((t) => t.team_id as string);
    if (ids.length) {
      const { data: teams } = await db.from("teams").select("name").in("id", ids);
      departments = departmentsForTeams((teams ?? []).map((t) => t.name as string));
    }
  }
  return { username: session.username, role, departments, isApprover: canManageProfiles(role) };
}

function storage() {
  return createServiceClient().storage.from(BUCKET);
}

/** Every page a document can be linked to: the sidebar's fixed pages and every nav page. */
function linkablePaths(): Set<string> {
  return new Set<string>([
    ...FIXED_LANDING_PAGES.map((p) => p.href),
    ...NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href)),
  ]);
}

async function loadFile(path: string, name: string): Promise<File | null> {
  const { data, error } = await storage().download(path);
  if (error || !data) return null;
  return new File([await data.arrayBuffer()], name, { type: data.type });
}

async function loadRequest(id: string): Promise<RequestRow | null> {
  const { data } = await createServiceClient().from("library_requests").select(REQUEST_COLUMNS).eq("id", id).maybeSingle();
  return (data as RequestRow | null) ?? null;
}

function planFile(target: TargetKey, file: File, options: AdapterOptions, username: string) {
  return runInLibraryContext({ username, purpose: "preview", requestId: null }, () => LIBRARY_ADAPTERS[target].plan(file, options));
}

/** Uploads land under uploads/<username>/, so a request can only ever point at its own uploader's files. */
function ownsUpload(username: string, path: string): boolean {
  return path.startsWith(`uploads/${username}/`) && !path.includes("..");
}

// ── Reads ────────────────────────────────────────────────────────────────────────────────

export async function getLibraryOverview(): Promise<Result<LibraryOverview>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  const db = createServiceClient();

  // Retention for declined uploads: their files go DECLINED_FILE_DAYS after the decision.
  await pruneDeclined();

  const [recentRes, pendingRes, appliedRes, docsRes] = await Promise.all([
    db.from("library_requests").select(REQUEST_COLUMNS).order("submitted_at", { ascending: false }).limit(RECENT_LIMIT * 2),
    db.from("library_requests").select("id, target").eq("status", "pending"),
    db
      .from("library_requests")
      .select(REQUEST_COLUMNS)
      .in("status", ["approved", "failed"])
      .not("target", "is", null)
      .order("decided_at", { ascending: false })
      .limit(400),
    db
      .from("library_documents")
      .select("id, department, page_path, title, description, file_path, file_name, mime, size, published_by, published_at")
      .is("removed_at", null)
      .order("published_at", { ascending: false }),
  ]);
  for (const res of [recentRes, pendingRes, appliedRes, docsRes]) {
    if (res.error) return { data: null, error: res.error.message };
  }

  const applied = (appliedRes.data ?? []) as RequestRow[];
  const pendingByTarget = new Map<string, number>();
  for (const p of pendingRes.data ?? []) if (p.target) pendingByTarget.set(p.target, (pendingByTarget.get(p.target) ?? 0) + 1);

  const targets: LibraryTargetStatus[] = await Promise.all(
    TARGET_KEYS.map(async (key) => {
      const t = LIBRARY_TARGETS[key];
      const mine = applied.filter((r) => r.target === key);
      const last = mine.find((r) => r.status === "approved");
      return {
        key,
        access: await getItemAccess(t.section, t.itemId),
        lastUpdatedAt: last?.decided_at ?? null,
        lastUpdatedBy: last?.submitted_by ?? null,
        pending: pendingByTarget.get(key) ?? 0,
        backups: mine.filter((r) => r.snapshot_path && !r.files_pruned_at).slice(0, BACKUPS_KEPT).map(toRequest),
      };
    })
  );

  // Recent activity: newest submission or decision first.
  const activityTime = (r: RequestRow) => r.decided_at ?? r.submitted_at;
  const recent = ((recentRes.data ?? []) as RequestRow[])
    .sort((a, b) => activityTime(b).localeCompare(activityTime(a)))
    .slice(0, RECENT_LIMIT)
    .map(toRequest);

  return {
    data: {
      me: me.username,
      myDepartments: me.departments,
      isApprover: me.isApprover,
      targets,
      documents: ((docsRes.data ?? []) as DocumentRow[]).map(toDocument),
      recent,
      pendingCount: (pendingRes.data ?? []).length,
    },
    error: null,
  };
}

/** The signed-in person's departments and whether they approve, for page import dialogs. */
export async function getLibraryMe(): Promise<Result<{ departments: LibraryDepartment[]; isApprover: boolean }>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  return { data: { departments: me.departments, isApprover: me.isApprover }, error: null };
}

/** Pending requests, for approvers' "Upload requests" list (oldest first). */
export async function listPendingRequests(): Promise<Result<LibraryRequest[]>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  if (!me.isApprover) return { data: null, error: "Forbidden" };
  const { data, error } = await createServiceClient()
    .from("library_requests")
    .select(REQUEST_COLUMNS)
    .eq("status", "pending")
    .order("submitted_at", { ascending: true });
  if (error) return { data: null, error: error.message };
  return { data: ((data ?? []) as RequestRow[]).map(toRequest), error: null };
}

/** For the sidebar badge: pending requests, or 0 for anyone who can't approve. */
export async function getLibraryPendingCount(): Promise<number> {
  const me = await getMe();
  if (!me?.isApprover) return 0;
  const { count } = await createServiceClient()
    .from("library_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");
  return count ?? 0;
}

/** Approved documents linked to a page, for its header's Resources button. */
export async function getPageResources(pagePath: string): Promise<Result<LibraryDocument[]>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const { data, error } = await createServiceClient()
    .from("library_documents")
    .select("id, department, page_path, title, description, file_path, file_name, mime, size, published_by, published_at")
    .eq("page_path", pagePath)
    .is("removed_at", null)
    .order("published_at", { ascending: false });
  // Before the migration is applied the table doesn't exist: no resources, no error on every page.
  if (error) return { data: [], error: null };
  return { data: ((data ?? []) as DocumentRow[]).map(toDocument), error: null };
}

/** One request with a live re-plan against today's data (pending data requests only). */
export async function getLibraryRequest(id: string): Promise<Result<LibraryRequestDetail>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  const row = await loadRequest(id);
  if (!row) return { data: null, error: "Not found" };
  const request = toRequest(row);

  let live: ChangeSet | null = null;
  let liveError: string | null = null;
  const pendingData = row.status === "pending" && row.kind !== "document" && request.target;
  if (pendingData && (me.isApprover || row.submitted_by === me.username)) {
    const file = await loadFile(row.file_path, row.file_name);
    if (!file) liveError = (await getT())("library.errors.fileMissing");
    else {
      const res = await planFile(request.target!, file, row.options ?? {}, me.username);
      live = res.data?.changeSet ?? null;
      liveError = res.error;
    }
  }
  return {
    data: {
      request,
      live,
      liveError,
      changedSinceSubmit: changeSetsDiffer(row.preview, live),
      canDecide: me.isApprover && row.status === "pending",
      canCancel: row.status === "pending" && row.submitted_by === me.username,
    },
    error: null,
  };
}

// ── Upload + submit ──────────────────────────────────────────────────────────────────────

export interface StartUploadInput {
  kind: "data" | "document";
  department: LibraryDepartment;
  target?: TargetKey | null;
  fileName: string;
  size: number;
}

/**
 * Checks the department and the file's type and size, then hands back a signed upload URL so the
 * browser sends the file straight to storage (no Vercel body limit).
 */
export async function startLibraryUpload(input: StartUploadInput): Promise<Result<{ path: string; token: string }>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  const t = await getT();

  const department = input.kind === "data" && isTargetKey(input.target) ? LIBRARY_TARGETS[input.target].department : input.department;
  if (input.kind === "data" && !isTargetKey(input.target)) return { data: null, error: t("library.errors.pickPage") };
  if (!isLibraryDepartment(department)) return { data: null, error: t("library.errors.pickDepartment") };
  if (!me.departments.includes(department)) return { data: null, error: t("library.errors.notInDepartment") };

  const name = String(input.fileName ?? "").trim();
  if (!name || !isAllowedFile(input.kind, name)) return { data: null, error: t(input.kind === "data" ? "library.errors.dataType" : "library.errors.documentType") };
  if (!(input.size > 0)) return { data: null, error: t("library.errors.emptyFile") };
  if (input.size > maxBytes(input.kind)) {
    return { data: null, error: t("library.errors.tooLarge", { max: Math.round(maxBytes(input.kind) / 1024 / 1024) }) };
  }

  const safe = name.replace(/[^\w.\- ]+/g, "_").slice(-120);
  const path = `uploads/${me.username}/${randomUUID()}/${safe}`;
  const { data, error } = await storage().createSignedUploadUrl(path);
  if (error || !data) return { data: null, error: error?.message ?? t("library.errors.uploadFailed") };
  return { data: { path: data.path, token: data.token }, error: null };
}

/** What a just-uploaded data file would change on its page. Writes nothing. */
export async function previewLibraryUpload(input: {
  path: string;
  fileName: string;
  target: TargetKey;
  options?: AdapterOptions;
}): Promise<Result<{ changeSet: ChangeSet; options: AdapterOptions }>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  const t = await getT();
  if (!isTargetKey(input.target)) return { data: null, error: t("library.errors.pickPage") };
  if (!me.departments.includes(LIBRARY_TARGETS[input.target].department)) return { data: null, error: t("library.errors.notInDepartment") };
  if (!ownsUpload(me.username, input.path)) return { data: null, error: "Forbidden" };

  const file = await loadFile(input.path, input.fileName);
  if (!file) return { data: null, error: t("library.errors.fileMissing") };
  const res = await planFile(input.target, file, input.options ?? {}, me.username);
  if (!res.data) return { data: null, error: res.error };
  return { data: { changeSet: res.data.changeSet, options: { ...(input.options ?? {}), ...(res.data.options ?? {}) } }, error: null };
}

export interface SubmitInput {
  kind: "data" | "document";
  department: LibraryDepartment;
  target?: TargetKey | null;
  pagePath?: string | null;
  title?: string;
  description: string;
  path: string;
  fileName: string;
  mime?: string | null;
  size: number;
  options?: AdapterOptions;
  /** Leaders/admins only: approve straight away (still logged and backed up). */
  applyNow?: boolean;
}

/**
 * Creates the request. A data upload is re-planned here (the browser's preview isn't trusted) and
 * refused if it has blocking problems. Leaders and admins are notified, unless the submitter is
 * one and chose to apply it now.
 */
export async function submitLibraryRequest(input: SubmitInput): Promise<Result<{ id: string; status: RequestStatus; error?: string }>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  const t = await getT();

  const isData = input.kind === "data";
  if (isData && !isTargetKey(input.target)) return { data: null, error: t("library.errors.pickPage") };
  const department = isData ? LIBRARY_TARGETS[input.target as TargetKey].department : input.department;
  if (!isLibraryDepartment(department)) return { data: null, error: t("library.errors.pickDepartment") };
  if (!me.departments.includes(department)) return { data: null, error: t("library.errors.notInDepartment") };
  if (!ownsUpload(me.username, input.path)) return { data: null, error: "Forbidden" };
  if (!isAllowedFile(input.kind, input.fileName)) return { data: null, error: t("library.errors.documentType") };

  const description = (input.description ?? "").trim();
  if (!description) return { data: null, error: t("library.errors.descriptionRequired") };
  if (description.length > MAX_DESCRIPTION) return { data: null, error: t("library.errors.descriptionTooLong", { max: MAX_DESCRIPTION }) };
  const title = ((input.title ?? "").trim() || input.fileName).slice(0, MAX_TITLE);

  let pagePath: string | null = null;
  if (!isData && input.pagePath) {
    if (!linkablePaths().has(input.pagePath)) return { data: null, error: t("library.errors.badPage") };
    pagePath = input.pagePath;
  }
  if (isData) pagePath = LIBRARY_TARGETS[input.target as TargetKey].href;

  const file = await loadFile(input.path, input.fileName);
  if (!file) return { data: null, error: t("library.errors.fileMissing") };

  let preview: ChangeSet | null = null;
  let options: AdapterOptions = {};
  if (isData) {
    const res = await planFile(input.target as TargetKey, file, input.options ?? {}, me.username);
    if (!res.data) return { data: null, error: res.error };
    preview = res.data.changeSet;
    options = { ...(input.options ?? {}), ...(res.data.options ?? {}) };
    if (preview.blocking.length) return { data: null, error: preview.blocking.join(" ") };
  }

  const { data: row, error } = await createServiceClient()
    .from("library_requests")
    .insert({
      kind: input.kind,
      department,
      target: isData ? input.target : null,
      page_path: pagePath,
      title,
      description,
      file_path: input.path,
      file_name: input.fileName,
      mime: input.mime ?? file.type ?? null,
      size: file.size,
      options,
      preview,
      submitted_by: me.username,
    })
    .select("id")
    .single();
  if (error || !row) return { data: null, error: error?.message ?? t("library.errors.submitFailed") };

  if (input.applyNow && me.isApprover) {
    const applied = await approveInternal(row.id, me.username);
    return { data: { id: row.id, status: applied.data?.status ?? "pending", error: applied.error ?? undefined }, error: null };
  }

  const { data: approvers } = await createServiceClient().from("staff").select("username").in("role", ["admin", "leader"]);
  await notify({
    recipients: (approvers ?? []).map((a) => a.username as string),
    actor: me.username,
    kind: "library_request",
    sourceType: "library",
    sourceId: row.id,
    data: { title: isData ? `target:${input.target}` : title },
    link: libraryRequestLink(row.id),
  });
  return { data: { id: row.id, status: "pending" }, error: null };
}

/** The submitter withdraws a pending request. */
export async function cancelLibraryRequest(id: string): Promise<Result<null>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  const { data, error } = await createServiceClient()
    .from("library_requests")
    .update({ status: "cancelled", decided_at: new Date().toISOString(), decided_by: me.username })
    .eq("id", id)
    .eq("status", "pending")
    .eq("submitted_by", me.username)
    .select("id");
  if (error) return { data: null, error: error.message };
  if (!data?.length) return { data: null, error: (await getT())("library.errors.notPending") };
  return { data: null, error: null };
}

// ── Decisions ────────────────────────────────────────────────────────────────────────────

export async function approveLibraryRequest(id: string): Promise<Result<{ status: RequestStatus }>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  if (!me.isApprover) return { data: null, error: "Forbidden" };
  return approveInternal(id, me.username);
}

export async function denyLibraryRequest(id: string, reason?: string): Promise<Result<null>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  if (!me.isApprover) return { data: null, error: "Forbidden" };
  const t = await getT();
  const text = (reason ?? "").trim();
  if (text.length > MAX_DENY_REASON) return { data: null, error: t("library.errors.reasonTooLong", { max: MAX_DENY_REASON }) };

  const { data, error } = await createServiceClient()
    .from("library_requests")
    .update({ status: "denied", decided_by: me.username, decided_at: new Date().toISOString(), deny_reason: text || null })
    .eq("id", id)
    .eq("status", "pending")
    .select(REQUEST_COLUMNS);
  if (error) return { data: null, error: error.message };
  const row = (data?.[0] as RequestRow | undefined) ?? null;
  if (!row) return { data: null, error: t("library.errors.notPending") };

  if (row.submitted_by) {
    await notify({
      recipients: [row.submitted_by],
      actor: me.username,
      kind: "library_denied",
      sourceType: "library",
      sourceId: row.id,
      data: { title: requestLabel(row), body: text || undefined },
      link: libraryRequestLink(row.id),
    });
  }
  return { data: null, error: null };
}

/** How a notification names a request: a data page (translated on render) or the document title. */
function requestLabel(row: RequestRow): string {
  return row.target ? `target:${row.target}` : row.title;
}

/**
 * Approves one pending request. Claims it first (pending → applying in one conditional update),
 * so two approvers can't apply it twice. Data: backup, then apply through the page's import.
 */
async function approveInternal(id: string, approver: string): Promise<Result<{ status: RequestStatus }>> {
  const t = await getT();
  const db = createServiceClient();
  const now = new Date().toISOString();

  const { data: claimed, error: claimError } = await db
    .from("library_requests")
    .update({ status: "applying", decided_by: approver, decided_at: now })
    .eq("id", id)
    .eq("status", "pending")
    .select(REQUEST_COLUMNS);
  if (claimError) return { data: null, error: claimError.message };
  const row = (claimed?.[0] as RequestRow | undefined) ?? null;
  if (!row) return { data: null, error: t("library.errors.notPending") };

  const finish = async (status: RequestStatus, patch: Record<string, unknown> = {}) => {
    await db.from("library_requests").update({ status, ...patch }).eq("id", id);
    if (row.submitted_by && status !== "pending") {
      await notify({
        recipients: [row.submitted_by],
        actor: approver,
        kind: status === "approved" ? "library_approved" : "library_failed",
        sourceType: "library",
        sourceId: id,
        data: { title: requestLabel(row) },
        link: libraryRequestLink(id),
      });
    }
  };

  if (row.kind === "document") {
    const { error } = await db.from("library_documents").insert({
      request_id: row.id,
      department: row.department,
      page_path: row.page_path,
      title: row.title,
      description: row.description,
      file_path: row.file_path,
      file_name: row.file_name,
      mime: row.mime,
      size: row.size,
      published_by: row.submitted_by,
    });
    if (error) {
      await db.from("library_requests").update({ status: "pending", decided_by: null, decided_at: null }).eq("id", id);
      return { data: null, error: error.message };
    }
    await finish("approved");
    return { data: { status: "approved" }, error: null };
  }

  if (!isTargetKey(row.target)) {
    await finish("failed", { result: { error: "Unknown page" } });
    return { data: { status: "failed" }, error: "Unknown page" };
  }
  const adapter = LIBRARY_ADAPTERS[row.target];
  const file = await loadFile(row.file_path, row.file_name);
  if (!file) {
    await db.from("library_requests").update({ status: "pending", decided_by: null, decided_at: null }).eq("id", id);
    return { data: null, error: t("library.errors.fileMissing") };
  }

  // 1. Backup. Without one nothing is applied: the request goes back to pending.
  const snap = await runInLibraryContext({ username: approver, purpose: "snapshot", requestId: id }, () => adapter.snapshot(approver));
  let snapshotPath: string | null = null;
  if (snap.data) {
    snapshotPath = `backups/${id}/${snap.data.fileName}`;
    const { error: upError } = await storage().upload(snapshotPath, new Uint8Array(snap.data.bytes), {
      contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      upsert: true,
    });
    if (upError) snapshotPath = null;
  }
  if (!snapshotPath) {
    await db.from("library_requests").update({ status: "pending", decided_by: null, decided_at: null }).eq("id", id);
    return { data: null, error: t("library.errors.backupFailed", { error: snap.error ?? "storage" }) };
  }

  // 2. Apply through the page's own import.
  const applied = await runInLibraryContext({ username: approver, purpose: "apply", requestId: id }, () =>
    adapter.apply(file, row.options ?? {})
  );
  if (!applied.data) {
    await finish("failed", { snapshot_path: snapshotPath, result: { error: applied.error } });
    await pruneTarget(row.target);
    return { data: { status: "failed" }, error: applied.error };
  }
  await finish("approved", { snapshot_path: snapshotPath, result: applied.data });
  await pruneTarget(row.target);
  return { data: { status: "approved" }, error: null };
}

// ── Backups ──────────────────────────────────────────────────────────────────────────────

/** What restoring an upload's backup would change, against today's data. */
export async function previewLibraryRestore(requestId: string): Promise<Result<ChangeSet>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  if (!me.isApprover) return { data: null, error: "Forbidden" };
  const source = await backupSource(requestId);
  if (!source.data) return { data: null, error: source.error };
  const res = await planFile(source.data.target, source.data.file, {}, me.username);
  return res.data ? { data: res.data.changeSet, error: null } : { data: null, error: res.error };
}

/**
 * Puts a page back to how it was just before an upload was applied, by applying that upload's
 * backup through the page's import. Recorded as its own approved "restore" request, and backed
 * up first like any other apply, so a restore can be undone too.
 */
export async function restoreLibraryBackup(requestId: string): Promise<Result<{ id: string; status: RequestStatus }>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  if (!me.isApprover) return { data: null, error: "Forbidden" };
  const t = await getT();
  const source = await backupSource(requestId);
  if (!source.data) return { data: null, error: source.error };
  const { row, target, file } = source.data;

  // The restore keeps its own copy: pruning the source upload later mustn't break it.
  const path = `uploads/${me.username}/${randomUUID()}/${row.snapshot_path!.split("/").pop()}`;
  const { error: copyError } = await storage().copy(row.snapshot_path!, path);
  if (copyError) return { data: null, error: copyError.message };

  const planned = await planFile(target, file, {}, me.username);
  if (!planned.data) return { data: null, error: planned.error };

  const { data: created, error } = await createServiceClient()
    .from("library_requests")
    .insert({
      kind: "restore",
      department: row.department,
      target,
      page_path: LIBRARY_TARGETS[target].href,
      title: t("library.restoreTitle", { file: row.file_name }),
      description: t("library.restoreDescription", { date: row.decided_at?.slice(0, 10) ?? "" }),
      file_path: path,
      file_name: path.split("/").pop()!,
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      size: file.size,
      options: planned.data.options ?? {},
      preview: planned.data.changeSet,
      restored_from: row.id,
      submitted_by: me.username,
    })
    .select("id")
    .single();
  if (error || !created) return { data: null, error: error?.message ?? t("library.errors.submitFailed") };

  const applied = await approveInternal(created.id, me.username);
  if (!applied.data) return { data: null, error: applied.error };
  return { data: { id: created.id, status: applied.data.status }, error: applied.error };
}

async function backupSource(requestId: string): Promise<Result<{ row: RequestRow; target: TargetKey; file: File }>> {
  const t = await getT();
  const row = await loadRequest(requestId);
  if (!row || !isTargetKey(row.target) || !row.snapshot_path || row.files_pruned_at) {
    return { data: null, error: t("library.errors.noBackup") };
  }
  const file = await loadFile(row.snapshot_path, row.snapshot_path.split("/").pop()!);
  if (!file) return { data: null, error: t("library.errors.fileMissing") };
  return { data: { row, target: row.target, file }, error: null };
}

/** Keeps the files of the last BACKUPS_KEPT applied uploads of a page; older ones lose theirs. */
async function pruneTarget(target: TargetKey) {
  const db = createServiceClient();
  const { data } = await db
    .from("library_requests")
    .select("id, file_path, snapshot_path")
    .eq("target", target)
    .in("status", ["approved", "failed"])
    .is("files_pruned_at", null)
    .order("decided_at", { ascending: false });
  const old = (data ?? []).slice(BACKUPS_KEPT);
  if (!old.length) return;
  const paths = old.flatMap((r) => [r.file_path as string, r.snapshot_path as string | null].filter((p): p is string => Boolean(p)));
  const { error } = await storage().remove(paths);
  if (error) {
    console.error("[library] prune failed:", error.message);
    return;
  }
  await db.from("library_requests").update({ files_pruned_at: new Date().toISOString() }).in("id", old.map((r) => r.id as string));
}

/** Denied / cancelled uploads keep their file DECLINED_FILE_DAYS, so the uploader can still look at it. */
async function pruneDeclined() {
  const db = createServiceClient();
  const cutoff = new Date(Date.now() - DECLINED_FILE_DAYS * 86_400_000).toISOString();
  const { data } = await db
    .from("library_requests")
    .select("id, file_path")
    .in("status", ["denied", "cancelled"])
    .is("files_pruned_at", null)
    .lt("decided_at", cutoff)
    .limit(100);
  if (!data?.length) return;
  const { error } = await storage().remove(data.map((r) => r.file_path as string));
  if (!error) await db.from("library_requests").update({ files_pruned_at: new Date().toISOString() }).in("id", data.map((r) => r.id as string));
}

// ── Documents ────────────────────────────────────────────────────────────────────────────

export async function removeLibraryDocument(id: string): Promise<Result<null>> {
  const me = await getMe();
  if (!me) return { data: null, error: "Unauthorized" };
  if (!me.isApprover) return { data: null, error: "Forbidden" };
  const { error } = await createServiceClient()
    .from("library_documents")
    .update({ removed_at: new Date().toISOString(), removed_by: me.username })
    .eq("id", id)
    .is("removed_at", null);
  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

// ── File links (used by the /api/library routes) ─────────────────────────────────────────

/**
 * A short-lived signed URL for a request's file or backup, or a document. Everyone signed in can
 * read the Library, so the only check is the session (done by the route).
 */
export async function signedFileUrl(
  ref: { requestId: string; which: "file" | "snapshot" } | { documentId: string },
  inline: boolean
): Promise<Result<string>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const db = createServiceClient();
  let path: string | null = null;
  let name = "download";
  if ("documentId" in ref) {
    const { data } = await db.from("library_documents").select("file_path, file_name").eq("id", ref.documentId).is("removed_at", null).maybeSingle();
    path = data?.file_path ?? null;
    name = data?.file_name ?? name;
  } else {
    const row = await loadRequest(ref.requestId);
    if (row && !row.files_pruned_at) {
      path = ref.which === "snapshot" ? row.snapshot_path : row.file_path;
      name = ref.which === "snapshot" ? (row.snapshot_path?.split("/").pop() ?? name) : row.file_name;
    }
  }
  if (!path) return { data: null, error: "Not found" };
  const { data, error } = await storage().createSignedUrl(path, SIGNED_URL_SECONDS, inline ? undefined : { download: name });
  if (error || !data) return { data: null, error: error?.message ?? "Not found" };
  return { data: data.signedUrl, error: null };
}
