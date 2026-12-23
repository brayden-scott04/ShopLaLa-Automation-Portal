import type { LucideIcon } from "lucide-react";
import { NavText } from "@/lib/i18n/nav";
import { PageGuideButton } from "@/components/page-guide";
import { ViewOnlyBadge } from "@/components/item-access";
import { PageResourcesButton } from "@/components/library/page-resources";

/**
 * Pages pass already-translated text, or a nav item's English name/description
 * (title={item.name}), which <NavText> translates from the nav dictionary.
 * The "Page guide" button next to the title is keyed by the URL, so every page gets one for free.
 * A "View only" badge appears next to it on a page the person can only view (<ItemAccessProvider>).
 * "Resources (n)" lists the Central Library documents linked to the page, when there are any.
 */
export function PageHeader({
  icon: Icon,
  title,
  description,
  guidePath,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Guide key for pages whose URL varies per record, e.g. "/team/profile" for /team/<username>. */
  guidePath?: string;
}) {
  return (
    <div className="flex items-center gap-6 p-6 md:p-8">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent">
        <Icon className="size-5 text-primary" />
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-2xl font-semibold text-foreground">
            <NavText text={title} />
          </h1>
          <PageGuideButton path={guidePath} />
          <PageResourcesButton />
          <ViewOnlyBadge />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          <NavText text={description} />
        </p>
      </div>
    </div>
  );
}
