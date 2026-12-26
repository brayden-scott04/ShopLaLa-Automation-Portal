/**
 * Top-Up Validation (Market Ops → Automations & Tools). Types and labels shared by the server
 * action and the view. Kept out of the "use server" file on purpose: see CLAUDE.md, "Never export
 * a plain constant … from a "use server" file".
 */

export type CheckStatus = "pass" | "warn" | "fail" | "pending" | "na";
export type ValidationStatus = Exclude<CheckStatus, "na">;
export type CheckKey = "applied" | "amount" | "oob" | "acos" | "rules";

export const CHECK_KEYS: CheckKey[] = ["applied", "amount", "oob", "acos", "rules"];

export const CHECK_LABELS: Record<CheckKey, string> = {
  applied: "Went through",
  amount: "Amount",
  oob: "Out of budget",
  acos: "ACOS",
  rules: "Rules",
};

export const CHECK_HELP: Record<CheckKey, string> = {
  applied: "Amazon's change history shows the budget change the bot logged.",
  amount: "Amazon's before → after matches the bot's previous budget and top-up amount.",
  oob: "Amazon's history shows the campaign out of budget just before the top-up.",
  acos: "The validator's own Amazon report puts the campaign in the same ACOS band.",
  rules: "Band on and in range, grid amount, max campaign budget, manual row, no double payment.",
};

export const STATUS_LABELS: Record<CheckStatus, string> = {
  pass: "Passed",
  warn: "Warning",
  fail: "Failed",
  pending: "Pending",
  na: "Not checked",
};

export interface ValidationCheck {
  status: CheckStatus;
  detail: string;
}

export interface ValidationRow {
  id: string;
  ad_product: "sp" | "sb";
  country_code: string;
  campaign_id: string;
  campaign_name: string | null;
  acos_metric: "today" | "14d";
  band_key: string;
  slot_time: string | null;
  acos_value: number | null;
  topup_amount: number;
  previous_budget: number | null;
  new_budget: number | null;
  is_manual: boolean;
  applied_at: string;
  marketplace_date: string;
  status: ValidationStatus;
  checks: Partial<Record<CheckKey, ValidationCheck>>;
  amazon_previous: number | null;
  amazon_new: number | null;
  amazon_changed_at: string | null;
  validator_acos: number | null;
  validator_acos_at: string | null;
  attempts: number;
  validated_at: string;
}

export interface ValidationRun {
  started_at: string;
  finished_at: string;
  status: "ok" | "error";
  checked: number;
  passed: number;
  warned: number;
  failed: number;
  pending: number;
  error: string | null;
}

export interface ValidationData {
  rows: ValidationRow[];
  lastRun: ValidationRun | null;
  lastOkRun: ValidationRun | null;
  /** True when the result hit the row cap, so older rows in the range aren't shown. */
  truncated: boolean;
}
