"use client";

import { createContext, useContext } from "react";
import { Eye } from "lucide-react";
import type { AccessLevel } from "@/lib/roles";
import { useT } from "@/lib/i18n/client";

/**
 * The current person's access level on the page being rendered, set by each gated page's
 * layout.tsx (`<ItemAccessProvider level={await assertItemAccess(...)}>`). Outside a gated
 * page (Team, Settings, admin pages…) there is no provider and everything is editable, as
 * before; those pages have their own role checks.
 *
 * This only hides controls. The real gate is requireItemEdit() in the page's server actions.
 */
const ItemAccessContext = createContext<AccessLevel>("edit");

export function ItemAccessProvider({
  level,
  children,
}: {
  level: AccessLevel;
  children: React.ReactNode;
}) {
  return <ItemAccessContext.Provider value={level}>{children}</ItemAccessContext.Provider>;
}

export function useItemAccess(): AccessLevel {
  return useContext(ItemAccessContext);
}

/** False on a page the person can only view. */
export function useCanEdit(): boolean {
  return useContext(ItemAccessContext) === "edit";
}

/** Shown next to the page title in <PageHeader> when the page is view-only. */
export function ViewOnlyBadge() {
  const t = useT();
  if (useContext(ItemAccessContext) !== "view") return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
      title={t("access.viewOnlyHint")}
    >
      <Eye className="size-3.5" />
      {t("access.viewOnly")}
    </span>
  );
}
