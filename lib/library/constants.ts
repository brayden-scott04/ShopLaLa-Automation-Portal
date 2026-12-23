// Central Library (/library): shared constants and types. Plain module (not "use server"), so
// client components and server actions can both import it. See CLAUDE.md → "Central Library".
import type { ChangeSet } from "@/lib/library/changeset";
import type { TargetKey } from "@/lib/library/targets";

export const LIBRARY_DEPARTMENTS = ["marketOps", "supplyChain", "visual"] as const;
export type LibraryDepartment = (typeof LIBRARY_DEPARTMENTS)[number];

/** Team-name prefix that puts someone in each department ("Market Ops EU" → Market Ops). */
const TEAM_PREFIX: Record<LibraryDepartment, string> = {
  marketOps: "market ops",
  supplyChain: "supply chain",
  visual: "visual",
};

/** Sidebar pin colour of each department (app/globals.css). */
export const DEPARTMENT_COLOR_VAR: Record<LibraryDepartment, string> = {
  marketOps: "--nav-market-ops",
  supplyChain: "--nav-supply-chain",
  visual: "--nav-visual",
};

export function isLibraryDepartment(value: unknown): value is LibraryDepartment {
  return typeof value === "string" && (LIBRARY_DEPARTMENTS as readonly string[]).includes(value);
}

/**
 * The departments a set of team names puts someone in: a team counts when its name is the
 * department's name or starts with it followed by a space ("Market Ops EU"), case-insensitive.
 */
export function departmentsForTeams(teamNames: Iterable<string>): LibraryDepartment[] {
  const names = [...teamNames].map((n) => n.trim().toLowerCase().replace(/\s+/g, " "));
  return LIBRARY_DEPARTMENTS.filter((d) => {
    const prefix = TEAM_PREFIX[d];
    return names.some((n) => n === prefix || n.startsWith(`${prefix} `));
  });
}

export type RequestKind = "data" | "document" | "restore";
export type RequestStatus = "pending" | "applying" | "approved" | "denied" | "cancelled" | "failed";

/** Data files go through the page parsers, which cap at 5 MB. */
export const DATA_MAX_BYTES = 5 * 1024 * 1024;
/** Documents go straight to storage, so they can be much larger than Vercel's body limit. */
export const DOCUMENT_MAX_BYTES = 50 * 1024 * 1024;
export const DATA_EXTENSIONS = ["xlsx", "xls", "csv"] as const;
export const DOCUMENT_EXTENSIONS = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "csv"] as const;

/** Approved uploads (each with its pre-apply backup) kept per data page. */
export const BACKUPS_KEPT = 3;
/** Files of denied / cancelled requests are deleted this long after the decision. */
export const DECLINED_FILE_DAYS = 30;
export const MAX_DESCRIPTION = 4000;
export const MAX_TITLE = 200;
export const MAX_DENY_REASON = 1000;
/** How many requests the Recent activity panel lists. */
export const RECENT_LIMIT = 50;

export function fileExtension(name: string): string {
  const i = name.lastIndexOf(".");
  return i < 0 ? "" : name.slice(i + 1).toLowerCase();
}

export function isAllowedFile(kind: "data" | "document", name: string): boolean {
  const ext = fileExtension(name);
  const list: readonly string[] = kind === "data" ? DATA_EXTENSIONS : DOCUMENT_EXTENSIONS;
  return list.includes(ext);
}

export function maxBytes(kind: "data" | "document"): number {
  return kind === "data" ? DATA_MAX_BYTES : DOCUMENT_MAX_BYTES;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Request link used by notifications and deep links. */
export function libraryRequestLink(id: string): string {
  return `/library?request=${id}`;
}

export interface LibraryRequest {
  id: string;
  kind: RequestKind;
  department: LibraryDepartment;
  target: TargetKey | null;
  pagePath: string | null;
  title: string;
  description: string;
  fileName: string;
  mime: string | null;
  size: number;
  status: RequestStatus;
  preview: ChangeSet | null;
  result: Record<string, unknown> | null;
  hasFile: boolean;
  hasSnapshot: boolean;
  restoredFrom: string | null;
  submittedBy: string | null;
  submittedAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  denyReason: string | null;
}

export interface LibraryDocument {
  id: string;
  department: LibraryDepartment;
  pagePath: string | null;
  title: string;
  description: string;
  fileName: string;
  mime: string | null;
  size: number;
  publishedBy: string | null;
  publishedAt: string;
}

/** One data page card in the Library. */
export interface LibraryTargetStatus {
  key: TargetKey;
  /** The viewer's access to the page itself: drives the template / export / page links. */
  access: "none" | "view" | "edit";
  lastUpdatedAt: string | null;
  lastUpdatedBy: string | null;
  pending: number;
  /** The last BACKUPS_KEPT applied uploads, newest first. */
  backups: LibraryRequest[];
}

export interface LibraryOverview {
  me: string;
  myDepartments: LibraryDepartment[];
  isApprover: boolean;
  targets: LibraryTargetStatus[];
  documents: LibraryDocument[];
  recent: LibraryRequest[];
  pendingCount: number;
}

/** What the reviewer sees: the stored request plus a re-plan against today's data. */
export interface LibraryRequestDetail {
  request: LibraryRequest;
  live: ChangeSet | null;
  liveError: string | null;
  /** The live plan differs from the one stored at submit time. */
  changedSinceSubmit: boolean;
  canDecide: boolean;
  canCancel: boolean;
}
