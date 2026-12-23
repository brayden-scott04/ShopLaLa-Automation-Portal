import "server-only";
import * as XLSX from "xlsx";
import { bulkImportListingNotes } from "@/lib/actions/listing-score";
import { ChangeSetBuilder, field } from "@/lib/library/changeset";
import { createServiceClient } from "@/lib/supabase/service";
import { formDataFor, type LibraryAdapter } from "./shared";

// Visual → Listing Score notes (Videos / Related videos / Expected images), through the page's
// own bulkImportListingNotes (dryRun = the preview). Only the columns in the file are written.

const PAGE = 1000;

export const listingNotesAdapter: LibraryAdapter = {
  async plan(file) {
    const { data: p, error } = await bulkImportListingNotes(formDataFor(file, { dryRun: "1" }));
    if (!p) return { data: null, error };
    const b = new ChangeSetBuilder();
    for (const c of p.changes ?? []) b.update(c.sku, c.fields.map((f) => field(f.field, f.before, f.after)));
    b.unchanged(p.unchanged);
    for (const s of p.unknownSkus) b.skip({ key: s, message: "Not tracked by Listing Score (not an NA Master List SKU, or not synced yet)" });
    for (const s of p.invalid) b.skip({ message: s });
    b.note("notesColumns");
    if (p.columns.length) b.warn(`Columns in this file: ${p.columns.join(", ")}. Other notes are left alone.`);
    return { data: { changeSet: b.build() }, error: null };
  },

  async apply(file) {
    const { data, error } = await bulkImportListingNotes(formDataFor(file));
    return data ? { data: { updated: data.updated, unchanged: data.unchanged }, error: null } : { data: null, error };
  },

  /** Every tracked SKU with its three notes; blank = none, so a restore clears notes set since. */
  async snapshot() {
    const db = createServiceClient();
    const skus: string[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db.from("listing_score_listings").select("sku").eq("country_code", "US").order("sku").range(from, from + PAGE - 1);
      if (error) return { data: null, error: error.message };
      skus.push(...(data ?? []).map((r) => r.sku as string));
      if (!data || data.length < PAGE) break;
    }
    const notes = new Map<string, { videos: number | null; related_videos: number | null; expected_images: number | null }>();
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db
        .from("listing_score_notes")
        .select("sku, videos, related_videos, expected_images")
        .eq("country_code", "US")
        .order("sku")
        .range(from, from + PAGE - 1);
      if (error) return { data: null, error: error.message };
      for (const n of data ?? []) notes.set(n.sku as string, n);
      if (!data || data.length < PAGE) break;
    }
    const rows = skus.map((sku) => {
      const n = notes.get(sku);
      return [sku, n?.videos ?? null, n?.related_videos ?? null, n?.expected_images ?? null];
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["SKU", "Videos", "Related videos", "Expected images"], ...rows]), "Listing notes");
    const bytes = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
    return { data: { bytes, fileName: `listing-notes-backup-${new Date().toISOString().slice(0, 10)}.xlsx` }, error: null };
  },
};
