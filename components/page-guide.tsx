"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getPageGuide, savePageGuide, type PageGuide } from "@/lib/actions/page-guides";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

const markdownComponents = {
  h1: ({ className, ...props }: React.ComponentProps<"h1">) => (
    <h3 className={cn("mt-5 mb-2 text-base font-semibold text-foreground first:mt-0", className)} {...props} />
  ),
  h2: ({ className, ...props }: React.ComponentProps<"h2">) => (
    <h3 className={cn("mt-5 mb-2 text-base font-semibold text-foreground first:mt-0", className)} {...props} />
  ),
  h3: ({ className, ...props }: React.ComponentProps<"h3">) => (
    <h4 className={cn("mt-4 mb-1.5 text-sm font-semibold text-foreground first:mt-0", className)} {...props} />
  ),
  p: ({ className, ...props }: React.ComponentProps<"p">) => (
    <p className={cn("mb-3 last:mb-0", className)} {...props} />
  ),
  ul: ({ className, ...props }: React.ComponentProps<"ul">) => (
    <ul className={cn("mb-3 list-disc space-y-1 pl-5 last:mb-0", className)} {...props} />
  ),
  ol: ({ className, ...props }: React.ComponentProps<"ol">) => (
    <ol className={cn("mb-3 list-decimal space-y-1 pl-5 last:mb-0", className)} {...props} />
  ),
  strong: ({ className, ...props }: React.ComponentProps<"strong">) => (
    <strong className={cn("font-semibold text-foreground", className)} {...props} />
  ),
  a: ({ className, ...props }: React.ComponentProps<"a">) => (
    <a className={cn("text-primary underline underline-offset-2", className)} {...props} />
  ),
  code: ({ className, ...props }: React.ComponentProps<"code">) => (
    <code className={cn("rounded bg-muted px-1 py-0.5 text-[13px]", className)} {...props} />
  ),
  table: ({ className, ...props }: React.ComponentProps<"table">) => (
    <div className="mb-3 overflow-x-auto last:mb-0">
      <table className={cn("w-full border-collapse text-sm", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }: React.ComponentProps<"th">) => (
    <th className={cn("border border-border bg-muted/50 px-2 py-1 text-left font-medium", className)} {...props} />
  ),
  td: ({ className, ...props }: React.ComponentProps<"td">) => (
    <td className={cn("border border-border px-2 py-1 align-top", className)} {...props} />
  ),
};

/**
 * The "Page guide" button next to a page title: the page's SOP (what it's for, how it works, what
 * each control does), stored per URL path in `page_guides`. Hidden when there is no guide, except
 * for admins and leaders, who get "Add page guide" instead.
 */
export function PageGuideButton({ path }: { path?: string }) {
  const t = useT();
  const currentPath = usePathname();
  // Pages with a per-record URL (e.g. /team/<username>) pass one shared key instead.
  const pathname = path ?? currentPath;
  const [guide, setGuide] = useState<PageGuide | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getPageGuide(pathname).then((res) => {
      if (!cancelled) setGuide(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!guide) return null;
  const hasGuide = !!(guide.bodyEn || guide.bodyZh);
  if (!hasGuide && !guide.canEdit) return null;

  return (
    <>
      <Button
        size="sm"
        variant={hasGuide ? "outline" : "ghost"}
        className={cn("h-7 gap-1.5 px-2.5 text-xs", !hasGuide && "text-muted-foreground")}
        onClick={() => setOpen(true)}
      >
        {hasGuide ? <BookOpen className="size-3.5" /> : <Plus className="size-3.5" />}
        {hasGuide ? t("pageGuide.button") : t("pageGuide.add")}
      </Button>
      {open && (
        <PageGuideDialog
          path={pathname}
          guide={guide}
          startEditing={!hasGuide}
          onClose={() => setOpen(false)}
          onSaved={(next) => setGuide(next)}
        />
      )}
    </>
  );
}

function PageGuideDialog({
  path,
  guide,
  startEditing,
  onClose,
  onSaved,
}: {
  path: string;
  guide: PageGuide;
  startEditing: boolean;
  onClose: () => void;
  onSaved: (guide: PageGuide) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const [editing, setEditing] = useState(startEditing);
  const [bodyEn, setBodyEn] = useState(guide.bodyEn);
  const [bodyZh, setBodyZh] = useState(guide.bodyZh);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 中文 readers see the 中文 version when there is one, else the English.
  const showZh = locale === "zh" && !!guide.bodyZh;
  const body = showZh ? guide.bodyZh : guide.bodyEn || guide.bodyZh;
  const fallbackNote = locale === "zh" && !guide.bodyZh && !!guide.bodyEn;

  async function save() {
    setBusy(true);
    const res = await savePageGuide(path, bodyEn, bodyZh);
    setBusy(false);
    if (res.error) return setError(res.error);
    setError(null);
    const next = { ...guide, bodyEn: bodyEn.trim(), bodyZh: bodyZh.trim(), updatedAt: new Date().toISOString() };
    onSaved(next);
    if (!next.bodyEn && !next.bodyZh) onClose();
    else setEditing(false);
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={editing ? "sm:max-w-5xl" : "sm:max-w-2xl"}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="size-4 text-primary" />
            {t("pageGuide.title")}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? t("pageGuide.editHint")
              : guide.updatedAt
                ? t("pageGuide.lastUpdated", {
                    date: formatDate(locale, guide.updatedAt, { dateStyle: "medium" }),
                    name: guide.updatedBy ?? t("common.dash"),
                  })
                : null}
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          {editing ? (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-sm font-medium">{t("pageGuide.english")}</span>
                <Textarea
                  autoFocus
                  value={bodyEn}
                  onChange={(e) => setBodyEn(e.target.value)}
                  className="min-h-[50vh] font-mono text-[13px]"
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-sm font-medium">{t("pageGuide.chinese")}</span>
                <Textarea
                  value={bodyZh}
                  onChange={(e) => setBodyZh(e.target.value)}
                  placeholder={t("pageGuide.chinesePlaceholder")}
                  className="min-h-[50vh] font-mono text-[13px]"
                />
              </label>
            </div>
          ) : (
            <div className="text-sm leading-relaxed text-muted-foreground">
              {fallbackNote && (
                <p className="mb-3 rounded-md bg-muted px-3 py-2 text-xs">{t("pageGuide.noChinese")}</p>
              )}
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {body}
              </ReactMarkdown>
            </div>
          )}
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </DialogBody>

        {(editing || guide.canEdit) && (
          <DialogFooter>
            {editing ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (startEditing && !guide.bodyEn && !guide.bodyZh) return onClose();
                    setBodyEn(guide.bodyEn);
                    setBodyZh(guide.bodyZh);
                    setEditing(false);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                <Button onClick={save} disabled={busy}>
                  {busy ? t("common.saving") : t("common.save")}
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil />
                {t("pageGuide.edit")}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
