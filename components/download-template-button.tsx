import { Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ImportTemplateKind } from "@/lib/xlsx/import-templates";

/**
 * "Download template" link for a page's Excel upload. A plain link (the route sends the file as an
 * attachment), styled as a button. `query` adds URL params, e.g. { country: "US" } for PPC.
 */
export function DownloadTemplateButton({
  kind,
  query,
  label = "Download template",
  size = "default",
  className,
  buttonClass,
}: {
  kind: ImportTemplateKind;
  query?: Record<string, string>;
  label?: string;
  size?: "default" | "sm" | "xs";
  className?: string;
  /** The page's own button class, used instead of the shared outline button so toolbars match. */
  buttonClass?: string;
}) {
  const qs = query ? `?${new URLSearchParams(query)}` : "";
  return (
    <a
      href={`/api/import-templates/${kind}${qs}`}
      download
      className={cn(
        buttonClass ?? buttonVariants({ variant: "outline", size }),
        "inline-flex items-center gap-1.5 whitespace-nowrap",
        className,
      )}
    >
      <Download className="size-3.5 shrink-0" />
      {label}
    </a>
  );
}

/** The "Don't have the file yet?" box shown under an upload drop zone. */
export function TemplateHint({
  kind,
  query,
  className,
  children,
}: {
  kind: ImportTemplateKind;
  query?: Record<string, string>;
  className?: string;
  /** Replaces the default sentence. */
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2 rounded-md border bg-muted/30 px-4 py-3 text-xs text-muted-foreground", className)}>
      <p>
        {children ??
          "Don't have the file yet? Download the template: it has the right columns, a guide to each one and a filled-in example."}
      </p>
      <DownloadTemplateButton kind={kind} query={query} size="sm" />
    </div>
  );
}
