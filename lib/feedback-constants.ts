// Shared by the feedback widget, the Feedback page and lib/actions/feedback.ts. A plain module
// (not "use server"), so client components can import the constants.

/** Must match the CHECK on feedback.category in sql/feedback_migration.sql. */
export const FEEDBACK_CATEGORIES = ["general", "technical", "data_accuracy", "suggestion", "other"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export type FeedbackStatus = "open" | "resolved";
export type FeedbackEventKind = "note" | "resolved" | "reopened";

export const MAX_FEEDBACK_COMMENT = 4000;
export const MAX_FEEDBACK_NOTE = 4000;
export const MAX_FEEDBACK_PATH = 500;

export function isFeedbackCategory(value: unknown): value is FeedbackCategory {
  return typeof value === "string" && (FEEDBACK_CATEGORIES as readonly string[]).includes(value);
}

/** Pill colours per category (widget and page). */
export const CATEGORY_CLASS: Record<FeedbackCategory, string> = {
  general: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  technical: "bg-red-500/10 text-red-700 dark:text-red-300",
  data_accuracy: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  suggestion: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  other: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
};

export interface FeedbackEvent {
  id: string;
  actor: string | null;
  kind: FeedbackEventKind;
  body: string;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  username: string | null;
  pagePath: string;
  category: FeedbackCategory;
  comment: string;
  status: FeedbackStatus;
  resolvedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
  events: FeedbackEvent[];
}
