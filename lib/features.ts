/**
 * Feature switches for parts of the portal that are built but not ready for staff.
 * A disabled feature keeps its code but is hidden from the sidebar and 404s on direct visit.
 */

/** AI chat (`/chat`). Off while the assistant isn't working; set to `true` to bring it back. */
export const CHAT_ENABLED = false;

/**
 * Sponsored Brands Upload (`/market-ops/automations/sponsored-brands-upload`), retired in favour of
 * Ads Bulk Generator. Off = gone from the sidebar, dashboard, access editor and permission universe,
 * the page 404s and its API routes refuse. Its Library tables are still used by Ads Bulk Generator.
 */
export const SPONSORED_BRANDS_UPLOAD_ENABLED = false;
