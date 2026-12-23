import "server-only";
import type { TargetKey } from "@/lib/library/targets";
import type { LibraryAdapter } from "./shared";
import { productsAdapter } from "./products";
import { priceListAdapter } from "./price-list";
import { masterListAdapter } from "./master-list";
import { priceChangePlansAdapter } from "./price-change-plans";
import { fbaTrueDimsAdapter } from "./fba-true-dims";
import { ppcDailyCapAdapter } from "./ppc-daily-cap";
import { sourcingProductsAdapter } from "./sourcing-products";
import { listingNotesAdapter } from "./listing-notes";

export type { LibraryAdapter, AdapterOptions, AdapterPlan, Snapshot } from "./shared";

/** One adapter per data page in lib/library/targets.ts. */
export const LIBRARY_ADAPTERS: Record<TargetKey, LibraryAdapter> = {
  products: productsAdapter,
  "price-list": priceListAdapter,
  "master-list": masterListAdapter,
  "price-change-plans": priceChangePlansAdapter,
  "fba-true-dims": fbaTrueDimsAdapter,
  "ppc-daily-cap": ppcDailyCapAdapter,
  "sourcing-products": sourcingProductsAdapter,
  "listing-notes": listingNotesAdapter,
};
