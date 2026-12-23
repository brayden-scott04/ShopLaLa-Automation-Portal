import "server-only";
import * as XLSX from "xlsx";
import { analyzeScheduleImport } from "@/lib/actions/ppc-ai-import";
import { updateScheduleSlots } from "@/lib/actions/ppc-daily-cap";
import { ChangeSetBuilder, field } from "@/lib/library/changeset";
import { createServiceClient } from "@/lib/supabase/service";
import { formDataFor, num, type AdapterOptions, type LibraryAdapter } from "./shared";

// Market Ops → PPC Top Up → daily budget cap schedule (ppc_topup_schedule). The page's
// analyzeScheduleImport reads the file (with AI when the columns aren't obvious), so the slot
// changes it found are stored in options.countries at submit and the approval applies exactly
// those through updateScheduleSlots. This data controls live ad spend.

type CountryChanges = { countryCode: string; changes: { slotTime: string; amount: number }[] };

function countriesOf(options: AdapterOptions): CountryChanges[] | null {
  if (!Array.isArray(options.countries)) return null;
  const out: CountryChanges[] = [];
  for (const c of options.countries as unknown[]) {
    if (!c || typeof c !== "object") return null;
    const { countryCode, changes } = c as Record<string, unknown>;
    if (typeof countryCode !== "string" || !Array.isArray(changes)) return null;
    out.push({
      countryCode,
      changes: changes.flatMap((ch) => {
        const { slotTime, amount } = (ch ?? {}) as Record<string, unknown>;
        return typeof slotTime === "string" && typeof amount === "number" ? [{ slotTime, amount }] : [];
      }),
    });
  }
  return out;
}

async function currentSchedule(): Promise<Map<string, number | null> | string> {
  const db = createServiceClient();
  const out = new Map<string, number | null>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("ppc_topup_schedule")
      .select("country_code, slot_time, amount")
      .order("country_code")
      .order("slot_time")
      .range(from, from + 999);
    if (error) return error.message;
    for (const r of data ?? []) out.set(`${r.country_code}|${r.slot_time}`, num(r.amount));
    if (!data || data.length < 1000) return out;
  }
}

export const ppcDailyCapAdapter: LibraryAdapter = {
  async plan(file, options) {
    let countries = countriesOf(options);
    const b = new ChangeSetBuilder();
    if (!countries) {
      const { data, error } = await analyzeScheduleImport(formDataFor(file));
      if (!data) return { data: null, error };
      countries = data.countries;
      for (const w of data.warnings) b.warn(w);
    }
    const current = await currentSchedule();
    if (typeof current === "string") return { data: null, error: current };

    for (const c of countries) {
      for (const ch of [...c.changes].sort((x, y) => x.slotTime.localeCompare(y.slotTime))) {
        const before = current.get(`${c.countryCode}|${ch.slotTime}`);
        if (before === undefined) {
          b.skip({ key: `${c.countryCode} ${ch.slotTime}`, message: "Not a slot in this marketplace's schedule" });
          continue;
        }
        b.update(`${c.countryCode} ${ch.slotTime}`, [field("Daily budget cap ($)", before, ch.amount)]);
      }
    }
    if (countries.every((c) => c.changes.length === 0)) b.block("No budget amounts were found in this file.");
    b.note("liveSpend");
    return { data: { changeSet: b.build(), options: { countries } }, error: null };
  },

  async apply(file, options) {
    const countries = countriesOf(options);
    if (!countries) return { data: null, error: "The previewed slot changes are missing from this request" };
    const updated: Record<string, number> = {};
    for (const c of countries) {
      const { data, error } = await updateScheduleSlots(c.countryCode, c.changes);
      if (error) return { data: null, error: `${c.countryCode}: ${error}` };
      updated[c.countryCode] = data?.updated ?? 0;
    }
    return { data: { updated }, error: null };
  },

  /** Every marketplace's full 144-slot grid, in the template's columns. */
  async snapshot() {
    const current = await currentSchedule();
    if (typeof current === "string") return { data: null, error: current };
    const rows = [...current.entries()].map(([key, amount]) => {
      const [country, slot] = key.split("|");
      return [country, slot, amount ?? 0];
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Marketplace", "Time Slot", "Daily Budget Cap ($)"], ...rows]), "Daily Budget Cap");
    const bytes = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
    return { data: { bytes, fileName: `ppc-daily-cap-backup-${new Date().toISOString().slice(0, 10)}.xlsx` }, error: null };
  },
};
