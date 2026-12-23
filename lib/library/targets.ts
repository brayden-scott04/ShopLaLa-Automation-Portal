// The data pages the Central Library can update, one entry each. Plain module (client + server).
// Each has an adapter in lib/library/adapters/<key>.ts that previews, applies and backs up an
// upload. Page names and the "What this updates" text are i18n keys:
//   library.targets.<key>.name / library.targets.<key>.updates
import type { Section } from "@/lib/roles";
import type { LibraryDepartment } from "@/lib/library/constants";

export const TARGET_KEYS = [
  "products",
  "price-list",
  "master-list",
  "price-change-plans",
  "fba-true-dims",
  "ppc-daily-cap",
  "sourcing-products",
  "listing-notes",
] as const;
export type TargetKey = (typeof TARGET_KEYS)[number];

export interface LibraryTarget {
  key: TargetKey;
  department: LibraryDepartment;
  /** The nav item the upload changes (permission section + id). */
  section: Section;
  itemId: string;
  href: string;
  /** "Download template" link (needs view access to the page). Null = start from the Export instead. */
  templateHref: string | null;
  /** "Export current data" link, when the page has one served by the portal. */
  exportHref: string | null;
  /**
   * Restoring a backup removes rows added since it was taken. False where the page's import only
   * adds and updates, so a restore puts old values back but keeps rows added later.
   */
  restoreRemovesRows: boolean;
}

export const LIBRARY_TARGETS: Record<TargetKey, LibraryTarget> = {
  products: {
    key: "products",
    department: "marketOps",
    section: "marketOps",
    itemId: "products",
    href: "/market-ops/products",
    templateHref: "/api/import-templates/products",
    exportHref: "/api/exports/products",
    restoreRemovesRows: true,
  },
  "price-list": {
    key: "price-list",
    department: "marketOps",
    section: "marketOps",
    itemId: "price-list",
    href: "/market-ops/price-list",
    templateHref: "/api/price-list/template",
    exportHref: "/api/exports/price-list",
    restoreRemovesRows: true,
  },
  "master-list": {
    key: "master-list",
    department: "marketOps",
    section: "marketOps",
    itemId: "master-list",
    href: "/market-ops/master-list",
    templateHref: "/api/import-templates/master-list",
    exportHref: "/api/exports/master-list",
    restoreRemovesRows: true,
  },
  "price-change-plans": {
    key: "price-change-plans",
    department: "marketOps",
    section: "marketOps",
    itemId: "price-change-plans",
    href: "/market-ops/automations/price-change-plans",
    templateHref: null,
    exportHref: "/api/exports/price-change-plans",
    restoreRemovesRows: false,
  },
  "fba-true-dims": {
    key: "fba-true-dims",
    department: "marketOps",
    section: "marketOps",
    itemId: "fba-fee-tracker",
    href: "/market-ops/automations/fba-fee-tracker",
    templateHref: "/api/import-templates/fba-true-dims",
    exportHref: "/api/exports/fba-true-dims",
    restoreRemovesRows: false,
  },
  "ppc-daily-cap": {
    key: "ppc-daily-cap",
    department: "marketOps",
    section: "marketOps",
    itemId: "ppc-top-up",
    href: "/market-ops/automations/ppc-top-up",
    templateHref: "/api/import-templates/ppc-daily-cap",
    exportHref: null,
    restoreRemovesRows: true,
  },
  "sourcing-products": {
    key: "sourcing-products",
    department: "supplyChain",
    section: "supplyChain",
    itemId: "sourcing",
    href: "/supply-chain/sourcing",
    templateHref: "/api/sourcing/template",
    exportHref: "/api/exports/sourcing",
    restoreRemovesRows: true,
  },
  "listing-notes": {
    key: "listing-notes",
    department: "visual",
    section: "visual",
    itemId: "listing-score",
    href: "/visual/listing-score",
    templateHref: "/api/import-templates/listing-notes",
    exportHref: null,
    restoreRemovesRows: false,
  },
};

export function isTargetKey(value: unknown): value is TargetKey {
  return typeof value === "string" && (TARGET_KEYS as readonly string[]).includes(value);
}

export function targetsForDepartment(department: LibraryDepartment): LibraryTarget[] {
  return TARGET_KEYS.map((k) => LIBRARY_TARGETS[k]).filter((t) => t.department === department);
}

/** The data page at a URL, if it's one the Library updates. */
export function targetForPath(path: string): LibraryTarget | null {
  return TARGET_KEYS.map((k) => LIBRARY_TARGETS[k]).find((t) => t.href === path) ?? null;
}
