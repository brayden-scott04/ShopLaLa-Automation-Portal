"use client";

import { NAV_GROUPS } from "@/lib/nav";
import { useT } from "@/lib/i18n/client";

// Fixed (non-NAV_GROUPS) pages and their dictionary keys.
const FIXED_PAGES: [string, string][] = [
  ["/dashboard", "nav.dashboard"],
  ["/team", "nav.team"],
  ["/org-chart", "nav.orgChart"],
  ["/admin/users", "nav.manageUsers"],
  ["/settings", "settings.title"],
  ["/chat", "nav.chat"],
];

// Longest hrefs first, so /dashboard/profit-analytics wins over /dashboard.
const PAGES: [string, string, string][] = [
  ...NAV_GROUPS.flatMap((g) => g.items.map((i) => [i.href, `nav.items.${i.id}.name`, i.name] as [string, string, string])),
  ...FIXED_PAGES.map(([href, key]) => [href, key, href] as [string, string, string]),
].sort((a, b) => b[0].length - a[0].length);

/** The translated name of the page a feedback path came from, or null when it isn't a known page. */
export function usePageLabel(): (path: string) => string | null {
  const t = useT();
  return (path) => {
    const pathname = path.split(/[?#]/)[0];
    const hit = PAGES.find(([href]) => pathname === href || pathname.startsWith(`${href}/`));
    return hit ? t.dynamic(hit[1], hit[2]) : null;
  };
}
