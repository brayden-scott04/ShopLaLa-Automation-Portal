/**
 * Shared shape for the "export, edit, import" round trip (lib/xlsx/export-marker.ts explains the
 * marker). Each page's import preview carries a SyncInfo so the shared <SyncNotice> can say
 * whether the file was a portal export and list what importing it would delete.
 *
 * A plain module (not "use server") so server actions and client components can both import it.
 */
import type { WorkBook } from "xlsx";
import { readExportMarker } from "@/lib/xlsx/export-marker";

/** Pages with an Export button, served by GET /api/exports/<kind> (lib/xlsx/exports.ts). */
export const EXPORT_KINDS = ["products", "price-list", "master-list", "sourcing", "fba-true-dims", "price-change-plans"] as const;
export type ExportKind = (typeof EXPORT_KINDS)[number];

export interface SyncDeletion {
  key: string;
  /** What to show instead of the key, e.g. a product name. */
  label?: string;
}

export interface SyncInfo {
  /** The file carries this page's export marker, so rows removed from it are deleted. */
  fromExport: boolean;
  exportedAt: string | null;
  exportedBy: string | null;
  /** Rows the import will delete. Always empty when fromExport is false. */
  deletes: SyncDeletion[];
}

export const NOT_AN_EXPORT: SyncInfo = { fromExport: false, exportedAt: null, exportedBy: null, deletes: [] };

/**
 * Works out what an import deletes: keys that were in the export, aren't in the file any more,
 * and still exist now. Without a marker nothing is deleted.
 */
export function planDeletes(
  wb: WorkBook,
  kind: string,
  fileKeys: Iterable<string>,
  existing: Map<string, string | undefined> | Set<string>
): SyncInfo {
  const marker = readExportMarker(wb, kind);
  if (!marker) return NOT_AN_EXPORT;
  const inFile = new Set(fileKeys);
  const deletes: SyncDeletion[] = [];
  for (const key of new Set(marker.keys)) {
    if (inFile.has(key) || !existing.has(key)) continue;
    const label = existing instanceof Map ? existing.get(key) : undefined;
    deletes.push(label ? { key, label } : { key });
  }
  return { fromExport: true, exportedAt: marker.exportedAt || null, exportedBy: marker.exportedBy || null, deletes };
}
