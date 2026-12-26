/**
 * A Sale Price plan on a listing that has no Amazon sale yet creates one: the
 * Python worker (LaLaGreen-Pricing-Change-Plans, `amazon_api.update_price`)
 * writes a new discounted_price starting the day of the first step and running
 * NEW_SALE_DAYS. Keep this number in step with NEW_SALE_DAYS there.
 *
 * Amazon only honours a sale below Your Price, so the worker refuses to create
 * one at or above it. These helpers let the portal warn and block up front.
 */
export const NEW_SALE_DAYS = 365;

/** True when a Sale Price plan for this listing would have to create a new sale. */
export function createsNewSale(
  priceType: string,
  pricing: { discountedPrice: number | null; ourPrice: number | null } | null | undefined
): boolean {
  return priceType === "sale_price" && !!pricing && pricing.discountedPrice === null && pricing.ourPrice !== null;
}

/** Why a new sale with this target can't work, or null when it can. */
export function newSaleTargetProblem(targetPrice: number, ourPrice: number | null): string | null {
  if (ourPrice === null) return "The listing has no Your Price to discount from";
  if (targetPrice >= ourPrice - 0.005) {
    return `A new sale must be below Your Price (${ourPrice.toFixed(2)})`;
  }
  return null;
}
