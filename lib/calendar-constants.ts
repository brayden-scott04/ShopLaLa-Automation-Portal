export interface TaskColorOption {
  key: string;
  label: string;
  hex: string;
  dot: string;
  ring: string;
  chip: string;
}

/** Fixed 6-colour palette for task pins, Apple-Reminders style. */
export const TASK_COLORS: TaskColorOption[] = [
  { key: "red", label: "Red", hex: "#ef4444", dot: "bg-red-500", ring: "ring-red-500", chip: "bg-red-500/15 text-red-600 dark:text-red-400" },
  { key: "orange", label: "Orange", hex: "#f97316", dot: "bg-orange-500", ring: "ring-orange-500", chip: "bg-orange-500/15 text-orange-600 dark:text-orange-400" },
  { key: "yellow", label: "Yellow", hex: "#eab308", dot: "bg-yellow-500", ring: "ring-yellow-500", chip: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400" },
  { key: "green", label: "Green", hex: "#22c55e", dot: "bg-green-500", ring: "ring-green-500", chip: "bg-green-500/15 text-green-600 dark:text-green-400" },
  { key: "blue", label: "Blue", hex: "#3b82f6", dot: "bg-blue-500", ring: "ring-blue-500", chip: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  { key: "purple", label: "Purple", hex: "#a855f7", dot: "bg-purple-500", ring: "ring-purple-500", chip: "bg-purple-500/15 text-purple-600 dark:text-purple-400" },
  { key: "pink", label: "Pink", hex: "#ec4899", dot: "bg-pink-500", ring: "ring-pink-500", chip: "bg-pink-500/15 text-pink-600 dark:text-pink-400" },
  { key: "teal", label: "Teal", hex: "#14b8a6", dot: "bg-teal-500", ring: "ring-teal-500", chip: "bg-teal-500/15 text-teal-600 dark:text-teal-400" },
  { key: "cyan", label: "Cyan", hex: "#06b6d4", dot: "bg-cyan-500", ring: "ring-cyan-500", chip: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400" },
  { key: "indigo", label: "Indigo", hex: "#6366f1", dot: "bg-indigo-500", ring: "ring-indigo-500", chip: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
  { key: "brown", label: "Brown", hex: "#a16207", dot: "bg-amber-700", ring: "ring-amber-700", chip: "bg-amber-700/15 text-amber-800 dark:text-amber-500" },
  { key: "gray", label: "Gray", hex: "#6b7280", dot: "bg-gray-500", ring: "ring-gray-500", chip: "bg-gray-500/15 text-gray-600 dark:text-gray-400" },
];

export type TaskColorKey = (typeof TASK_COLORS)[number]["key"];
export const DEFAULT_TASK_COLOR: TaskColorKey = "blue";

export function colorFor(key: string): TaskColorOption {
  return TASK_COLORS.find((c) => c.key === key) ?? TASK_COLORS.find((c) => c.key === "purple")!;
}

export const REPEAT_FREQS = ["daily", "weekly", "monthly", "yearly"] as const;
export type RepeatFreq = (typeof REPEAT_FREQS)[number];

/**
 * Recurrence rule, anchored on a task's event date. `weekdays`: 0=Mon..6=Sun (weekly only).
 * `monthWeek` (1-4, or -1 = last) + `monthWeekday` (0=Mon..6=Sun) make a monthly rule
 * "the Nth <weekday>"; both null = same day-of-month as the anchor.
 */
export interface RepeatRule {
  freq: RepeatFreq;
  interval: number;
  weekdays: number[] | null;
  until: string | null;
  monthWeek: number | null;
  monthWeekday: number | null;
}

export const MONTH_WEEK_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "First" },
  { value: 2, label: "Second" },
  { value: 3, label: "Third" },
  { value: 4, label: "Fourth" },
  { value: -1, label: "Last" },
];

/** Edits to one occurrence of a recurring task. Null title/notes = inherit from the series. */
export interface TaskException {
  isDeleted: boolean;
  title: string | null;
  /** "" = notes cleared for this occurrence. */
  notes: string | null;
  /** When true, startTime/endTime replace the series' times (null start = all day). */
  timeOverridden: boolean;
  startTime: string | null;
  endTime: string | null;
}

export const CALENDAR_MEMBER_ROLES =["editor", "viewer"] as const;
export type CalendarMemberRole = (typeof CALENDAR_MEMBER_ROLES)[number];
export type CalendarRole = "owner" | CalendarMemberRole;

/**
 * Id of the virtual calendar that holds tasks other people shared with you one by one
 * (calendar_task_shares). It has no row in `calendars` and is always read-only.
 */
export const SHARED_CALENDAR_ID = "shared-with-me";

/**
 * Id of the built-in International Calendar (public holidays, `lib/holidays.ts`). Like Shared with
 * me it has no `calendars` row: every staff member sees it, read-only, and its events are computed.
 */
export const HOLIDAYS_CALENDAR_ID = "international-holidays";
export const HOLIDAYS_CALENDAR_NAME = "International Calendar";

/**
 * True when a task has assignees and `me` is neither one of them nor its creator — the calendar
 * shows these greyed out ("doesn't involve me") and they are **view-only**, even for calendar
 * editors, so nobody edits or deletes someone else's event by accident (`requireTaskEditAccess`
 * enforces the same rule on the server). Tasks with no assignees are for the whole calendar, so
 * they never dim and stay editable by every editor.
 */
export function isUninvolved(
  task: { assignees: string[]; createdBy?: string | null },
  me: string | null | undefined
): boolean {
  return !!me && task.assignees.length > 0 && !task.assignees.includes(me) && task.createdBy !== me;
}

/** Classes applied to a task chip/card that doesn't involve the viewer. */
export const UNINVOLVED_CLASS = "opacity-65 grayscale-[60%]";

/**
 * Calendars whose events always use one colour, matched by calendar name (case-insensitive).
 * The form locks the picker, the server overrides whatever colour is sent, and existing events
 * are shown in this colour whatever is stored.
 */
const FIXED_CALENDAR_COLORS: Record<string, TaskColorKey> = {
  leave: "yellow",
  meeting: "blue",
};

export function fixedColorForCalendar(calendarName: string | null | undefined): TaskColorKey | null {
  if (!calendarName) return null;
  return FIXED_CALENDAR_COLORS[calendarName.trim().toLowerCase()] ?? null;
}
