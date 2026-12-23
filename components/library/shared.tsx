"use client";

import { useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n/client";
import { useLocalizedNav } from "@/lib/i18n/nav";
import { FIXED_LANDING_PAGES } from "@/lib/default-page";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/library/constants";

const STATUS_CLASS: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  applying: "bg-sky-100 text-sky-900 dark:bg-sky-950/40 dark:text-sky-200",
  approved: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
  denied: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
  failed: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  const t = useT();
  return <Badge className={cn("border-0", STATUS_CLASS[status])}>{t(`library.status.${status}`)}</Badge>;
}

/** A page path → its name in the reader's language (nav pages and the sidebar's fixed pages). */
export function usePageName(): (path: string) => string {
  const t = useT();
  const nav = useLocalizedNav();
  return useCallback(
    (path: string) => {
      for (const g of nav) {
        const item = g.items.find((i) => i.href === path);
        if (item) return item.name;
      }
      const fixed = FIXED_LANDING_PAGES.find((p) => p.href === path);
      return fixed ? t(fixed.labelKey) : path;
    },
    [nav, t]
  );
}
