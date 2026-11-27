"use client";

import { use, useEffect, useRef, useState, useTransition, useCallback } from "react";
import { CalendarDays, Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { calendar as calendarItem } from "@/lib/nav";
import {
  getMyCalendars,
  createCalendar,
  renameCalendar,
  deleteCalendar,
  getTasksForRange,
  getUpcomingTasks,
  searchCalendarTasks,
  type CalendarSummary,
  type CalendarTask,
} from "@/lib/actions/calendar";
import {
  addDays,
  addMonths,
  buildMonthView,
  buildWeek,
  compareByTime,
  eachDateKey,
  formatDayLabel,
  isSpanningTask,
  monthLabel,
  rangeLabel,
  todayKey,
  weekLabel,
} from "@/lib/calendar-date-utils";
import { expandTask } from "@/lib/calendar-recurrence";
import { isUninvolved } from "@/lib/calendar-constants";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UpcomingPanel } from "./_components/upcoming-panel";
import { useCanEdit } from "@/components/item-access";
import { CalendarSidebar } from "./_components/calendar-sidebar";
import { MonthGrid } from "./_components/month-grid";
import { WeekView } from "./_components/week-view";
import { DayView } from "./_components/day-view";
import { YearView } from "./_components/year-view";
import { DayTasksDialog } from "./_components/day-tasks-dialog";
import { TaskFormDialog } from "./_components/task-form-dialog";
import { DeleteScopeDialog } from "./_components/delete-scope-dialog";
import { ManageAccessDialog } from "./_components/manage-access-dialog";
import { NameCalendarDialog } from "./_components/name-calendar-dialog";
import { SearchResults } from "./_components/search-results";
import { usePersistedState } from "@/lib/use-persisted-state";
import { getCurrentUser } from "@/lib/actions/staff";

type ViewMode = "month" | "week" | "day" | "year";
const isViewMode = (v: unknown): v is ViewMode => v === "month" || v === "week" || v === "day" || v === "year";
const VIEW_OPTIONS: { key: ViewMode; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
];

/** The inclusive date range a view needs tasks for. */
function rangeFor(view: ViewMode, anchor: string): [string, string] {
  const d = new Date(Number(anchor.slice(0, 4)), Number(anchor.slice(5, 7)) - 1, 1);
  if (view === "month") {
    const { days } = buildMonthView(anchor);
    return [days[0], days[days.length - 1]];
  }
  if (view === "week") {
    const week = buildWeek(anchor);
    return [week[0], week[6]];
  }
  if (view === "day") return [anchor, anchor];
  return [`${d.getFullYear()}-01-01`, `${d.getFullYear()}-12-31`];
}

/**
 * Month view's anchor when jumping to a month (`firstOfMonth` = its 1st): the 1st shows that month's
 * plain grid, except the current month, which uses today so it opens on this week onwards.
 */
function monthAnchor(firstOfMonth: string): string {
  const today = todayKey();
  return firstOfMonth.slice(0, 7) === today.slice(0, 7) ? today : firstOfMonth;
}

export default function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Deep link from a Dashboard notification / upcoming item: ?date=YYYY-MM-DD opens on that day
  // with its event list showing.
  const dateParam = use(searchParams).date;
  const linkedDate = typeof dateParam === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : null;

  // Month is the default; after that the page reopens in whichever view the person last picked.
  const [view, setView] = usePersistedState<ViewMode>("calendar.view", "month", isViewMode);
  const [anchor, setAnchor] = useState(() => linkedDate ?? todayKey());
  const year = Number(anchor.slice(0, 4));
  const month = Number(anchor.slice(5, 7)) - 1;

  function changeView(next: ViewMode) {
    setView(next);
  }

  const canEditPage = useCanEdit();
  const [calendars, setCalendars] = useState<CalendarSummary[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionReady, setSelectionReady] = useState(false);

  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [upcoming, setUpcoming] = useState<CalendarTask[]>([]);
  const [, startTransition] = useTransition();
  // Who's viewing: tasks assigned only to other people are greyed out for them.
  const [me, setMe] = useState<string | null>(null);
  useEffect(() => {
    getCurrentUser().then((user) => setMe(user?.username ?? null));
  }, []);

  const [dayDialogDate, setDayDialogDate] = useState<string | null>(linkedDate);
  const [taskForm, setTaskForm] = useState<{ open: boolean; task: CalendarTask | null; date: string; calendarId?: string }>({
    open: false,
    task: null,
    date: "",
  });
  // Drop ?date= once used, so a refresh doesn't reopen the day list.
  useEffect(() => {
    if (linkedDate) window.history.replaceState(null, "", window.location.pathname);
  }, [linkedDate]);
  const [deleteTarget, setDeleteTarget] = useState<CalendarTask | null>(null);
  const [newCalendarOpen, setNewCalendarOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<CalendarSummary | null>(null);
  const [manageAccessTarget, setManageAccessTarget] = useState<CalendarSummary | null>(null);

  // Search across all dates in the ticked calendars (title, notes, assignee), like the Tasks page search.
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<CalendarTask[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRequest = useRef(0);
  const searchQuery = search.trim();

  const loadCalendars = useCallback(() => {
    startTransition(async () => {
      const { data } = await getMyCalendars();
      const list = data ?? [];
      setCalendars(list);
      setSelectedIds((prev) => {
        if (selectionReady) {
          // Keep prior selection, but drop calendars that no longer exist and
          // include newly-created ones (they should show up immediately).
          const known = new Set(list.map((c) => c.id));
          const next = new Set(Array.from(prev).filter((id) => known.has(id)));
          list.forEach((c) => {
            if (!prev.has(c.id) && !next.has(c.id)) next.add(c.id);
          });
          return next;
        }
        return new Set(list.map((c) => c.id));
      });
      setSelectionReady(true);
    });
  }, [selectionReady]);

  const loadUpcoming = useCallback(() => {
    startTransition(async () => {
      const { data } = await getUpcomingTasks();
      setUpcoming(data ?? []);
    });
  }, []);

  const loadTasks = useCallback(() => {
    startTransition(async () => {
      if (selectedIds.size === 0) {
        setTasks([]);
        return;
      }
      const [start, end] = rangeFor(view, anchor);
      const { data } = await getTasksForRange(Array.from(selectedIds), start, end);
      setTasks(data ?? []);
    });
  }, [view, anchor, selectedIds]);

  useEffect(() => {
    loadCalendars();
    loadUpcoming();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runSearch = useCallback(() => {
    const request = ++searchRequest.current;
    if (!searchQuery || selectedIds.size === 0) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    void searchCalendarTasks(Array.from(selectedIds), searchQuery).then(({ data }) => {
      // Ignore answers to an older query that arrive after a newer one.
      if (request !== searchRequest.current) return;
      setSearchResults(data ?? []);
      setSearching(false);
    });
  }, [searchQuery, selectedIds]);

  // Debounced so typing doesn't fire a request per keystroke.
  useEffect(() => {
    if (!selectionReady) return;
    const timer = setTimeout(runSearch, 250);
    return () => clearTimeout(timer);
  }, [runSearch, selectionReady]);

  useEffect(() => {
    if (selectionReady) loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, anchor, selectedIds, selectionReady]);

  function refreshAfterMutation() {
    loadTasks();
    loadUpcoming();
    if (searchQuery) runSearch();
  }

  function toggleCalendar(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function setAllCalendars(selected: boolean) {
    setSelectedIds(selected ? new Set(calendars.map((c) => c.id)) : new Set());
  }

  function step(delta: number) {
    setAnchor((a) => {
      if (view === "month") return monthAnchor(addMonths(`${a.slice(0, 7)}-01`, delta));
      if (view === "week") return addDays(a, 7 * delta);
      if (view === "day") return addDays(a, delta);
      return addMonths(a, 12 * delta);
    });
  }

  const monthView = buildMonthView(anchor);
  const periodLabel =
    view === "month"
      ? monthView.focusMonth === null
        ? rangeLabel(monthView.days[0], monthView.days[41])
        : monthLabel(year, month)
      : view === "week"
        ? weekLabel(anchor)
        : view === "day"
          ? formatDayLabel(anchor)
          : String(year);

  // View-only access to the Calendar page makes every calendar read-only, whatever its own roles say.
  const editableCalendarIds = new Set(
    canEditPage
      ? calendars.filter((c) => c.myRole === "owner" || c.myRole === "editor").map((c) => c.id)
      : []
  );
  const editableCalendars = calendars.filter((c) => editableCalendarIds.has(c.id));

  const [rangeStart, rangeEnd] = rangeFor(view, anchor);
  const selectedTasks = tasks
    .filter((t) => selectedIds.has(t.calendarId))
    .flatMap((t) => expandTask(t, rangeStart, rangeEnd))
    .sort(compareByTime);
  const spanningTasks = selectedTasks.filter(isSpanningTask);
  const singleDayTasks = selectedTasks.filter((t) => !isSpanningTask(t));

  const eventsByDate = new Map<string, CalendarTask[]>();
  const dueByDate = new Map<string, CalendarTask[]>();
  singleDayTasks.forEach((t) => {
    const eventList = eventsByDate.get(t.eventDate) ?? [];
    eventList.push(t);
    eventsByDate.set(t.eventDate, eventList);
    if (t.dueDate) {
      const dueList = dueByDate.get(t.dueDate) ?? [];
      dueList.push(t);
      dueByDate.set(t.dueDate, dueList);
    }
  });

  // Every date a task is "active" on — spanning tasks appear on every day
  // between eventDate and dueDate, not just the two endpoints.
  const activeByDate = new Map<string, CalendarTask[]>();
  selectedTasks.forEach((t) => {
    const keys = t.dueDate ? eachDateKey(t.eventDate, t.dueDate) : [t.eventDate];
    keys.forEach((key) => {
      const list = activeByDate.get(key) ?? [];
      list.push(t);
      activeByDate.set(key, list);
    });
  });

  // Upcoming follows the My Calendars ticks too (everything shows until the selection has loaded).
  const visibleUpcoming = selectionReady ? upcoming.filter((t) => selectedIds.has(t.calendarId)) : upcoming;

  const dayActiveTasks = dayDialogDate ? activeByDate.get(dayDialogDate) ?? [] : [];

  // Tasks you can't edit (view-only calendars, Shared with me, greyed-out events assigned only to
  // other people) open the read-only day list instead.
  function openTask(task: CalendarTask) {
    if (editableCalendarIds.has(task.calendarId) && !isUninvolved(task, me))
      setTaskForm({ open: true, task, date: task.eventDate });
    else setDayDialogDate(task.occurrenceDate ?? task.eventDate);
  }

  function handleDeleteCalendar(cal: CalendarSummary) {
    if (!window.confirm(`Delete "${cal.name}" and everything pinned to it? This can't be undone.`)) return;
    startTransition(async () => {
      await deleteCalendar(cal.id);
      loadCalendars();
      refreshAfterMutation();
    });
  }

  // Both the day dialog's trash button and the edit form's Delete land here, so
  // deleting always goes through the same this / following / all choice.
  function handleDeleteTask(task: CalendarTask) {
    setDayDialogDate(null);
    setTaskForm((f) => ({ ...f, open: false }));
    setDeleteTarget(task);
  }

  return (
    <>
      <PageHeader
        icon={CalendarDays}
        title={calendarItem.name}
        description={calendarItem.description}
      />

      <div className="space-y-6 p-6 md:p-8">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-foreground">Upcoming (next 7 days)</h3>
          <UpcomingPanel tasks={visibleUpcoming} />
        </div>

        <CalendarSidebar
          calendars={calendars}
          selectedIds={selectedIds}
          onToggle={toggleCalendar}
          onSetAll={setAllCalendars}
          onCreateNew={() => setNewCalendarOpen(true)}
          onRename={(cal) => setRenameTarget(cal)}
          onDelete={handleDeleteCalendar}
          onManageAccess={(cal) => setManageAccessTarget(cal)}
        />

        <div className="flex min-w-0 flex-col">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-foreground">{periodLabel}</h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearch("");
                  }}
                  placeholder="Search events or assignee"
                  aria-label="Search calendar events by title, notes or assignee"
                  className="w-full rounded-md border border-input bg-background py-1.5 pr-2 pl-8 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                />
              </div>
              <div className="flex overflow-hidden rounded-lg border border-border">
                {VIEW_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => changeView(opt.key)}
                    className={`px-2.5 py-1 text-sm transition-colors ${
                      view === opt.key ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <Button size="sm" variant="outline" onClick={() => setAnchor(todayKey())}>
                Today
              </Button>
              <Button size="icon-sm" variant="outline" onClick={() => step(-1)} title="Previous">
                <ChevronLeft />
              </Button>
              <Button size="icon-sm" variant="outline" onClick={() => step(1)} title="Next">
                <ChevronRight />
              </Button>
            </div>
          </div>

          {searchQuery && (
            <SearchResults
              query={searchQuery}
              tasks={searchResults}
              loading={searching}
              onPick={(task, date) => {
                setAnchor(date);
                openTask(task);
              }}
            />
          )}

          {view === "month" && (
            <MonthGrid
              anchor={anchor}
              eventsByDate={eventsByDate}
              dueByDate={dueByDate}
              spanningTasks={spanningTasks}
              me={me}
              onDayClick={(dateKey) => setDayDialogDate(dateKey)}
              onEditTask={openTask}
            />
          )}
          {view === "week" && (
            <WeekView
              anchor={anchor}
              activeByDate={activeByDate}
              canAdd={editableCalendarIds.size > 0}
              me={me}
              onHeaderClick={(dateKey) => {
                setAnchor(dateKey);
                changeView("day");
              }}
              onAddTask={(dateKey) => setTaskForm({ open: true, task: null, date: dateKey })}
              onEditTask={openTask}
            />
          )}
          {view === "day" && (
            <DayView
              date={anchor}
              tasks={activeByDate.get(anchor) ?? []}
              me={me}
              canAdd={editableCalendarIds.size > 0}
              onAddTask={() => setTaskForm({ open: true, task: null, date: anchor })}
              onEditTask={openTask}
            />
          )}
          {view === "year" && (
            <YearView
              year={year}
              activeByDate={activeByDate}
              onPickMonth={(m) => {
                setAnchor(monthAnchor(`${year}-${String(m + 1).padStart(2, "0")}-01`));
                changeView("month");
              }}
              onPickDay={(dateKey) => {
                setAnchor(dateKey);
                changeView("day");
              }}
            />
          )}
        </div>
      </div>

      <DayTasksDialog
        date={dayDialogDate}
        activeTasks={dayActiveTasks}
        me={me}
        editableCalendarIds={editableCalendarIds}
        onClose={() => setDayDialogDate(null)}
        onAddTask={() =>
          setTaskForm({ open: true, task: null, date: dayDialogDate ?? "", calendarId: undefined })
        }
        onEditTask={openTask}
        onDeleteTask={handleDeleteTask}
      />

      <TaskFormDialog
        open={taskForm.open}
        calendars={editableCalendars}
        defaultCalendarId={taskForm.calendarId}
        defaultDate={taskForm.date}
        task={taskForm.task}
        onClose={() => setTaskForm((f) => ({ ...f, open: false }))}
        onSaved={() => {
          setTaskForm((f) => ({ ...f, open: false }));
          refreshAfterMutation();
        }}
        onDelete={handleDeleteTask}
        me={me}
      />

      <DeleteScopeDialog
        task={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={() => {
          setDeleteTarget(null);
          refreshAfterMutation();
        }}
      />

      <NameCalendarDialog
        open={newCalendarOpen}
        initialName=""
        title="New calendar"
        onClose={() => setNewCalendarOpen(false)}
        onSubmit={async (name) => {
          const { error } = await createCalendar(name);
          if (!error) loadCalendars();
          return { error };
        }}
      />

      <NameCalendarDialog
        open={renameTarget !== null}
        initialName={renameTarget?.name ?? ""}
        title="Rename calendar"
        onClose={() => setRenameTarget(null)}
        onSubmit={async (name) => {
          if (!renameTarget) return { error: "No calendar selected" };
          const { error } = await renameCalendar(renameTarget.id, name);
          if (!error) loadCalendars();
          return { error };
        }}
      />

      <ManageAccessDialog calendar={manageAccessTarget} onClose={() => setManageAccessTarget(null)} />
    </>
  );
}
