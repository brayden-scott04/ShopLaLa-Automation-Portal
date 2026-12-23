import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getLibraryContext } from "@/lib/library/context";
import { createClient } from "@/lib/supabase/server";
import {
  type AccessLevel,
  type Role,
  type Section,
  type PermissionSet,
  type StoredAccess,
  EMPTY_PERMISSIONS,
  SECTIONS,
  resolveAccessLevel,
  toStoredAccess,
} from "@/lib/roles";
import { NAV_GROUPS } from "@/lib/nav";
import { getT } from "@/lib/i18n/server";
import { DEFAULT_LANDING_PATH, resolveLandingPath } from "@/lib/default-page";

/** Every grantable item id per section — the universe an admin can grant from. */
export const ALL_ITEM_IDS = Object.fromEntries(
  NAV_GROUPS.map((group) => [
    group.section,
    group.items.filter((item) => !item.ungated).map((item) => item.id),
  ])
) as PermissionSet;

/** Pages with no view-only level (NavItem.noViewOnly): any access there is edit. */
const NO_VIEW_ONLY = new Set(
  NAV_GROUPS.flatMap((group) => group.items.filter((item) => item.noViewOnly).map((item) => item.id))
);

/**
 * Strips any ids that don't correspond to a real item, so a stale or forged
 * grant can never widen access. Used when saving and when reading permissions.
 */
export function sanitizeStoredAccess(input: unknown): StoredAccess {
  const parsed = toStoredAccess(input);
  const granted = { ...EMPTY_PERMISSIONS };
  const viewOnly = { ...EMPTY_PERMISSIONS };
  for (const section of SECTIONS) {
    granted[section] = parsed.granted[section].filter((id) => ALL_ITEM_IDS[section].includes(id));
    viewOnly[section] = parsed.viewOnly[section].filter((id) => granted[section].includes(id));
  }
  return { granted, viewOnly };
}

function resolveAll(
  role: Role,
  access: StoredAccess
): { permissions: PermissionSet; editable: PermissionSet } {
  const permissions = { ...EMPTY_PERMISSIONS };
  const editable = { ...EMPTY_PERMISSIONS };
  for (const section of SECTIONS) {
    const levels = ALL_ITEM_IDS[section].map((id) => {
      const level = resolveAccessLevel(role, access, section, id);
      return [id, level === "view" && NO_VIEW_ONLY.has(id) ? "edit" : level] as const;
    });
    permissions[section] = levels.filter(([, l]) => l !== "none").map(([id]) => id);
    editable[section] = levels.filter(([, l]) => l === "edit").map(([id]) => id);
  }
  return { permissions, editable };
}

/**
 * Reads the current session's role and access fresh from the DB (never from the JWT), so an
 * admin's change takes effect immediately.
 *
 * - `permissions`: every page the person can open (view or edit). The sidebar, dashboard and
 *   `isAllowed()` use this, so it means exactly what it meant before view-only existed.
 * - `editable`: the subset they can change things on.
 *
 * Admins report every item in both. Returns empty sets for a missing session so callers can
 * gate safely. Cached per request, so a layout and the actions it renders share one lookup.
 *
 * `accountExists` is false when the session's username no longer matches a
 * staff row (renamed or deleted since they logged in); the portal layout sends
 * them back to /login. Admin sessions skip the lookup, and admin accounts can't
 * be renamed from the portal.
 */
const getMyPermissionsCached = cache(async (): Promise<{
  role: Role;
  permissions: PermissionSet;
  editable: PermissionSet;
  accountExists: boolean;
}> => {
  const session = await getSession();
  if (!session) {
    return {
      role: "user",
      permissions: EMPTY_PERMISSIONS,
      editable: EMPTY_PERMISSIONS,
      accountExists: false,
    };
  }

  if (session.role === "admin") {
    return {
      role: "admin",
      permissions: { ...ALL_ITEM_IDS },
      editable: { ...ALL_ITEM_IDS },
      accountExists: true,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("staff")
    .select("permissions")
    .eq("username", session.username)
    .single();

  const { permissions, editable } = resolveAll(session.role, sanitizeStoredAccess(data?.permissions));

  return {
    role: session.role,
    permissions,
    editable,
    // PGRST116 = .single() matched zero rows. Any other error (network, etc.)
    // shouldn't sign someone out.
    accountExists: Boolean(data) || error?.code !== "PGRST116",
  };
});

/**
 * Full access inside the Central Library's apply/preview context (lib/library/context.ts),
 * checked before the per-request cache so an earlier lookup in the same request can't leak in.
 */
export async function getMyPermissions(): ReturnType<typeof getMyPermissionsCached> {
  if (getLibraryContext()) {
    return { role: "admin", permissions: { ...ALL_ITEM_IDS }, editable: { ...ALL_ITEM_IDS }, accountExists: true };
  }
  return getMyPermissionsCached();
}

/** The current person's level on one page. */
export async function getItemAccess(section: Section, id: string): Promise<AccessLevel> {
  const { permissions, editable } = await getMyPermissions();
  if (editable[section].includes(id)) return "edit";
  if (permissions[section].includes(id)) return "view";
  return "none";
}

/**
 * Server guard for an item page/route. Redirects to /dashboard when the current
 * user lacks access — this is the real gate against direct URLs, independent of
 * whether the sidebar link is hidden. Returns the level ("view" | "edit") so the
 * layout can hand it to <ItemAccessProvider>.
 */
export async function assertItemAccess(section: Section, id: string): Promise<AccessLevel> {
  const level = await getItemAccess(section, id);
  if (level === "none") redirect("/dashboard");
  return level;
}

/**
 * Gate for any server action or route that changes data on a page. Returns null when the
 * current person can edit the page, otherwise a translated error to hand back to the UI:
 * "view only" when they can open the page, the "Forbidden" sentinel when they can't.
 */
export async function requireItemEdit(
  section: Section,
  id: string | string[]
): Promise<string | null> {
  // Several ids = tables shared by more than one page (e.g. the bulk-campaign Library):
  // editing on any of them is enough.
  const levels = await Promise.all((Array.isArray(id) ? id : [id]).map((i) => getItemAccess(section, i)));
  if (levels.includes("edit")) return null;
  if (levels.includes("view")) return (await getT())("errors.viewOnly");
  return "Forbidden";
}

/**
 * Where a person should land after logging in, from their role and raw `staff.permissions` /
 * `staff.default_page` values. The login route uses this because the session cookie it has just
 * set can't be read back in the same request.
 */
export function landingPathFor(role: Role, rawPermissions: unknown, defaultPage: unknown): string {
  const stored = typeof defaultPage === "string" ? defaultPage : null;
  if (role === "admin") return resolveLandingPath(stored, () => true);
  const { permissions } = resolveAll(role, sanitizeStoredAccess(rawPermissions));
  return resolveLandingPath(stored, (section, id) => permissions[section as Section].includes(id));
}

/** The signed-in person's landing page (backs "/"). Dashboard when signed out or not chosen. */
export async function getMyLandingPath(): Promise<string> {
  const session = await getSession();
  if (!session) return DEFAULT_LANDING_PATH;
  const supabase = await createClient();
  // Its own query, so a database without the column (before
  // sql/staff_default_page_migration.sql) just falls back to the Dashboard.
  const { data } = await supabase
    .from("staff")
    .select("default_page")
    .eq("username", session.username)
    .maybeSingle();
  const { permissions } = await getMyPermissions();
  return resolveLandingPath(data?.default_page, (section, id) =>
    permissions[section as Section].includes(id),
  );
}
