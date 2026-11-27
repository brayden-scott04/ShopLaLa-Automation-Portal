/**
 * Single source of truth for staff roles and the per-account access model.
 *
 * There are four roles:
 *  - "admin"     — full access to everything; the only role that can promote/
 *                  demote, delete accounts, and assign per-user access. Admin
 *                  accounts can only be created/edited directly in the database.
 *  - "leader"    — everything a moderator can do, plus editing staff profiles
 *                  (reporting lines, teams, responsibilities) and skills on /team.
 *                  Stored as "manager" before sql/staff_profiles_migration.sql.
 *  - "moderator" — can create regular users and reset their passwords, and has
 *                  whatever section access an admin granted.
 *  - "user"      — has only the section access an admin granted.
 *
 * Non-admin access is stored per-account in the `staff.permissions` jsonb column,
 * shaped as {@link PermissionSet}. Admins bypass it entirely (implicit full access).
 */

export type Role = "admin" | "leader" | "moderator" | "user";

export const ROLES: Role[] = ["admin", "leader", "moderator", "user"];

/** Display labels for each role. */
export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  leader: "Leader",
  moderator: "Moderator",
  user: "User",
};

/**
 * The gated navigation sections — the sidebar's Layer-1 groups (see lib/nav.ts,
 * which maps each to its label, route prefix and colour). Keys are permission keys.
 */
export type Section = "dashboard" | "supplyChain" | "marketOps" | "visual" | "others";

export const SECTIONS: Section[] = ["dashboard", "supplyChain", "marketOps", "visual", "others"];

/** Per-account access grants: arrays of item slug ids per section. */
export type PermissionSet = Record<Section, string[]>;

export const EMPTY_PERMISSIONS: PermissionSet = {
  dashboard: [],
  supplyChain: [],
  marketOps: [],
  visual: [],
  others: [],
};

/**
 * Pre-2026-10 section keys, before the nav was regrouped. Item ids didn't
 * change, only the section they live in, so a stored grant under an old key is
 * folded into its new section on read (see {@link toPermissionSet}).
 */
const LEGACY_SECTIONS: Record<string, Section> = {
  sales: "dashboard",
  automations: "marketOps",
  tools: "marketOps",
  configuration: "marketOps",
  communications: "others",
};

/** Admins, leaders and moderators can create users and reset user passwords. */
export function canManageUsers(role: Role): boolean {
  return role !== "user";
}

/**
 * Admins and leaders edit everything on /team/<username>: reporting lines, teams,
 * responsibilities, priority levels and skills.
 */
export function canManageProfiles(role: Role): boolean {
  return role === "admin" || role === "leader";
}

/** Only admins can promote/demote, delete accounts, and assign per-user access. */
export function canAdminister(role: Role): boolean {
  return role === "admin";
}

/**
 * Normalizes an unknown value (e.g. from a JWT claim or DB row) to a valid Role.
 * "manager" is the pre-rename spelling of "leader", still present in older session cookies.
 */
export function toRole(value: unknown): Role {
  if (value === "manager") return "leader";
  return value === "admin" || value === "leader" || value === "moderator" ? value : "user";
}

/** Admins are always allowed; otherwise the id must be in the granted set. */
export function isAllowed(
  role: Role,
  permissions: PermissionSet,
  section: Section,
  id: string
): boolean {
  return role === "admin" || permissions[section].includes(id);
}

/** Returns the subset of `items` the given user may access (admins: all). */
export function filterItems<T extends { id: string; ungated?: boolean }>(
  section: Section,
  items: T[],
  role: Role,
  permissions: PermissionSet
): T[] {
  if (role === "admin") return items;
  return items.filter((item) => item.ungated || permissions[section].includes(item.id));
}

/**
 * Coerces an arbitrary value (jsonb column, form payload) into a valid
 * PermissionSet, folding any legacy section keys into their new section.
 */
export function toPermissionSet(value: unknown): PermissionSet {
  const source = (value ?? {}) as Record<string, unknown>;
  const result: PermissionSet = {
    dashboard: [],
    supplyChain: [],
    marketOps: [],
    visual: [],
    others: [],
  };
  for (const [key, ids] of Object.entries(source)) {
    const section = (SECTIONS as string[]).includes(key)
      ? (key as Section)
      : LEGACY_SECTIONS[key];
    if (!section || !Array.isArray(ids)) continue;
    for (const id of ids) {
      if (typeof id === "string" && !result[section].includes(id)) result[section].push(id);
    }
  }
  return result;
}

// ── Page access levels (view-only vs edit) ───────────────────────────────────
//
// Every gated page resolves to one level per person, set by an admin from Manage Users →
// Manage access and stored in `staff.permissions` (see {@link StoredAccess}):
//  - "none": the page is hidden and its URL redirects to /dashboard.
//  - "view": the page opens read-only. Its server actions refuse writes.
//  - "edit": full access, the same as an access grant before levels existed.
// Admins always get "edit".

export type AccessLevel = "none" | "view" | "edit";

export const ACCESS_LEVELS: AccessLevel[] = ["none", "view", "edit"];


export function toAccessLevel(value: unknown, fallback: AccessLevel = "none"): AccessLevel {
  return value === "none" || value === "view" || value === "edit" ? value : fallback;
}

/**
 * A person's own grants as stored in `staff.permissions`: the section arrays list every page
 * they were granted (unchanged from before levels existed), and the optional `viewOnly` key
 * lists the subset that is read-only. Old rows without `viewOnly` are therefore all "edit".
 *
 *   { "marketOps": ["products", "ppc-top-up"], "viewOnly": { "marketOps": ["ppc-top-up"] } }
 */
export interface StoredAccess {
  granted: PermissionSet;
  viewOnly: PermissionSet;
}

export function toStoredAccess(value: unknown): StoredAccess {
  const source = (value ?? {}) as Record<string, unknown>;
  const granted = toPermissionSet(source);
  const viewOnlyRaw = toPermissionSet(source.viewOnly);
  // A view-only id only counts when it is also granted.
  const viewOnly = { ...EMPTY_PERMISSIONS };
  for (const section of SECTIONS) {
    viewOnly[section] = viewOnlyRaw[section].filter((id) => granted[section].includes(id));
  }
  return { granted, viewOnly };
}

/** The jsonb written back to `staff.permissions`. */
export function fromStoredAccess(access: StoredAccess): Record<string, unknown> {
  return { ...access.granted, viewOnly: access.viewOnly };
}

/** The person's own level for one page, before any role policy. */
export function personalLevel(access: StoredAccess, section: Section, id: string): AccessLevel {
  if (!access.granted[section].includes(id)) return "none";
  return access.viewOnly[section].includes(id) ? "view" : "edit";
}

/** Sets one page's personal level in a StoredAccess, returning a new object. */
export function withPersonalLevel(
  access: StoredAccess,
  section: Section,
  id: string,
  level: AccessLevel
): StoredAccess {
  const granted = access.granted[section].filter((x) => x !== id);
  const viewOnly = access.viewOnly[section].filter((x) => x !== id);
  if (level !== "none") granted.push(id);
  if (level === "view") viewOnly.push(id);
  return {
    granted: { ...access.granted, [section]: granted },
    viewOnly: { ...access.viewOnly, [section]: viewOnly },
  };
}

/** The effective level: the person's own grant. Admins always "edit". */
export function resolveAccessLevel(
  role: Role,
  access: StoredAccess,
  section: Section,
  id: string
): AccessLevel {
  return role === "admin" ? "edit" : personalLevel(access, section, id);
}

/** True when the person can change things on the page (admins always). */
export function canEditItem(
  role: Role,
  editable: PermissionSet,
  section: Section,
  id: string
): boolean {
  return role === "admin" || editable[section].includes(id);
}
