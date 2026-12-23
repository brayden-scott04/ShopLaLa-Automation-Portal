// Landing page chosen on Profile settings (staff.default_page). Plain module, not "use server",
// so the settings card can import these constants (see the note in CLAUDE.md → Server Actions).
import { NAV_GROUPS } from "@/lib/nav";

/** Where everyone lands when nothing is chosen, or the chosen page is no longer reachable. */
export const DEFAULT_LANDING_PATH = "/dashboard";

/** Ungated pages from the sidebar's fixed block. Each `labelKey` is a `nav.*` message key. */
export const FIXED_LANDING_PAGES = [
  { href: "/dashboard", labelKey: "nav.dashboard" },
  { href: "/team", labelKey: "nav.team" },
  { href: "/org-chart", labelKey: "nav.orgChart" },
  { href: "/library", labelKey: "nav.library" },
] as const;

const FIXED_HREFS = new Set<string>(FIXED_LANDING_PAGES.map((p) => p.href));

/** The nav item a stored path points at, or null for a fixed page / unknown path. */
export function navItemForPath(path: string) {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((i) => i.href === path);
    if (item) return item;
  }
  return null;
}

/**
 * Where someone should land, given their stored choice and a check of whether they can open a
 * nav page. Unknown paths (a page since moved or removed) and pages they've lost access to fall
 * back to the Dashboard, so a stale choice never strands anyone on a redirect.
 */
export function resolveLandingPath(
  stored: string | null | undefined,
  canOpen: (section: string, id: string) => boolean,
): string {
  if (!stored) return DEFAULT_LANDING_PATH;
  if (FIXED_HREFS.has(stored)) return stored;
  const item = navItemForPath(stored);
  if (!item) return DEFAULT_LANDING_PATH;
  return item.ungated || canOpen(item.section, item.id) ? stored : DEFAULT_LANDING_PATH;
}
