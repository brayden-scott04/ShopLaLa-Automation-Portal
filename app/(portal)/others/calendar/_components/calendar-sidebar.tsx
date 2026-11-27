"use client";

import { MoreVertical, Pencil, Plus, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { CalendarSummary } from "@/lib/actions/calendar";
import { HOLIDAYS_CALENDAR_ID, SHARED_CALENDAR_ID } from "@/lib/calendar-constants";
import { useCanEdit } from "@/components/item-access";

export function CalendarSidebar({
  calendars,
  selectedIds,
  onToggle,
  onSetAll,
  onCreateNew,
  onRename,
  onDelete,
  onManageAccess,
}: {
  calendars: CalendarSummary[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onSetAll: (selected: boolean) => void;
  onCreateNew: () => void;
  onRename: (cal: CalendarSummary) => void;
  onDelete: (cal: CalendarSummary) => void;
  onManageAccess: (cal: CalendarSummary) => void;
}) {
  const canEdit = useCanEdit();
  const allSelected = calendars.length > 0 && calendars.every((c) => selectedIds.has(c.id));

  // A horizontal bar above the calendar (it used to be a left column), so the grid gets the full width.
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border px-3 py-2">
      <h3 className="shrink-0 text-sm font-semibold text-foreground">My Calendars</h3>

      {calendars.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No calendars yet — create one to start pinning tasks.
        </p>
      ) : (
        <ul className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {calendars.map((cal) => (
            <li
              key={cal.id}
              className="group flex max-w-64 items-center gap-2 rounded-md px-2 py-1 hover:bg-accent"
            >
              <Checkbox
                checked={selectedIds.has(cal.id)}
                onCheckedChange={() => onToggle(cal.id)}
              />
              <span className="min-w-0 truncate text-sm text-foreground">{cal.name}</span>
              {cal.myRole !== "owner" && cal.id !== SHARED_CALENDAR_ID && cal.id !== HOLIDAYS_CALENDAR_ID && (
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {cal.myRole === "editor" ? "Shared · Editor" : "Shared · View"}
                </Badge>
              )}
              {cal.myRole === "owner" && canEdit && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        className="shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
                      />
                    }
                  >
                    <MoreVertical />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onManageAccess(cal)}>
                      <Share2 />
                      Manage access
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onRename(cal)}>
                      <Pencil />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(cal)}>
                      <Trash2 />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-1">
        {calendars.length > 1 && (
          <Button size="xs" variant="ghost" onClick={() => onSetAll(!allSelected)}>
            {allSelected ? "Clear all" : "Select all"}
          </Button>
        )}
        {canEdit && (
          <Button size="icon-sm" variant="outline" onClick={onCreateNew} title="New calendar">
            <Plus />
          </Button>
        )}
      </div>
    </div>
  );
}
