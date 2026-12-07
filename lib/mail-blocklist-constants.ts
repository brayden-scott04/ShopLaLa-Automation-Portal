// Company Inbox blocklist: types and helpers shared by the page and the server.
// Plain module (not "use server") so the client can import it safely.

export const BLOCK_NOTE_MAX = 500;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Our own mailboxes (the labels in lib/actions/mail.ts) can never be blocked. */
export const OWN_MAILBOXES = ["info@lalagreen.com", "cs_shoplala@yahoo.com"];

/**
 * Shared relay senders that carry many different customers' mail (Shopify's contact form
 * sends every enquiry From mailer@shopify.com). Deleting one never blocks the relay itself:
 * the customer is blocked through Reply-To instead, or nothing is.
 */
export const RELAY_SENDER_RE = /@(?:[a-z0-9-]+\.)*shopify\.com$/i;

export type BlockSource = "auto_delete" | "manual";

export interface BlockedSender {
  id: string;
  address: string;
  note: string;
  source: BlockSource;
  sourceAccount: string | null;
  sourceSubject: string | null;
  addedBy: string | null;
  createdAt: string;
  blockedSince: string;
  blockedCount: number;
  lastBlockedAt: string | null;
}

/** "Jane <JANE@x.com>" / " jane@x.com " → "jane@x.com"; null when it isn't an email address. */
export function normalizeBlockAddress(raw: string): string | null {
  const trimmed = raw.trim();
  const angle = trimmed.match(/<([^<>]+)>/);
  const address = (angle ? angle[1] : trimmed).trim().toLowerCase();
  return EMAIL_RE.test(address) && address.length <= 320 ? address : null;
}
