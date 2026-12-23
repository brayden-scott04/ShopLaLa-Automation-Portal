import "server-only";
import type { ChangeSet } from "@/lib/library/changeset";
import type { ExportKind } from "@/lib/import-sync";
import { exportEntry } from "@/lib/xlsx/exports";
import { createServiceClient } from "@/lib/supabase/service";

export type Result<T> = { data: T | null; error: string | null };
export type AdapterOptions = Record<string, unknown>;

export interface AdapterPlan {
  changeSet: ChangeSet;
  /**
   * Options to store on the request so the apply does exactly what was previewed (e.g. the SKUs
   * an AI column detection found, which could come out differently on a second run).
   */
  options?: AdapterOptions;
}

export interface Snapshot {
  bytes: ArrayBuffer;
  fileName: string;
}

/**
 * One data page the Library can update. Every method is called by lib/actions/library.ts inside
 * runInLibraryContext (lib/library/context.ts), so it can call the page's own server actions.
 */
export interface LibraryAdapter {
  /** What uploading this file would change. Writes nothing. */
  plan(file: File, options: AdapterOptions): Promise<Result<AdapterPlan>>;
  /** Applies the file through the page's own import. */
  apply(file: File, options: AdapterOptions): Promise<Result<Record<string, unknown>>>;
  /** The page's current data as a re-importable file (the pre-apply backup). */
  snapshot(actor: string): Promise<Result<Snapshot>>;
}

/** The FormData a page's import action expects. */
export function formDataFor(file: File, extra: Record<string, string> = {}): FormData {
  const fd = new FormData();
  fd.set("file", file);
  for (const [k, v] of Object.entries(extra)) fd.set(k, v);
  return fd;
}

/** A page's Export (lib/xlsx/exports.ts) as the backup: it carries the export marker, so a restore deletes rows added since. */
export async function exportSnapshot(kind: ExportKind, actor: string): Promise<Result<Snapshot>> {
  const entry = exportEntry(kind);
  const { data, error } = await entry.build(`${actor} (Central Library backup)`);
  if (!data) return { data: null, error: error ?? "Couldn't build the backup" };
  return { data: { bytes: data, fileName: entry.filename.replace("-export-", "-backup-") }, error: null };
}

/** Every row of a table (service client), paged past PostgREST's 1000-row cap. */
export async function selectAll<T>(table: string, columns: string, orderBy: string): Promise<Result<T[]>> {
  const db = createServiceClient();
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(table).select(columns).order(orderBy).range(from, from + 999);
    if (error) return { data: null, error: error.message };
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < 1000) return { data: out, error: null };
  }
}

export function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
