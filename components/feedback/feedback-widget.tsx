"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CheckCircle2, ChevronLeft, MessageSquareText, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { submitFeedback } from "@/lib/actions/feedback";
import {
  CATEGORY_CLASS,
  FEEDBACK_CATEGORIES,
  MAX_FEEDBACK_COMMENT,
  type FeedbackCategory,
} from "@/lib/feedback-constants";

// Whether the button is tucked away lives in localStorage, like the sidebar's fold state.
// `memoryHidden` keeps hiding working when storage is blocked.
const HIDDEN_KEY = "feedback-widget-hidden";
const listeners = new Set<() => void>();
let memoryHidden = false;

function readHidden(): boolean {
  try {
    return localStorage.getItem(HIDDEN_KEY) === "1";
  } catch {
    return memoryHidden;
  }
}

function writeHidden(hidden: boolean) {
  memoryHidden = hidden;
  try {
    if (hidden) localStorage.setItem(HIDDEN_KEY, "1");
    else localStorage.removeItem(HIDDEN_KEY);
  } catch {
    // Private window / blocked storage: it just won't persist.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Bottom-right "Feedback" button on every portal page. Sends to Others → Feedback. */
export function FeedbackWidget() {
  const t = useT();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => {
      setSent(false);
      setOpen(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [sent]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !isPending && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, isPending]);

  function send() {
    if (!category) return;
    setError(null);
    const query = searchParams.toString();
    startTransition(async () => {
      const { error } = await submitFeedback({
        category,
        comment,
        pagePath: query ? `${pathname}?${query}` : pathname,
      });
      if (error) {
        setError(error);
        return;
      }
      setCategory(null);
      setComment("");
      setSent(true);
    });
  }

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => writeHidden(false)}
        title={t("feedback.show")}
        aria-label={t("feedback.show")}
        className="fixed right-0 bottom-6 z-40 flex h-9 w-5 items-center justify-center rounded-l-md border border-r-0 border-border bg-background text-muted-foreground shadow-sm transition-all hover:w-7 hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" />
      </button>
    );
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label={t("feedback.title")}
          className="w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg"
        >
          {sent ? (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <CheckCircle2 className="size-8 text-emerald-600" />
              <p className="text-sm font-medium">{t("feedback.thanks")}</p>
              <p className="text-xs text-muted-foreground">{t("feedback.thanksDetail")}</p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-start justify-between gap-2">
                <p className="text-sm font-medium">{t("feedback.question")}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("feedback.close")}
                  className="-mt-1 -mr-1 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FEEDBACK_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    aria-pressed={category === c}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      category === c
                        ? cn("border-transparent ring-2 ring-primary/40", CATEGORY_CLASS[c])
                        : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {t.dynamic(`feedback.categories.${c}`, c)}
                  </button>
                ))}
              </div>
              <label htmlFor="feedback-comment" className="mt-4 mb-1.5 block text-xs font-medium text-muted-foreground">
                {t("feedback.comments")}
              </label>
              <Textarea
                id="feedback-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={MAX_FEEDBACK_COMMENT}
                placeholder={t("feedback.commentsPlaceholder")}
                className="min-h-20 resize-y text-sm"
              />
              {error && <p className="mt-2 rounded-md bg-destructive/10 px-2 py-1.5 text-xs text-destructive">{error}</p>}
              <div className="mt-3 flex justify-end">
                <Button size="sm" onClick={send} disabled={!category || isPending}>
                  <Send />
                  {isPending ? t("feedback.sending") : t("feedback.send")}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="group relative">
        <Button
          size="sm"
          variant={open ? "secondary" : "default"}
          onClick={() => setOpen((o) => !o)}
          className="rounded-full shadow-md"
        >
          <MessageSquareText />
          {t("feedback.button")}
        </Button>
        {!open && (
          <button
            type="button"
            onClick={() => writeHidden(true)}
            title={t("feedback.hide")}
            aria-label={t("feedback.hide")}
            className="absolute -top-2 -left-2 flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}
