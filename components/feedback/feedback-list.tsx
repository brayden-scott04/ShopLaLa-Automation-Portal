"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCanEdit } from "@/components/item-access";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { addFeedbackNote, deleteFeedback, setFeedbackStatus } from "@/lib/actions/feedback";
import {
  CATEGORY_CLASS,
  FEEDBACK_CATEGORIES,
  MAX_FEEDBACK_NOTE,
  type FeedbackCategory,
  type FeedbackEvent,
  type FeedbackItem,
} from "@/lib/feedback-constants";
import { usePageLabel } from "./page-label";

type StatusFilter = "open" | "resolved" | "all";

const DATE_TIME: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };

export function FeedbackList({ initial, loadError }: { initial: FeedbackItem[]; loadError: string | null }) {
  const t = useT();
  const [items, setItems] = useState(initial);
  const [status, setStatus] = useState<StatusFilter>("open");
  const [category, setCategory] = useState<FeedbackCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [toDelete, setToDelete] = useState<FeedbackItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();
  const pageLabel = usePageLabel();

  const counts = useMemo(
    () => ({
      open: items.filter((i) => i.status === "open").length,
      resolved: items.filter((i) => i.status === "resolved").length,
    }),
    [items]
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (status !== "all" && i.status !== status) return false;
      if (category !== "all" && i.category !== category) return false;
      if (!q) return true;
      return [i.username ?? "", i.comment, i.pagePath, pageLabel(i.pagePath) ?? ""].some((s) =>
        s.toLowerCase().includes(q)
      );
    });
  }, [items, status, category, query, pageLabel]);

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function replace(updated: FeedbackItem) {
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }

  function confirmDelete() {
    const target = toDelete;
    if (!target) return;
    setDeleteError(null);
    startDelete(async () => {
      const { error } = await deleteFeedback(target.id);
      if (error) {
        setDeleteError(error);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== target.id));
      setToDelete(null);
    });
  }

  return (
    <div className="space-y-4 px-6 pb-10 md:px-8">
      {loadError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{loadError}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          value={status}
          onValueChange={setStatus}
          options={[
            { value: "open", label: t("feedback.page.open", { count: counts.open }) },
            { value: "resolved", label: t("feedback.page.resolved", { count: counts.resolved }) },
            { value: "all", label: t("feedback.page.all", { count: items.length }) },
          ]}
        />
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...FEEDBACK_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                category === c
                  ? c === "all"
                    ? "border-transparent bg-primary text-primary-foreground"
                    : cn("border-transparent ring-2 ring-primary/30", CATEGORY_CLASS[c])
                  : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {c === "all" ? t("feedback.page.allTypes") : t.dynamic(`feedback.categories.${c}`, c)}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("feedback.page.search")}
            aria-label={t("feedback.page.search")}
            className="h-8 w-full rounded-md border border-border bg-background pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <div className="hidden grid-cols-[1.5rem_8rem_10rem_11rem_8rem_1fr_9rem] gap-3 border-b border-border bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground lg:grid">
          <span />
          <span>{t("feedback.page.colUser")}</span>
          <span>{t("feedback.page.colDate")}</span>
          <span>{t("feedback.page.colPage")}</span>
          <span>{t("feedback.page.colType")}</span>
          <span>{t("feedback.page.colComment")}</span>
          <span>{t("feedback.page.colStatus")}</span>
        </div>

        {shown.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-muted-foreground">
            {items.length === 0 ? t("feedback.page.empty") : t("feedback.page.noMatch")}
          </p>
        ) : (
          shown.map((item) => (
            <FeedbackRow
              key={item.id}
              item={item}
              expanded={expanded.has(item.id)}
              onToggle={() => toggle(item.id)}
              onChange={replace}
              onDelete={() => {
                setDeleteError(null);
                setToDelete(item);
              }}
            />
          ))
        )}
      </div>

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && !isDeleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("feedback.page.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete
                ? t("feedback.page.deleteConfirm", { name: toDelete.username ?? t("feedback.page.deletedUser") })
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{deleteError}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? t("common.deleting") : t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CategoryPill({ category }: { category: FeedbackCategory }) {
  const t = useT();
  return (
    <span className={cn("inline-flex w-fit rounded-full px-2 py-0.5 text-xs font-medium", CATEGORY_CLASS[category])}>
      {t.dynamic(`feedback.categories.${category}`, category)}
    </span>
  );
}

function FeedbackRow({
  item,
  expanded,
  onToggle,
  onChange,
  onDelete,
}: {
  item: FeedbackItem;
  expanded: boolean;
  onToggle: () => void;
  onChange: (item: FeedbackItem) => void;
  onDelete: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const canEdit = useCanEdit();
  const pageLabel = usePageLabel();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const label = pageLabel(item.pagePath);
  const user = item.username ?? t("feedback.page.deletedUser");
  const resolved = item.status === "resolved";

  function run(action: () => Promise<{ data: FeedbackItem | null; error: string | null }>) {
    setError(null);
    startTransition(async () => {
      const { data, error } = await action();
      if (error || !data) {
        setError(error ?? t("feedback.page.failed"));
        return;
      }
      setNote("");
      onChange(data);
    });
  }

  return (
    <div className={cn("border-b border-border last:border-b-0", resolved && "bg-muted/30")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="grid w-full grid-cols-[1.5rem_1fr] gap-x-3 gap-y-1 px-3 py-2.5 text-left text-sm hover:bg-accent/50 lg:grid-cols-[1.5rem_8rem_10rem_11rem_8rem_1fr_9rem] lg:items-center"
      >
        <span className="row-span-4 pt-0.5 text-muted-foreground lg:row-span-1 lg:pt-0">
          {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </span>
        <span className="truncate font-medium text-foreground">{user}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{formatDate(locale, item.createdAt, DATE_TIME)}</span>
        <span className="truncate text-xs text-muted-foreground lg:text-sm lg:text-foreground">
          {label ?? item.pagePath}
        </span>
        <span className="flex flex-wrap items-center gap-2 lg:contents">
          <CategoryPill category={item.category} />
          <span className={cn("truncate", item.comment ? "text-foreground" : "text-muted-foreground italic")}>
            {item.comment || t("feedback.page.noComment")}
          </span>
          <span
            className={cn(
              "inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              resolved
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
            )}
          >
            {resolved ? <CheckCircle2 className="size-3" /> : null}
            {resolved ? t("feedback.page.statusResolved") : t("feedback.page.statusOpen")}
          </span>
        </span>
      </button>

      {expanded && (
        <div className="space-y-4 px-3 pb-4 lg:pl-12">
          <div className="space-y-1 rounded-md border border-border bg-background p-3">
            <p className="text-xs text-muted-foreground">
              {t("feedback.page.sentFrom")}{" "}
              <Link href={item.pagePath} className="text-primary underline-offset-2 hover:underline">
                {label ? `${label} (${item.pagePath})` : item.pagePath}
              </Link>
            </p>
            <p className={cn("text-sm whitespace-pre-wrap", !item.comment && "text-muted-foreground italic")}>
              {item.comment || t("feedback.page.noComment")}
            </p>
          </div>

          {resolved && item.resolvedBy && item.resolvedAt && (
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              {t("feedback.page.resolvedBy", {
                name: item.resolvedBy,
                date: formatDate(locale, item.resolvedAt, DATE_TIME),
              })}
            </p>
          )}

          {item.events.length > 0 && (
            <ol className="space-y-2">
              {item.events.map((e) => (
                <EventLine key={e.id} event={e} />
              ))}
            </ol>
          )}

          {canEdit && (
            <div className="space-y-2">
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={MAX_FEEDBACK_NOTE}
                placeholder={resolved ? t("feedback.page.notePlaceholder") : t("feedback.page.notePlaceholderOpen")}
                aria-label={t("feedback.page.noteLabel")}
                className="min-h-16 resize-y text-sm"
              />
              {error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isPending || !note.trim()}
                  onClick={() => run(() => addFeedbackNote(item.id, note))}
                >
                  <MessageSquare />
                  {t("feedback.page.addNote")}
                </Button>
                {resolved ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => run(() => setFeedbackStatus(item.id, "open", note))}
                  >
                    <RotateCcw />
                    {t("feedback.page.reopen")}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    disabled={isPending}
                    onClick={() => run(() => setFeedbackStatus(item.id, "resolved", note))}
                  >
                    <CheckCircle2 />
                    {t("feedback.page.markResolved")}
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="ml-auto text-destructive" onClick={onDelete}>
                  <Trash2 />
                  {t("common.delete")}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EventLine({ event }: { event: FeedbackEvent }) {
  const t = useT();
  const locale = useLocale();
  const actor = event.actor ?? t("feedback.page.deletedUser");
  const when = formatDate(locale, event.createdAt, DATE_TIME);
  const heading =
    event.kind === "resolved"
      ? t("feedback.page.eventResolved", { name: actor, date: when })
      : event.kind === "reopened"
        ? t("feedback.page.eventReopened", { name: actor, date: when })
        : t("feedback.page.eventNote", { name: actor, date: when });

  return (
    <li
      className={cn(
        "rounded-md border-l-2 py-1 pl-3",
        event.kind === "resolved"
          ? "border-emerald-500"
          : event.kind === "reopened"
            ? "border-amber-500"
            : "border-border"
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">{heading}</p>
      {event.body && <p className="mt-0.5 text-sm whitespace-pre-wrap">{event.body}</p>}
    </li>
  );
}
