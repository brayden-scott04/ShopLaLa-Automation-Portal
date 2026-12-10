// Supply Chain → Launch Checklist. Plain module (not "use server"): the step list, types and the
// date/progress maths shared by lib/actions/launch-checklist.ts and the page's client components.
//
// Source: the "Dobie Full version" tab of "New Launch Checklist by Dobie 20261208.xlsx",
// Supply Chain columns L–AK. Step titles and hints are translated under `launchChecklist.steps.*`.

export const LAUNCH_PHASES = ["setup", "innerBox", "sample", "preDelivery", "delivery"] as const;
export type LaunchPhase = (typeof LAUNCH_PHASES)[number];

export const LAUNCH_STEP_KEYS = [
  "supplierBriefing",
  "packagingDetails",
  "newSkuForm",
  "priceList",
  "packingList",
  "masterList",
  "dieCut",
  "boxDesign",
  "boxDobieCheck",
  "finalSample",
  "sgSample",
  "reconfirmDelivery",
  "productionPhotos",
  "packagingPhotos",
  "finalPackingList",
  "confirmDeliveryDate",
  "arrangeDelivery",
  "firstDelivery",
  "sendToWarehouse",
  "informWarehouse",
  "inspection",
  "photos",
  "etd",
  "eta",
] as const;
export type LaunchStepKey = (typeof LAUNCH_STEP_KEYS)[number];

export interface LaunchStepDef {
  key: LaunchStepKey;
  phase: LaunchPhase;
  /** Can be marked N/A ("Inner box (if any)", "brand-new product only"). */
  optional?: boolean;
  /** Where its duration is measured from (sheet row 14): the first entry, or another step's date. */
  from: "start" | LaunchStepKey;
}

export const LAUNCH_STEPS: LaunchStepDef[] = [
  { key: "supplierBriefing", phase: "setup", from: "start" },
  { key: "packagingDetails", phase: "setup", from: "start" },
  { key: "newSkuForm", phase: "setup", from: "start" },
  { key: "priceList", phase: "setup", from: "start" },
  // "From SKU created" in the sheet = the New SKU Form step.
  { key: "packingList", phase: "setup", from: "newSkuForm" },
  { key: "masterList", phase: "setup", from: "newSkuForm" },
  { key: "dieCut", phase: "innerBox", optional: true, from: "start" },
  { key: "boxDesign", phase: "innerBox", optional: true, from: "dieCut" },
  { key: "boxDobieCheck", phase: "innerBox", optional: true, from: "boxDesign" },
  { key: "finalSample", phase: "sample", from: "start" },
  { key: "sgSample", phase: "sample", optional: true, from: "start" },
  { key: "reconfirmDelivery", phase: "preDelivery", from: "finalSample" },
  { key: "productionPhotos", phase: "preDelivery", from: "finalSample" },
  { key: "packagingPhotos", phase: "preDelivery", from: "finalSample" },
  { key: "finalPackingList", phase: "preDelivery", from: "finalSample" },
  { key: "confirmDeliveryDate", phase: "preDelivery", from: "finalSample" },
  { key: "arrangeDelivery", phase: "preDelivery", from: "finalSample" },
  { key: "firstDelivery", phase: "delivery", from: "start" },
  { key: "sendToWarehouse", phase: "delivery", from: "firstDelivery" },
  { key: "informWarehouse", phase: "delivery", from: "firstDelivery" },
  { key: "inspection", phase: "delivery", from: "firstDelivery" },
  { key: "photos", phase: "delivery", from: "firstDelivery" },
  { key: "etd", phase: "delivery", from: "firstDelivery" },
  { key: "eta", phase: "delivery", from: "firstDelivery" },
];

export const STEP_BY_KEY = new Map(LAUNCH_STEPS.map((s) => [s.key, s]));

export function isLaunchStepKey(v: unknown): v is LaunchStepKey {
  return typeof v === "string" && STEP_BY_KEY.has(v as LaunchStepKey);
}

/** Days after ETD that the expected arrival (ETA) is filled in with. */
export const ETA_DAYS_AFTER_ETD = 30;

/** When Create box design is ticked, a Task is created for this person to do the final check. */
export const BOX_CHECK_USERNAME = "dobie";

export const SKU_MAX = 80;
export const FACTORY_MAX = 80;
export const PIC_MAX = 60;
export const NOTE_MAX = 1000;

export interface LaunchStepState {
  doneOn: string | null;
  note: string;
  na: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface LaunchProduct {
  id: string;
  sku: string;
  factory: string;
  /** The "first entry" (YYYY-MM-DD). */
  startedOn: string;
  newSupplier: boolean;
  /** Typed overrides; null = use the factory's Partners value. */
  picScOverride: string | null;
  picMoOverride: string | null;
  /** What to show: the override, else the factory's Partners value, else "". */
  picSc: string;
  picMo: string;
  picVisual: string;
  /** Latest US ASIN for the SKU from the FBA fee snapshots, once Amazon has one. */
  asin: string | null;
  completedAt: string | null;
  createdBy: string | null;
  steps: Partial<Record<LaunchStepKey, LaunchStepState>>;
}

// ── Dates ────────────────────────────────────────────────────────────────────

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(v: unknown): v is string {
  if (typeof v !== "string" || !ISO_DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** Today's calendar date in Singapore, YYYY-MM-DD. */
export function todaySgt(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore" }).format(new Date());
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

// ── Step status ──────────────────────────────────────────────────────────────

export type StepStatus =
  | { kind: "na"; note: string }
  /** `auto` = not entered by hand: Supplier briefing copying Packaging details for an existing supplier. */
  | { kind: "done"; date: string; auto: boolean; note: string }
  /** `expected` = ETA's ETD + 30 days, shown until someone enters the real arrival date. */
  | { kind: "open"; note: string; expected: string | null };

export function stepStatus(p: LaunchProduct, key: LaunchStepKey): StepStatus {
  const s = p.steps[key];
  const note = s?.note ?? "";
  if (s?.na) return { kind: "na", note };
  if (s?.doneOn) return { kind: "done", date: s.doneOn, auto: false, note };
  if (key === "supplierBriefing" && !p.newSupplier) {
    const pack = p.steps.packagingDetails;
    if (pack?.doneOn && !pack.na) return { kind: "done", date: pack.doneOn, auto: true, note };
  }
  if (key === "eta") {
    const etd = stepStatus(p, "etd");
    return { kind: "open", note, expected: etd.kind === "done" ? addDays(etd.date, ETA_DAYS_AFTER_ETD) : null };
  }
  return { kind: "open", note, expected: null };
}

export function stepDate(p: LaunchProduct, key: LaunchStepKey): string | null {
  const s = stepStatus(p, key);
  return s.kind === "done" ? s.date : null;
}

export interface LaunchProgress {
  /** Done + N/A. */
  finished: number;
  total: number;
  /** First step in order that is neither done nor N/A; null when everything is. */
  current: LaunchStepKey | null;
  /** Open steps that carry a note, i.e. someone is waiting on something. */
  waiting: { key: LaunchStepKey; note: string }[];
}

export function launchProgress(p: LaunchProduct): LaunchProgress {
  let finished = 0;
  let current: LaunchStepKey | null = null;
  const waiting: LaunchProgress["waiting"] = [];
  for (const step of LAUNCH_STEPS) {
    const s = stepStatus(p, step.key);
    if (s.kind === "open") {
      current ??= step.key;
      if (s.note.trim()) waiting.push({ key: step.key, note: s.note });
    } else finished++;
  }
  return { finished, total: LAUNCH_STEPS.length, current, waiting };
}

/** Days from a step's starting point (sheet row 14) to its completion; null if either is missing. */
export function stepDuration(p: LaunchProduct, key: LaunchStepKey): number | null {
  const end = stepDate(p, key);
  if (!end) return null;
  const from = STEP_BY_KEY.get(key)!.from;
  const start = from === "start" ? p.startedOn : stepDate(p, from);
  return start ? daysBetween(start, end) : null;
}

/** "Total Supply Chain Cycle": first entry → ETD. */
export function supplyChainCycle(p: LaunchProduct): number | null {
  const etd = stepDate(p, "etd");
  return etd ? daysBetween(p.startedOn, etd) : null;
}

/** First entry → arrival at Amazon (ETA once entered by hand). */
export function timeToAmazon(p: LaunchProduct): number | null {
  const eta = stepDate(p, "eta");
  return eta ? daysBetween(p.startedOn, eta) : null;
}
