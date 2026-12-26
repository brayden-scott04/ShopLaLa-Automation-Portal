"use client";

import { Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import type { ExportKind } from "@/lib/import-sync";

/**
 * "Export" link: downloads the page's current data in its import layout, marked as an export so
 * importing the edited file applies adds, changes and deletes (see lib/xlsx/export-marker.ts).
 * A plain link, since the route sends the file as an attachment.
 */
export function ExportButton({
  kind,
  label,
  size = "default",
  className,
  buttonClass,
}: {
  kind: ExportKind;
  /** Replaces "Export" where the page has another export button beside it. */
  label?: string;
  size?: "default" | "sm" | "xs";
  className?: string;
  /** The page's own button class, used instead of the shared outline button so toolbars match. */
  buttonClass?: string;
}) {
  const t = useT();
  return (
    <a
      href={`/api/exports/${kind}`}
      download
      title={t("importExport.exportTitle")}
      className={cn(
        buttonClass ?? buttonVariants({ variant: "outline", size }),
        "inline-flex items-center gap-1.5 whitespace-nowrap",
        className,
      )}
    >
      <Download className="size-3.5 shrink-0" />
      {label ?? t("importExport.export")}
    </a>
  );
}
