"use server";

import { getSession } from "@/lib/session";
import { getItemAccess } from "@/lib/permissions";
import { createServiceClient } from "@/lib/supabase/service";
import type { ValidationData, ValidationRow, ValidationRun } from "@/lib/topup-validation-constants";

/**
 * Top-Up Validation (Market Ops → Automations & Tools → Top-Up Validation). Everything is written
 * by the LaLaGreen-Validation-Bot repo; this page only reads. Both tables have RLS on with no
 * policies, so reads use the service client after the page-access check.
 */

const MAX_ROWS = 5000;
const PAGE = 1000;
const MAX_RANGE_DAYS = 62;

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

const RUN_COLUMNS = "started_at,finished_at,status,checked,passed,warned,failed,pending,error";

/** Validations for top-ups applied between `from` and `to` (SGT calendar dates, inclusive). */
export async function getTopupValidations(
  from: string,
  to: string
): Promise<{ data: ValidationData | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if ((await getItemAccess("marketOps", "top-up-validation")) === "none") return { data: null, error: "Forbidden" };
  if (!isDate(from) || !isDate(to) || from > to) return { data: null, error: "Invalid date range" };
  if ((Date.parse(to) - Date.parse(from)) / 86_400_000 > MAX_RANGE_DAYS) {
    return { data: null, error: `Pick at most ${MAX_RANGE_DAYS} days` };
  }

  const supabase = createServiceClient();
  const rows: ValidationRow[] = [];
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE) {
    const { data, error } = await supabase
      .from("ppc_topup_validation")
      .select(
        "id,ad_product,country_code,campaign_id,campaign_name,acos_metric,band_key,slot_time,acos_value," +
          "topup_amount,previous_budget,new_budget,is_manual,applied_at,marketplace_date,status,checks," +
          "amazon_previous,amazon_new,amazon_changed_at,validator_acos,validator_acos_at,attempts,validated_at"
      )
      .gte("applied_at", `${from}T00:00:00+08:00`)
      .lte("applied_at", `${to}T23:59:59.999+08:00`)
      .order("applied_at", { ascending: false })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE - 1);
    if (error) {
      // 42P01 = the table doesn't exist yet: the migration hasn't been run.
      if (error.code === "42P01" || /does not exist|schema cache/i.test(error.message)) {
        return { data: null, error: "Not set up yet: run sql/topup_validation_migration.sql (Validation Bot repo)." };
      }
      return { data: null, error: error.message };
    }
    const page = (data ?? []) as unknown as ValidationRow[];
    rows.push(...page.map(numeric));
    if (page.length < PAGE) break;
  }

  const [{ data: last }, { data: lastOk }] = await Promise.all([
    supabase.from("ppc_topup_validation_runs").select(RUN_COLUMNS).order("started_at", { ascending: false }).limit(1),
    supabase
      .from("ppc_topup_validation_runs")
      .select(RUN_COLUMNS)
      .eq("status", "ok")
      .order("started_at", { ascending: false })
      .limit(1),
  ]);

  return {
    data: {
      rows,
      lastRun: ((last ?? [])[0] as ValidationRun | undefined) ?? null,
      lastOkRun: ((lastOk ?? [])[0] as ValidationRun | undefined) ?? null,
      truncated: rows.length >= MAX_ROWS,
    },
    error: null,
  };
}

/** PostgREST returns numeric columns as strings; the view does arithmetic on them. */
function numeric(r: ValidationRow): ValidationRow {
  const n = (v: unknown) => (v == null ? null : Number(v));
  return {
    ...r,
    acos_value: n(r.acos_value),
    topup_amount: Number(r.topup_amount),
    previous_budget: n(r.previous_budget),
    new_budget: n(r.new_budget),
    amazon_previous: n(r.amazon_previous),
    amazon_new: n(r.amazon_new),
    validator_acos: n(r.validator_acos),
  };
}
