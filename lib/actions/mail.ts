"use server";

import { randomUUID } from "node:crypto";
import { ImapFlow, type FetchMessageObject, type MessageStructureObject } from "imapflow";
import { simpleParser, type AddressObject, type ParsedMail } from "mailparser";
import nodemailer from "nodemailer";
import MailComposer from "nodemailer/lib/mail-composer";
import { emailHtmlToText, sanitizeEmailHtml, textToEmailHtml } from "@/lib/mail-html";
import { getSession } from "@/lib/session";
import { getMyPermissions, requireItemEdit } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { autoBlockSender, loadBlockMap, recordBlockedHits, unblockAddresses } from "@/lib/mail-blocklist";
import { OWN_MAILBOXES, RELAY_SENDER_RE } from "@/lib/mail-blocklist-constants";

const TITAN_HOST = "imap.secureserver.net";
const TITAN_PORT = 993;
const TITAN_SMTP_HOST = "smtpout.secureserver.net";
const TITAN_SMTP_PORT = 465;
const LIST_LIMIT = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Bounds how far back thread correlation (Message-ID/In-Reply-To matching) and
// the "replied" badge scan look, in each of INBOX/Sent. Envelope-only, but every
// extra envelope is still transferred on each thread open, so keep it modest.
const THREAD_SCAN_LIMIT = 100;
const MAX_THREAD_ITEMS = 100;

export type MailAccountId = "titan" | "yahoo";
/** Which folder the inbox page is browsing. */
export type MailFolder = "inbox" | "trash";

interface MailAccountConfig {
  id: MailAccountId;
  /** Short name for error text — preserves the Titan path's existing exact wording. */
  name: string;
  /** Full email address — shown in the UI account toggle. */
  label: string;
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  userEnvVar: string;
  passEnvVar: string;
  /**
   * True if this provider's SMTP server itself saves a copy of outgoing mail to
   * Sent (as Yahoo's does, being tied to its own webmail — any authenticated
   * send gets auto-saved server-side, regardless of client). When true, we must
   * NOT also append our own copy, or the same reply ends up duplicated in Sent
   * (and therefore duplicated in the reconstructed thread).
   */
  autoSavesSent: boolean;
}

const MAIL_ACCOUNTS: Record<MailAccountId, MailAccountConfig> = {
  titan: {
    id: "titan",
    name: "Titan",
    label: "info@lalagreen.com",
    imapHost: TITAN_HOST,
    imapPort: TITAN_PORT,
    smtpHost: TITAN_SMTP_HOST,
    smtpPort: TITAN_SMTP_PORT,
    userEnvVar: "TITAN_IMAP_USER",
    passEnvVar: "TITAN_IMAP_PASSWORD",
    autoSavesSent: false,
  },
  yahoo: {
    id: "yahoo",
    name: "Yahoo",
    label: "cs_shoplala@yahoo.com",
    imapHost: "imap.mail.yahoo.com",
    imapPort: 993,
    smtpHost: "smtp.mail.yahoo.com",
    smtpPort: 465,
    userEnvVar: "YAHOO_IMAP_USER",
    passEnvVar: "YAHOO_IMAP_PASSWORD",
    autoSavesSent: true,
  },
};

const MAIL_ACCOUNT_ORDER: MailAccountId[] = ["titan", "yahoo"];

export interface MailListItem {
  uid: number;
  from: string;
  fromAddress: string;
  subject: string;
  date: string;
  seen: boolean;
  /**
   * True if a direct reply to this message was found in the Sent folder. Always
   * false from the list action — filled in afterwards by getTitanRepliedUids /
   * getYahooRepliedUids so the list never waits on the Sent scan.
   */
  replied: boolean;
  messageId: string | null;
}

export interface MailAddress {
  name: string;
  address: string;
}

export interface MailDetail {
  uid: number;
  from: string;
  fromAddress: string;
  /**
   * Where a reply should go: the Reply-To header when the message has one
   * (relay senders like Shopify's contact form send From mailer@shopify.com
   * with the customer in Reply-To), otherwise `fromAddress`.
   */
  replyAddress: string;
  to: MailAddress[];
  cc: MailAddress[];
  subject: string;
  date: string;
  text: string;
  messageId: string | null;
  inReplyTo: string | null;
  references: string[];
  /** Pictures in the message (attached or inline), served by GET /api/mail/image. */
  images: MailImage[];
}

export interface MailImage {
  url: string;
  filename: string;
  contentType: string;
  /** Encoded size from BODYSTRUCTURE (roughly 4/3 of the file), when the server reports it. */
  size: number | null;
}

export type MailComposeMode = "reply" | "replyAll" | "forward";

export interface SendMailInput {
  uid: number;
  mode: MailComposeMode;
  body: string;
  /**
   * Optional rich-text version of `body` from the inline composer. Sanitized
   * server-side (lib/mail-html.ts); when present the mail goes out as
   * multipart/alternative with `body` as the plain-text part.
   */
  html?: string;
  /** Forward only — required. Ignored for reply/replyAll (computed server-side). */
  to?: string[];
  /** Forward only, optional. */
  cc?: string[];
}

/**
 * One message in a reconstructed conversation. A superset of MailDetail so a
 * ThreadItem can be passed anywhere a MailDetail is expected (e.g. ComposeDialog).
 */
export interface ThreadItem extends MailDetail {
  folder: "inbox" | "sent";
  outgoing: boolean;
  isAnchor: boolean;
}

interface ThreadNode {
  uid: number;
  folder: "inbox" | "sent";
  messageId: string | null;
  inReplyTo: string | null;
  date: string;
}

/**
 * Emails are rendered as plain text only (never dangerouslySetInnerHTML) since
 * message HTML is attacker-controlled input. When a message has no text/plain
 * part, fall back to a crude tag-strip of the HTML — safe because it still
 * renders as an escaped text node, never as markup. Outgoing replies/forwards
 * may carry sanitized HTML from the inline rich-text composer (see
 * lib/mail-html.ts), but that HTML is only sent, never rendered here.
 */
function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractText(parsed: ParsedMail): string {
  return parsed.text || (typeof parsed.html === "string" ? htmlToPlainText(parsed.html) : "");
}

function flattenAddresses(addr: AddressObject | AddressObject[] | undefined): MailAddress[] {
  if (!addr) return [];
  const objects = Array.isArray(addr) ? addr : [addr];
  const out: MailAddress[] = [];
  for (const obj of objects) {
    for (const entry of obj.value) {
      if (entry.address) out.push({ name: entry.name || entry.address, address: entry.address });
    }
  }
  return out;
}

function referencesOf(parsed: ParsedMail): string[] {
  if (Array.isArray(parsed.references)) return parsed.references;
  return parsed.references ? [parsed.references] : [];
}

/** Account-generic auth/client helpers. */
function mailAuthFor(accountId: MailAccountId): { user: string; pass: string } | null {
  const config = MAIL_ACCOUNTS[accountId];
  const user = process.env[config.userEnvVar];
  const pass = process.env[config.passEnvVar];
  if (!user || !pass) return null;
  return { user, pass };
}

function mailClientFor(accountId: MailAccountId): ImapFlow | null {
  const auth = mailAuthFor(accountId);
  if (!auth) return null;

  const config = MAIL_ACCOUNTS[accountId];
  return new ImapFlow({
    host: config.imapHost,
    port: config.imapPort,
    secure: true,
    auth,
    logger: false,
  });
}

// Long-lived IMAP connections, reused across requests instead of a fresh
// connect/login/logout per action. Measured on Yahoo: login ~5 s and each
// switch of the selected mailbox (INBOX <-> Sent) ~1.7 s, versus under 1 s to
// fetch 30 envelopes — so setup, not work, was most of every click. Each
// account therefore keeps a connection per folder it touches: one that only
// ever uses INBOX, one for Sent and (opened lazily, only once someone browses
// or restores from Trash) one for Trash, so no request pays for a mailbox
// switch and INBOX/Sent work can run in parallel. Kept on globalThis so dev hot-reloads
// don't strand old connections; imapflow's mailbox locks serialize concurrent
// users of one connection.
export type MailRole = "inbox" | "sent" | "trash";
type PoolKey = `${MailAccountId}:${MailRole}`;

const poolSymbol = Symbol.for("portal.mailClientPool");
const clientPool: Map<PoolKey, Promise<ImapFlow>> =
  ((globalThis as Record<symbol, unknown>)[poolSymbol] as Map<PoolKey, Promise<ImapFlow>>) ??
  ((globalThis as Record<symbol, unknown>)[poolSymbol] = new Map<PoolKey, Promise<ImapFlow>>());

function dropPooled(key: PoolKey, entry: Promise<ImapFlow>) {
  if (clientPool.get(key) === entry) clientPool.delete(key);
}

async function pooledClient(accountId: MailAccountId, role: MailRole): Promise<ImapFlow> {
  const key: PoolKey = `${accountId}:${role}`;
  const existing = clientPool.get(key);
  if (existing) {
    const client = await existing.catch(() => null);
    if (client?.usable) return client;
    dropPooled(key, existing);
  }

  const client = mailClientFor(accountId);
  if (!client) throw new Error(`${MAIL_ACCOUNTS[accountId].name} email is not configured`);

  const entry = client.connect().then(() => client);
  clientPool.set(key, entry);
  // Without an 'error' listener a dropped socket would crash the server process.
  client.on("error", () => dropPooled(key, entry));
  client.on("close", () => dropPooled(key, entry));
  entry.catch(() => dropPooled(key, entry));
  return entry;
}

/**
 * Runs `fn` on the account's pooled connection for `role` ("inbox" for INBOX
 * work, "sent" for anything touching the Sent folder). If the connection turns
 * out to have died (server idle timeout, a frozen serverless instance),
 * reconnects and retries once — so only pass read-only or idempotent work,
 * never an SMTP send.
 */
async function withMailClient<T>(
  accountId: MailAccountId,
  role: MailRole,
  fn: (client: ImapFlow) => Promise<T>
): Promise<T> {
  const client = await pooledClient(accountId, role);
  try {
    return await fn(client);
  } catch (err) {
    if (client.usable) throw err;
    return fn(await pooledClient(accountId, role));
  }
}

/** The parts of a message every consumer reads — see fetchMessages. */
interface LoadedMessage {
  from: MailAddress | null;
  /** First Reply-To address, if the message carries one. */
  replyTo: MailAddress | null;
  to: MailAddress[];
  cc: MailAddress[];
  subject: string;
  date: Date | null;
  messageId: string | null;
  inReplyTo: string | null;
  references: string[];
  text: string;
  images: ImagePart[];
}

/** An image body part, located from BODYSTRUCTURE; its bytes are only downloaded when viewed. */
interface ImagePart {
  part: string;
  filename: string;
  contentType: string;
  size: number | null;
}

const CRLF = Buffer.from("\r\n");

/** The body part to render: the first inline text/plain part, else the first inline text/html. */
function findTextPart(root: MessageStructureObject): MessageStructureObject | null {
  const candidates: MessageStructureObject[] = [];
  const walk = (node: MessageStructureObject) => {
    if (node.childNodes?.length) {
      node.childNodes.forEach(walk);
      return;
    }
    if (node.disposition === "attachment") return;
    if (node.type === "text/plain" || node.type === "text/html") candidates.push(node);
  };
  walk(root);
  return (
    candidates.find((n) => n.type === "text/plain") ??
    candidates.find((n) => n.type === "text/html") ??
    null
  );
}

const IMAGE_EXT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  bmp: "image/bmp",
};
// Encoded size (BODYSTRUCTURE). Below this an "image" is a tracking pixel, spacer or
// newsletter icon (one promo here carried ~60 of them at ~1.5 KB), not a picture anyone sent.
const MIN_IMAGE_BYTES = 4096;

function partFilename(node: MessageStructureObject): string {
  return node.dispositionParameters?.filename || node.parameters?.name || "";
}

/**
 * The image type to serve a part as, or null if it isn't a picture we display. Phones often
 * attach photos as application/octet-stream, so those count when the file name says image.
 * SVG is excluded: it can carry script, and we serve these from our own origin.
 */
function imageTypeOf(node: MessageStructureObject): string | null {
  const type = node.type.toLowerCase();
  if (type.includes("svg")) return null;
  if (type.startsWith("image/")) return type;
  if (type === "application/octet-stream") {
    const ext = partFilename(node).split(".").pop()?.toLowerCase() ?? "";
    return IMAGE_EXT_TYPES[ext] ?? null;
  }
  return null;
}

/** Every picture in a message, attached or inline, in MIME order. */
function findImageParts(root: MessageStructureObject): ImagePart[] {
  const out: ImagePart[] = [];
  const walk = (node: MessageStructureObject) => {
    if (node.childNodes?.length) {
      node.childNodes.forEach(walk);
      return;
    }
    const contentType = imageTypeOf(node);
    if (!contentType) return;
    if (node.size != null && node.size < MIN_IMAGE_BYTES) return;
    // A message that is nothing but an image has no part number on its root; IMAP calls it 1.
    const part = node.part ?? "1";
    out.push({
      part,
      filename: partFilename(node) || `image-${part}.${contentType.split("/")[1] ?? "img"}`,
      contentType,
      size: node.size ?? null,
    });
  };
  walk(root);
  return out;
}

/**
 * Finds the image part `part` in a message's BODYSTRUCTURE — the image route only
 * ever serves parts that are pictures, never HTML or other content.
 */
function imagePartAt(root: MessageStructureObject, part: string): ImagePart | null {
  return findImageParts(root).find((p) => p.part === part) ?? null;
}

/**
 * Loads messages by UID from the currently locked mailbox WITHOUT downloading
 * attachments: one batched fetch for headers + BODYSTRUCTURE, then only each
 * message's text part (plus that part's MIME headers, so mailparser can still
 * handle charset / transfer-encoding / HTML-to-text exactly as before).
 * Single-part messages have no attachments to skip, so those fetch their
 * (small) full source when they're text, or just headers otherwise.
 */
async function fetchMessages(client: ImapFlow, uids: number[]): Promise<Map<number, LoadedMessage>> {
  const out = new Map<number, LoadedMessage>();
  if (uids.length === 0) return out;

  const metas: {
    uid: number;
    headers: Buffer;
    part: string | null;
    wholeSource: boolean;
    images: ImagePart[];
  }[] = [];
  for await (const msg of client.fetch(
    uids.join(","),
    { uid: true, headers: true, bodyStructure: true },
    { uid: true }
  )) {
    const root = msg.bodyStructure;
    const singlePart = !!root && !root.childNodes?.length;
    metas.push({
      uid: msg.uid,
      headers: msg.headers ?? Buffer.alloc(0),
      part: root && !singlePart ? (findTextPart(root)?.part ?? null) : null,
      wholeSource: singlePart && root.type.startsWith("text/"),
      images: root ? findImageParts(root) : [],
    });
  }

  // Body entities to hand to mailparser, keyed by UID. Messages sharing a part
  // number (usually "1" or "1.1") are fetched together in one round trip.
  const bodies = new Map<number, Buffer>();
  const byPart = new Map<string, number[]>();
  const sourceUids: number[] = [];
  for (const m of metas) {
    if (m.wholeSource) sourceUids.push(m.uid);
    else if (m.part) byPart.set(m.part, [...(byPart.get(m.part) ?? []), m.uid]);
  }

  for (const [part, group] of byPart) {
    try {
      for await (const msg of client.fetch(
        group.join(","),
        { uid: true, bodyParts: [`${part}.mime`, part] },
        { uid: true }
      )) {
        const mime = msg.bodyParts?.get(`${part}.mime`);
        const body = msg.bodyParts?.get(part);
        if (mime && body) {
          // BODY[n.MIME] normally ends with the header/body blank line already.
          const sep = mime.subarray(-4).toString() === "\r\n\r\n" ? Buffer.alloc(0) : CRLF;
          bodies.set(msg.uid, Buffer.concat([mime, sep, body]));
        }
      }
    } catch {
      // Server rejected the part fetch — the fallback below covers these UIDs.
    }
    // Anything the part fetch didn't return falls back to the full source, so
    // the worst case is the old (slower) behaviour, never a missing body.
    for (const uid of group) if (!bodies.has(uid)) sourceUids.push(uid);
  }

  if (sourceUids.length > 0) {
    for await (const msg of client.fetch(sourceUids.join(","), { uid: true, source: true }, { uid: true })) {
      if (msg.source) bodies.set(msg.uid, msg.source);
    }
  }

  for (const m of metas) {
    const head = await simpleParser(Buffer.concat([m.headers, CRLF]));
    const body = bodies.get(m.uid);
    let text = "";
    if (body) {
      const parsedBody = await simpleParser(body);
      // A lone HTML part gets mailparser's own HTML-to-text (which keeps link
      // URLs etc.); use the same converter a full-message parse falls back to,
      // so the text matches what the inbox showed before.
      text =
        !sourceUids.includes(m.uid) && typeof parsedBody.html === "string"
          ? htmlToPlainText(parsedBody.html)
          : extractText(parsedBody);
    }
    const from = head.from?.value?.[0];
    const replyTo = flattenAddresses(head.replyTo).find((a) => EMAIL_RE.test(a.address)) ?? null;
    out.set(m.uid, {
      from: from?.address ? { name: from.name || from.address, address: from.address } : null,
      replyTo: replyTo ?? shopifyCustomerAddress(from?.address, text),
      to: flattenAddresses(head.to),
      cc: flattenAddresses(head.cc),
      subject: head.subject || "(no subject)",
      date: head.date ?? null,
      messageId: head.messageId ?? null,
      inReplyTo: head.inReplyTo ?? null,
      references: referencesOf(head),
      text,
      images: m.images,
    });
  }

  return out;
}

// A message's content never changes for a given UID, so loaded messages are
// kept (bounded) — opening an email and then its conversation, or re-opening
// it later, doesn't download the same body twice.
const MESSAGE_CACHE_MAX = 500;
const messageCache = new Map<string, LoadedMessage>();

/** fetchMessages, reusing already-loaded messages; call while holding that folder's lock. */
async function cachedFetchMessages(
  client: ImapFlow,
  accountId: MailAccountId,
  role: MailRole,
  uids: number[]
): Promise<Map<number, LoadedMessage>> {
  const out = new Map<number, LoadedMessage>();
  const missing: number[] = [];
  for (const uid of uids) {
    const hit = messageCache.get(`${accountId}:${role}:${uid}`);
    if (hit) out.set(uid, hit);
    else missing.push(uid);
  }
  for (const [uid, msg] of await fetchMessages(client, missing)) {
    out.set(uid, msg);
    messageCache.set(`${accountId}:${role}:${uid}`, msg);
  }
  // Evict oldest entries (Map keeps insertion order).
  for (const key of messageCache.keys()) {
    if (messageCache.size <= MESSAGE_CACHE_MAX) break;
    messageCache.delete(key);
  }
  return out;
}

/**
 * Fallback for Shopify notifications that arrive without a Reply-To: the
 * contact form's body lists the customer as an "Email: x@y" line.
 */
function shopifyCustomerAddress(fromAddress: string | undefined, text: string): MailAddress | null {
  if (!fromAddress || !/@shopify\.com$/i.test(fromAddress)) return null;
  const match = text.match(/^\s*E-?mail\s*:\s*<?([^\s<>]+@[^\s<>]+\.[^\s<>]+?)>?\s*$/im);
  return match ? { name: match[1], address: match[1] } : null;
}

/** The address a reply goes to: Reply-To when present, else From. */
function replyTargetOf(msg: LoadedMessage): MailAddress | null {
  return msg.replyTo ?? msg.from;
}

function toMailDetail(uid: number, msg: LoadedMessage, accountId: MailAccountId, role: MailRole): MailDetail {
  return {
    uid,
    from: msg.from?.name || msg.from?.address || "Unknown",
    fromAddress: msg.from?.address ?? "",
    replyAddress: replyTargetOf(msg)?.address ?? "",
    to: msg.to,
    cc: msg.cc,
    subject: msg.subject,
    date: (msg.date ?? new Date()).toISOString(),
    text: msg.text,
    messageId: msg.messageId,
    inReplyTo: msg.inReplyTo,
    references: msg.references,
    // `?? []`: entries cached before images were tracked (dev hot reload) have none.
    images: (msg.images ?? []).map((img) => ({
      url: `/api/mail/image?${new URLSearchParams({ account: accountId, folder: role, uid: String(uid), part: img.part })}`,
      filename: img.filename,
      contentType: img.contentType,
      size: img.size,
    })),
  };
}

/**
 * Envelope-only fetch of the most recent `limit` messages in whichever mailbox
 * is currently locked/selected on `client`. Used for thread correlation and the
 * "replied" badge scan — cheap (no bodies), bounded, never fetches full messages.
 */
async function scanRecentEnvelopes(client: ImapFlow, limit: number): Promise<FetchMessageObject[]> {
  const total = client.mailbox && typeof client.mailbox !== "boolean" ? client.mailbox.exists : 0;
  if (total === 0) return [];

  const start = Math.max(1, total - limit + 1);
  const out: FetchMessageObject[] = [];
  for await (const msg of client.fetch(`${start}:${total}`, { envelope: true })) {
    out.push(msg);
  }
  return out;
}

// The Sent folder's path never changes in practice, so remember it per account
// for the life of the server instance instead of LISTing every mailbox per call.
const sentPathCache = new Map<MailAccountId, string>();

// Recent-envelope scans (the thread correlation window and the "replied"
// badge) are the slowest part of opening an email, and barely change between
// clicks, so they're cached briefly per account + folder. A list refresh drops
// the INBOX scan and sending a reply drops the Sent scan, so new mail and just-
// sent replies still show up.
const SCAN_TTL_MS = 2 * 60 * 1000;
const scanCache = new Map<`${MailAccountId}:${MailRole}`, { at: number; msgs: FetchMessageObject[] }>();

/** scanRecentEnvelopes with the cache above; call while holding that folder's lock. */
async function cachedRecentEnvelopes(
  client: ImapFlow,
  accountId: MailAccountId,
  role: MailRole
): Promise<FetchMessageObject[]> {
  const key = `${accountId}:${role}` as const;
  const hit = scanCache.get(key);
  if (hit && Date.now() - hit.at < SCAN_TTL_MS) return hit.msgs;
  const msgs = await scanRecentEnvelopes(client, THREAD_SCAN_LIMIT);
  scanCache.set(key, { at: Date.now(), msgs });
  return msgs;
}

async function findSentMailbox(client: ImapFlow, accountId: MailAccountId): Promise<string | null> {
  const cached = sentPathCache.get(accountId);
  if (cached) return cached;

  const mailboxes = await client.list();
  const bySpecialUse = mailboxes.find((mb) => mb.specialUse === "\\Sent");
  const byName = mailboxes.find((mb) => /^sent( items| mail)?$/i.test(mb.name));
  const path = bySpecialUse?.path ?? byName?.path ?? null;
  if (path) sentPathCache.set(accountId, path);
  return path;
}

function encodeHeaderText(value: string): string {
  if (/^[\x20-\x7e]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf-8").toString("base64")}?=`;
}

/**
 * Hand-built RFC 5322 message for the Sent-folder copy — deliberately avoids
 * nodemailer's internal mail-composer module, which ships no type declarations.
 * Plain text only, so a minimal MIME structure is sufficient (no attachments/HTML).
 */
function buildRawMessage(opts: {
  from: string;
  to: string[];
  cc: string[];
  subject: string;
  text: string;
  messageId: string;
  inReplyTo?: string;
  references?: string[];
}): Buffer {
  const headers = [
    `Message-ID: ${opts.messageId}`,
    `Date: ${new Date().toUTCString()}`,
    `From: ${opts.from}`,
    `To: ${opts.to.join(", ")}`,
  ];
  if (opts.cc.length) headers.push(`Cc: ${opts.cc.join(", ")}`);
  headers.push(`Subject: ${encodeHeaderText(opts.subject)}`);
  if (opts.inReplyTo) headers.push(`In-Reply-To: ${opts.inReplyTo}`);
  if (opts.references?.length) headers.push(`References: ${opts.references.join(" ")}`);
  headers.push("MIME-Version: 1.0");
  headers.push("Content-Type: text/plain; charset=UTF-8");
  headers.push("Content-Transfer-Encoding: base64");

  const bodyBase64 = Buffer.from(opts.text, "utf-8")
    .toString("base64")
    .replace(/(.{76})/g, "$1\r\n");

  return Buffer.from(`${headers.join("\r\n")}\r\n\r\n${bodyBase64}\r\n`, "utf-8");
}

function dedupeAddresses(addresses: string[], exclude: string): string[] {
  const excludeLower = exclude.toLowerCase();
  const seen = new Set<string>();
  const out: string[] = [];
  for (const addr of addresses) {
    if (!addr) continue;
    const lower = addr.toLowerCase();
    if (lower === excludeLower || seen.has(lower)) continue;
    seen.add(lower);
    out.push(addr);
  }
  return out;
}

function parseAddressList(raw: string[] | undefined): string[] {
  return (raw ?? []).map((a) => a.trim()).filter(Boolean);
}

/**
 * imapflow reports a rejected login as a bare "Command failed"; say which
 * credentials to check instead.
 */
function connectionErrorMessage(err: unknown, accountId: MailAccountId): string {
  const config = MAIL_ACCOUNTS[accountId];
  if ((err as { authenticationFailed?: boolean })?.authenticationFailed) {
    return `${config.name} login failed — check ${config.userEnvVar} / ${config.passEnvVar} (for Yahoo, use an app password).`;
  }
  return err instanceof Error ? err.message : `Failed to connect to ${config.name} mailbox`;
}

// Like the Sent path, the Trash path is stable per account.
const trashPathCache = new Map<MailAccountId, string>();

async function findTrashMailbox(client: ImapFlow, accountId: MailAccountId): Promise<string | null> {
  const cached = trashPathCache.get(accountId);
  if (cached) return cached;

  const mailboxes = await client.list();
  const bySpecialUse = mailboxes.find((mb) => mb.specialUse === "\\Trash");
  const byName = mailboxes.find((mb) => /^(trash|bin|deleted( items| messages)?)$/i.test(mb.name));
  const path = bySpecialUse?.path ?? byName?.path ?? null;
  if (path) trashPathCache.set(accountId, path);
  return path;
}

/** The mailbox path behind a MailFolder; null when the account has no Trash folder. */
async function folderPath(client: ImapFlow, accountId: MailAccountId, folder: MailFolder): Promise<string | null> {
  return folder === "inbox" ? "INBOX" : findTrashMailbox(client, accountId);
}

/**
 * Send / trash / restore change the mailbox, so they re-check the page's access
 * (server actions are callable on their own) and need edit, not just view, access.
 */
async function requireInboxAccess(): Promise<string | null> {
  const session = await getSession();
  if (!session) return "Unauthorized";
  return requireItemEdit("others", "company-inbox");
}

/** Lowercased From + Reply-To addresses of an envelope: what the blocklist is matched against. */
function envelopeSenders(msg: FetchMessageObject): string[] {
  const out = new Set<string>();
  for (const a of [...(msg.envelope?.from ?? []), ...(msg.envelope?.replyTo ?? [])]) {
    if (a.address) out.add(a.address.toLowerCase());
  }
  return [...out];
}

/**
 * The address a delete adds to the blocklist: whoever a reply would go to (Reply-To, the
 * Shopify form's customer, else From). Null when that is one of our own mailboxes or a
 * shared relay like mailer@shopify.com, which would block every customer behind it.
 */
function blockTargetOf(accountId: MailAccountId, msg: LoadedMessage | undefined, head: FetchMessageObject): string | null {
  const replyTo = head.envelope?.replyTo?.[0]?.address;
  const from = head.envelope?.from?.[0]?.address;
  const raw = (msg ? replyTargetOf(msg)?.address : null) ?? replyTo ?? from;
  if (!raw) return null;
  const address = raw.toLowerCase();
  const own = [...OWN_MAILBOXES, mailAuthFor(accountId)?.user.toLowerCase()];
  if (own.includes(address) || RELAY_SENDER_RE.test(address)) return null;
  return address;
}

async function listMailEmailsImpl(
  accountId: MailAccountId,
  folder: MailFolder
): Promise<{
  data: MailListItem[] | null;
  error: string | null;
  /** How many new emails from blocked senders this load moved to Trash. */
  autoTrashed?: number;
}> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const config = MAIL_ACCOUNTS[accountId];
  if (!mailAuthFor(accountId)) return { data: null, error: `${config.name} email is not configured` };

  // Blocked senders (lib/mail-blocklist.ts), fetched alongside the IMAP work. Empty on any
  // failure, so a database problem never hides or moves mail.
  const blockMapPromise = folder === "inbox" ? loadBlockMap().catch(() => new Map<string, Date>()) : null;

  if (folder === "inbox") {
    // A (re)loaded list means "show me what's new" — drop the cached INBOX scan.
    scanCache.delete(`${accountId}:inbox`);
    // Log in the Sent connection in the background now, so the "replied" badge
    // scan that follows doesn't pay for a second ~5 s login on its own.
    pooledClient(accountId, "sent").catch(() => {});
  }

  try {
    const blockMap = blockMapPromise ? await blockMapPromise : new Map<string, Date>();
    return await withMailClient(accountId, folder, async (client) => {
      let items: MailListItem[] = [];
      const path = await folderPath(client, accountId, folder);
      if (!path) return { data: null, error: `No Trash folder found in the ${config.name} mailbox` };
      // Only needed when there is something to sweep; findTrashMailbox caches the path.
      const trashPath = blockMap.size > 0 ? await findTrashMailbox(client, accountId).catch(() => null) : null;
      // Blocked mail found in this load: UID → the blocklist address it matched.
      const blocked = new Map<number, string>();
      let autoTrashed = 0;
      const lock = await client.getMailboxLock(path);
      try {
        const total = client.mailbox && typeof client.mailbox !== "boolean" ? client.mailbox.exists : 0;
        if (total > 0) {
          const start = Math.max(1, total - LIST_LIMIT + 1);

          for await (const msg of client.fetch(`${start}:${total}`, {
            envelope: true,
            flags: true,
            internalDate: true,
          })) {
            if (trashPath) {
              // Arrival time, not the sender's Date header, so a back-dated email can't slip by.
              const arrived = msg.internalDate ? new Date(msg.internalDate).getTime() : 0;
              const hit = envelopeSenders(msg).find((a) => {
                const since = blockMap.get(a);
                return since !== undefined && arrived > since.getTime();
              });
              if (hit) blocked.set(msg.uid, hit);
            }
            const from = msg.envelope?.from?.[0];
            items.push({
              uid: msg.uid,
              from: from?.name || from?.address || "Unknown",
              fromAddress: from?.address ?? "",
              subject: msg.envelope?.subject || "(no subject)",
              date: (msg.envelope?.date ?? new Date()).toISOString(),
              seen: msg.flags?.has("\\Seen") ?? false,
              replied: false,
              messageId: msg.envelope?.messageId ?? null,
            });
          }

          // Don't rely on the server returning FETCH results in ascending sequence
          // order — IMAP doesn't guarantee that, and some servers (Yahoo observed)
          // don't reliably honor it. Sort explicitly by date, newest first.
          items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        }

        // New mail from a blocked sender goes straight to Trash. If the move fails the
        // emails simply stay listed; the next load tries again.
        if (trashPath && blocked.size > 0) {
          try {
            const moved = await client.messageMove([...blocked.keys()].join(","), trashPath, { uid: true });
            if (moved) {
              items = items.filter((m) => !blocked.has(m.uid));
              autoTrashed = blocked.size;
            }
          } catch {
            // Leave them in the inbox.
          }
        }
      } finally {
        lock.release();
      }

      if (autoTrashed > 0) {
        scanCache.delete(`${accountId}:inbox`);
        for (const uid of blocked.keys()) messageCache.delete(`${accountId}:inbox:${uid}`);
        const hits = new Map<string, number>();
        for (const address of blocked.values()) hits.set(address, (hits.get(address) ?? 0) + 1);
        await recordBlockedHits(hits).catch(() => {});
      }

      return { data: items, error: null, autoTrashed };
    });
  } catch (err) {
    return { data: null, error: connectionErrorMessage(err, accountId) };
  }
}

export async function listTitanEmails(folder: MailFolder = "inbox") {
  return listMailEmailsImpl("titan", folder);
}

export async function listYahooEmails(folder: MailFolder = "inbox") {
  return listMailEmailsImpl("yahoo", folder);
}

/**
 * Best-effort "replied" badge, split out of the list so the list renders
 * without waiting on the Sent scan: returns the UIDs (from `items`) that have a
 * direct reply among the most recent Sent messages. Never errors — a failure
 * just means no badges.
 */
async function getRepliedUidsImpl(
  accountId: MailAccountId,
  items: { uid: number; messageId: string | null }[]
): Promise<{ data: number[]; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: [], error: "Unauthorized" };

  const messageIdToUid = new Map<string, number>();
  for (const item of items) if (item.messageId) messageIdToUid.set(item.messageId, item.uid);
  if (messageIdToUid.size === 0) return { data: [], error: null };

  if (!mailAuthFor(accountId)) return { data: [], error: null };

  try {
    return await withMailClient(accountId, "sent", async (client) => {
      const sentPath = await findSentMailbox(client, accountId);
      if (!sentPath) return { data: [], error: null };

      const repliedUids = new Set<number>();
      const lock = await client.getMailboxLock(sentPath);
      try {
        for (const msg of await cachedRecentEnvelopes(client, accountId, "sent")) {
          const inReplyTo = msg.envelope?.inReplyTo;
          const uid = inReplyTo ? messageIdToUid.get(inReplyTo) : undefined;
          if (uid !== undefined) repliedUids.add(uid);
        }
      } finally {
        lock.release();
      }
      return { data: [...repliedUids], error: null };
    });
  } catch {
    return { data: [], error: null };
  }
}

export async function getTitanRepliedUids(items: { uid: number; messageId: string | null }[]) {
  return getRepliedUidsImpl("titan", items);
}

export async function getYahooRepliedUids(items: { uid: number; messageId: string | null }[]) {
  return getRepliedUidsImpl("yahoo", items);
}

/**
 * A single INBOX message — the fast path for opening an email: the page shows
 * this immediately while the full conversation (getMailThreadImpl) loads.
 */
async function getMailMessageImpl(accountId: MailAccountId, uid: number, folder: MailFolder): Promise<{
  data: MailDetail | null;
  error: string | null;
}> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const config = MAIL_ACCOUNTS[accountId];
  if (!mailAuthFor(accountId)) return { data: null, error: `${config.name} email is not configured` };

  try {
    return await withMailClient(accountId, folder, async (client) => {
      const path = await folderPath(client, accountId, folder);
      if (!path) return { data: null, error: `No Trash folder found in the ${config.name} mailbox` };
      const lock = await client.getMailboxLock(path);
      let message: LoadedMessage | undefined;
      try {
        message = (await cachedFetchMessages(client, accountId, folder, [uid])).get(uid);
      } finally {
        lock.release();
      }
      if (!message) return { data: null, error: "Message not found" };

      return { data: toMailDetail(uid, message, accountId, folder), error: null };
    });
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to load message",
    };
  }
}

export async function getTitanEmail(uid: number, folder: MailFolder = "inbox") {
  return getMailMessageImpl("titan", uid, folder);
}

export async function getYahooEmail(uid: number, folder: MailFolder = "inbox") {
  return getMailMessageImpl("yahoo", uid, folder);
}

// Larger than any phone photo; stops one request pulling a huge attachment into memory.
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

/**
 * Downloads one picture from a message for GET /api/mail/image. Needs view access to
 * Company Inbox, and only serves parts BODYSTRUCTURE says are images (see imagePartAt),
 * so a crafted part number can't make us serve a message's HTML from our origin.
 */
export async function getMailImage(
  accountId: MailAccountId,
  role: MailRole,
  uid: number,
  part: string
): Promise<{ data: { bytes: Buffer; contentType: string; filename: string } | null; error: string | null }> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const { role: staffRole, permissions } = await getMyPermissions();
  if (!isAllowed(staffRole, permissions, "others", "company-inbox")) return { data: null, error: "Forbidden" };

  if (!(accountId in MAIL_ACCOUNTS) || !["inbox", "sent", "trash"].includes(role)) {
    return { data: null, error: "Not found" };
  }
  if (!Number.isInteger(uid) || uid <= 0 || !/^\d+(\.\d+)*$/.test(part)) return { data: null, error: "Not found" };
  if (!mailAuthFor(accountId)) return { data: null, error: `${MAIL_ACCOUNTS[accountId].name} email is not configured` };

  try {
    return await withMailClient(accountId, role, async (client) => {
      const path =
        role === "sent" ? await findSentMailbox(client, accountId) : await folderPath(client, accountId, role);
      if (!path) return { data: null, error: "Not found" };
      const lock = await client.getMailboxLock(path);
      try {
        const msg = await client.fetchOne(String(uid), { uid: true, bodyStructure: true }, { uid: true });
        const image = msg && msg.bodyStructure ? imagePartAt(msg.bodyStructure, part) : null;
        if (!image) return { data: null, error: "Not found" };

        const { content } = await client.download(String(uid), part, { uid: true, maxBytes: MAX_IMAGE_BYTES });
        const chunks: Buffer[] = [];
        for await (const chunk of content) chunks.push(chunk as Buffer);
        return {
          data: { bytes: Buffer.concat(chunks), contentType: image.contentType, filename: image.filename },
          error: null,
        };
      } finally {
        lock.release();
      }
    });
  } catch (err) {
    return { data: null, error: connectionErrorMessage(err, accountId) };
  }
}

/**
 * Reconstructs the conversation containing `uid` by correlating Message-ID /
 * In-Reply-To across INBOX and Sent (bounded, envelope-only scan — see
 * THREAD_SCAN_LIMIT), then fetches full bodies only for the resolved members.
 * The originally-requested message is always included and marked `isAnchor`,
 * regardless of whether it falls inside the scan window.
 */
async function getMailThreadImpl(accountId: MailAccountId, uid: number): Promise<{
  data: { items: ThreadItem[] } | null;
  error: string | null;
}> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  const config = MAIL_ACCOUNTS[accountId];
  if (!mailAuthFor(accountId)) return { data: null, error: `${config.name} email is not configured` };

  try {
    const nodes = new Map<string, ThreadNode>();

    function addNode(msg: FetchMessageObject, folder: "inbox" | "sent"): string {
      const key = `${folder}:${msg.uid}`;
      if (!nodes.has(key)) {
        nodes.set(key, {
          uid: msg.uid,
          folder,
          messageId: msg.envelope?.messageId ?? null,
          inReplyTo: msg.envelope?.inReplyTo ?? null,
          date: (msg.envelope?.date ?? new Date()).toISOString(),
        });
      }
      return key;
    }

    // Phases 1 + 2 run in parallel on the INBOX and Sent connections.
    // Phase 1 — INBOX: the anchor (unconditionally, regardless of scan window)
    // plus a bounded envelope scan for correlation candidates.
    const inboxScan = withMailClient(accountId, "inbox", async (client) => {
      const lock = await client.getMailboxLock("INBOX");
      try {
        const anchor = await client.fetchOne(String(uid), { envelope: true }, { uid: true });
        return { anchor: anchor || null, recent: await cachedRecentEnvelopes(client, accountId, "inbox") };
      } finally {
        lock.release();
      }
    });
    // Phase 2 — Sent, best-effort. A failure here degrades to INBOX-only
    // correlation rather than failing the whole request.
    const sentScan = withMailClient(accountId, "sent", async (client) => {
      const path = await findSentMailbox(client, accountId);
      if (!path) return { path: null, recent: [] as FetchMessageObject[] };
      const lock = await client.getMailboxLock(path);
      try {
        return { path, recent: await cachedRecentEnvelopes(client, accountId, "sent") };
      } finally {
        lock.release();
      }
    }).catch(() => ({ path: null, recent: [] as FetchMessageObject[] }));

    const [inbox, sent] = await Promise.all([inboxScan, sentScan]);
    if (!inbox.anchor) return { data: null, error: "Message not found" };
    const anchorKey = addNode(inbox.anchor, "inbox");
    for (const msg of inbox.recent) addNode(msg, "inbox");
    for (const msg of sent.recent) addNode(msg, "sent");
    const sentPath = sent.path;

    // Phase 3 — transitive closure over Message-ID / In-Reply-To (pure in-memory).
    const visited = new Set<string>([anchorKey]);
    let changed = true;
    while (changed && visited.size < MAX_THREAD_ITEMS) {
      changed = false;
      for (const [key, node] of nodes) {
        if (visited.has(key)) continue;
        const linksToVisited = [...visited].some((vKey) => {
          const vNode = nodes.get(vKey);
          if (!vNode) return false;
          return (
            (node.inReplyTo && vNode.messageId === node.inReplyTo) ||
            (node.messageId && vNode.inReplyTo === node.messageId)
          );
        });
        if (linksToVisited) {
          visited.add(key);
          changed = true;
        }
      }
    }

    // Phase 4 — fetch bodies (text part only), only for resolved members, with
    // the INBOX and Sent batches running in parallel.
    const members = [...visited].map((k) => nodes.get(k)!);
    const inboxUids = members.filter((n) => n.folder === "inbox").map((n) => n.uid);
    const sentUids = members.filter((n) => n.folder === "sent").map((n) => n.uid);

    const [inboxLoaded, sentLoaded] = await Promise.all([
      inboxUids.length === 0
        ? new Map<number, LoadedMessage>()
        : withMailClient(accountId, "inbox", async (client) => {
            const lock = await client.getMailboxLock("INBOX");
            try {
              return await cachedFetchMessages(client, accountId, "inbox", inboxUids);
            } finally {
              lock.release();
            }
          }),
      sentUids.length === 0 || !sentPath
        ? new Map<number, LoadedMessage>()
        : withMailClient(accountId, "sent", async (client) => {
            const lock = await client.getMailboxLock(sentPath);
            try {
              return await cachedFetchMessages(client, accountId, "sent", sentUids);
            } finally {
              lock.release();
            }
          }),
    ]);

    // Phase 5 — assemble ThreadItems for whichever members actually loaded.
    const items: ThreadItem[] = [];
    for (const key of visited) {
      const node = nodes.get(key);
      const loaded = node && (node.folder === "inbox" ? inboxLoaded : sentLoaded).get(node.uid);
      if (!node || !loaded) continue;

      items.push({
        ...toMailDetail(node.uid, loaded, accountId, node.folder),
        folder: node.folder,
        outgoing: node.folder === "sent",
        isAnchor: key === anchorKey,
      });
    }

    if (items.length === 0) return { data: null, error: "Message not found" };

    items.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return { data: { items }, error: null };
  } catch (err) {
    return { data: null, error: connectionErrorMessage(err, accountId) };
  }
}

export async function getTitanThread(uid: number) {
  return getMailThreadImpl("titan", uid);
}

export async function getYahooThread(uid: number) {
  return getMailThreadImpl("yahoo", uid);
}

async function sendMailReplyImpl(accountId: MailAccountId, input: SendMailInput): Promise<{
  data: { ok: true; savedToSent: boolean } | null;
  error: string | null;
  warning: string | null;
}> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized", warning: null };

  const config = MAIL_ACCOUNTS[accountId];
  const auth = mailAuthFor(accountId);
  if (!auth) return { data: null, error: `${config.name} email is not configured`, warning: null };

  const bodyHtml = input.html ? sanitizeEmailHtml(input.html).trim() : "";
  const body = (input.body.trim() || (bodyHtml ? emailHtmlToText(bodyHtml) : "")).trim();
  if (!body) return { data: null, error: "Message body cannot be empty", warning: null };

  let forwardTo: string[] = [];
  let forwardCc: string[] = [];
  if (input.mode === "forward") {
    forwardTo = parseAddressList(input.to);
    if (forwardTo.length === 0) {
      return { data: null, error: "Enter at least one recipient to forward to", warning: null };
    }
    const invalid = forwardTo.find((a) => !EMAIL_RE.test(a));
    if (invalid) {
      return {
        data: null,
        error: `"${invalid}" doesn't look like a valid email address`,
        warning: null,
      };
    }
    forwardCc = parseAddressList(input.cc).filter((a) => EMAIL_RE.test(a));
  }

  try {
    const original = await withMailClient(accountId, "inbox", async (client) => {
      const lock = await client.getMailboxLock("INBOX");
      try {
        return (await fetchMessages(client, [input.uid])).get(input.uid);
      } finally {
        lock.release();
      }
    });
    if (!original) return { data: null, error: "Original message not found", warning: null };

    const originalFrom = original.from;
    const originalSubject = original.subject;
    const originalDate = original.date ? original.date.toLocaleString() : "";
    const originalFromLabel = originalFrom
      ? `${originalFrom.name || originalFrom.address} <${originalFrom.address}>`
      : "Unknown sender";
    const originalText = original.text;

    const replyTarget = replyTargetOf(original)?.address;
    let to: string[];
    let cc: string[];
    if (input.mode === "forward") {
      to = forwardTo;
      cc = forwardCc;
    } else if (input.mode === "reply") {
      to = replyTarget ? dedupeAddresses([replyTarget], auth.user) : [];
      cc = [];
    } else {
      const originalTo = original.to.map((a) => a.address);
      const originalCc = original.cc.map((a) => a.address);
      to = dedupeAddresses(
        [...(replyTarget ? [replyTarget] : []), ...originalTo],
        auth.user
      );
      cc = dedupeAddresses(originalCc, auth.user);
    }

    if (to.length === 0) {
      return { data: null, error: "Could not determine a recipient for this message", warning: null };
    }

    const subject =
      input.mode === "forward"
        ? /^fwd:/i.test(originalSubject)
          ? originalSubject
          : `Fwd: ${originalSubject}`
        : /^re:/i.test(originalSubject)
          ? originalSubject
          : `Re: ${originalSubject}`;

    const quoted =
      input.mode === "forward"
        ? [
            "---------- Forwarded message ----------",
            `From: ${originalFromLabel}`,
            `Date: ${originalDate}`,
            `Subject: ${originalSubject}`,
            `To: ${original.to.map((a) => `${a.name} <${a.address}>`).join(", ")}`,
            "",
            originalText,
          ].join("\n")
        : [`On ${originalDate}, ${originalFromLabel} wrote:`, ...originalText.split("\n").map((l) => `> ${l}`)].join(
            "\n"
          );

    const text = `${body}\n\n${quoted}`;
    const quotedHtml =
      input.mode === "forward"
        ? `<div>---------- Forwarded message ---------<br>From: ${textToEmailHtml(originalFromLabel)}<br>Date: ${textToEmailHtml(originalDate)}<br>Subject: ${textToEmailHtml(originalSubject)}<br>To: ${textToEmailHtml(original.to.map((a) => `${a.name} <${a.address}>`).join(", "))}<br><br>${textToEmailHtml(originalText)}</div>`
        : `<div>On ${textToEmailHtml(originalDate)}, ${textToEmailHtml(originalFromLabel)} wrote:<br></div><blockquote style="margin: 0 0 0 0.8ex; border-left: 1px solid #ccc; padding-left: 1ex">${textToEmailHtml(originalText)}</blockquote>`;
    const html = bodyHtml ? `<div dir="ltr">${bodyHtml}</div><br>${quotedHtml}` : undefined;
    const messageIdDomain = auth.user.split("@")[1] || "lalagreen.com";
    const messageId = `<${randomUUID()}@${messageIdDomain}>`;

    // Forwards start a new thread by convention — no In-Reply-To/References.
    // Never fabricate a Message-ID when the original lacks one.
    const threading =
      input.mode !== "forward" && original.messageId
        ? { inReplyTo: original.messageId, references: [...original.references, original.messageId] }
        : { inReplyTo: undefined, references: undefined };

    const transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: true,
      auth,
    });

    try {
      await transporter.sendMail({
        from: auth.user,
        to,
        cc: cc.length ? cc : undefined,
        subject,
        text,
        html,
        messageId,
        inReplyTo: threading.inReplyTo,
        references: threading.references,
      });
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : "Failed to send message",
        warning: null,
      };
    }

    // The reply now lives in Sent (ours or the provider's auto-saved copy), so
    // the cached Sent scan is stale — drop it so the thread shows the reply.
    scanCache.delete(`${accountId}:sent`);

    // Best-effort — the send already succeeded, so a failure here is a
    // warning, not an error: the message went out regardless. Skipped
    // entirely for providers that already auto-save a Sent copy themselves
    // (see autoSavesSent) — appending our own copy on top of that would
    // duplicate the message in Sent and therefore in the reconstructed thread.
    let savedToSent = config.autoSavesSent;
    let warning: string | null = null;
    if (!config.autoSavesSent) {
      try {
        const raw = html
          ? await new MailComposer({
              from: auth.user,
              to,
              cc: cc.length ? cc : undefined,
              subject,
              text,
              html,
              messageId,
              inReplyTo: threading.inReplyTo,
              references: threading.references,
            })
              .compile()
              .build()
          : buildRawMessage({
              from: auth.user,
              to,
              cc,
              subject,
              text,
              messageId,
              inReplyTo: threading.inReplyTo,
              references: threading.references,
            });
        const sentPath = await withMailClient(accountId, "sent", async (client) => {
          const path = await findSentMailbox(client, accountId);
          if (path) await client.append(path, raw, ["\\Seen"]);
          return path;
        });
        if (sentPath) savedToSent = true;
        else warning = "Message sent, but no Sent folder was found to save a copy in";
      } catch {
        warning = "Message sent, but saving a copy to Sent failed";
      }
    }

    return { data: { ok: true, savedToSent }, error: null, warning };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to send message",
      warning: null,
    };
  }
}

export async function sendTitanEmail(input: SendMailInput) {
  return sendMailReplyImpl("titan", input);
}

export async function sendYahooEmail(input: SendMailInput) {
  return sendMailReplyImpl("yahoo", input);
}

/**
 * Moves one INBOX message to the account's Trash folder, the same as "Delete"
 * in webmail: it stays recoverable from Trash (the portal's Trash view, or
 * webmail) until the provider empties it. Never flags \Deleted + EXPUNGE as a
 * fallback; if there's no Trash folder this errors instead of deleting
 * permanently.
 *
 * Returns the message's new UID in Trash so the page can offer Undo. Taken from
 * the server's UIDPLUS reply when it sends one, else found by Message-ID; null
 * if neither works (Undo is then hidden, but the Trash view can still restore).
 */
async function trashMailImpl(accountId: MailAccountId, uid: number): Promise<{
  data: {
    trashUid: number | null;
    /**
     * The sender this delete put on the blocklist (lib/mail-blocklist.ts). `added` is false
     * when they were already on it. Null when nothing was blocked: our own address, a relay
     * like Shopify with no customer address, or the blocklist write failed.
     */
    blocked: { address: string; added: boolean } | null;
  } | null;
  error: string | null;
}> {
  const denied = await requireInboxAccess();
  if (denied) return { data: null, error: denied };
  const actor = (await getSession())?.username ?? "";

  const config = MAIL_ACCOUNTS[accountId];
  if (!mailAuthFor(accountId)) return { data: null, error: `${config.name} email is not configured` };

  try {
    // withMailClient may retry once on a dead connection. That's safe here: a
    // second MOVE of an already-moved UID just matches nothing.
    const result = await withMailClient(accountId, "inbox", async (client) => {
      const trashPath = await findTrashMailbox(client, accountId);
      if (!trashPath) return null;
      const lock = await client.getMailboxLock("INBOX");
      try {
        const head = await client.fetchOne(String(uid), { envelope: true }, { uid: true });
        if (!head) return { moved: false as const, messageId: null, trashPath, blockTarget: null, subject: "" };
        // Worked out before the move, while the opened email's body (and so a Shopify
        // customer's address) is still in the inbox cache.
        const blockTarget = blockTargetOf(accountId, messageCache.get(`${accountId}:inbox:${uid}`), head);
        const moved = await client.messageMove(String(uid), trashPath, { uid: true });
        return {
          moved,
          messageId: head.envelope?.messageId ?? null,
          trashPath,
          blockTarget,
          subject: head.envelope?.subject ?? "",
        };
      } finally {
        lock.release();
      }
    });
    if (result === null) return { data: null, error: `No Trash folder found in the ${config.name} mailbox` };
    if (result.moved === false) {
      return { data: null, error: "Message not found (it may already have been moved)" };
    }

    scanCache.delete(`${accountId}:inbox`);
    messageCache.delete(`${accountId}:inbox:${uid}`);

    // Deleting an email blocks its sender: their future mail goes straight to Trash.
    // Best-effort: the delete itself already happened.
    let blocked: { address: string; added: boolean } | null = null;
    if (result.blockTarget) {
      const res = await autoBlockSender({
        address: result.blockTarget,
        account: accountId,
        subject: result.subject,
        actor,
      }).catch(() => ({ added: false, error: "failed" }));
      if (!res.error) blocked = { address: result.blockTarget, added: res.added };
    }

    let trashUid = result.moved.uidMap?.get(uid) ?? null;
    if (trashUid === null && result.messageId) {
      const { messageId, trashPath } = result;
      trashUid = await withMailClient(accountId, "trash", async (client) => {
        const lock = await client.getMailboxLock(trashPath);
        try {
          const found = await client.search({ header: { "message-id": messageId } }, { uid: true });
          return found && found.length > 0 ? Math.max(...found) : null;
        } finally {
          lock.release();
        }
      }).catch(() => null);
    }
    return { data: { trashUid, blocked }, error: null };
  } catch (err) {
    return { data: null, error: connectionErrorMessage(err, accountId) };
  }
}

/**
 * Sets or clears the IMAP \Seen flag on one INBOX message: the inbox page's
 * "Mark as read" / "Mark as unread" button and "Mark all as read". It is the mailbox's own flag, so
 * it shows the same way for every staff member and in webmail. Idempotent, so
 * withMailClient's single retry is safe.
 */
async function setSeenImpl(accountId: MailAccountId, uids: number[], seen: boolean): Promise<{
  data: { ok: true } | null;
  error: string | null;
}> {
  const denied = await requireInboxAccess();
  if (denied) return { data: null, error: denied };

  const config = MAIL_ACCOUNTS[accountId];
  if (!mailAuthFor(accountId)) return { data: null, error: `${config.name} email is not configured` };

  const valid = uids.filter((u) => Number.isInteger(u) && u > 0);
  if (valid.length === 0) return { data: { ok: true }, error: null };
  const range = valid.join(",");

  try {
    await withMailClient(accountId, "inbox", async (client) => {
      const lock = await client.getMailboxLock("INBOX");
      try {
        if (seen) await client.messageFlagsAdd(range, ["\\Seen"], { uid: true });
        else await client.messageFlagsRemove(range, ["\\Seen"], { uid: true });
      } finally {
        lock.release();
      }
    });
    return { data: { ok: true }, error: null };
  } catch (err) {
    return { data: null, error: connectionErrorMessage(err, accountId) };
  }
}

export async function setTitanEmailSeen(uid: number, seen: boolean) {
  return setSeenImpl("titan", [uid], seen);
}

export async function setYahooEmailSeen(uid: number, seen: boolean) {
  return setSeenImpl("yahoo", [uid], seen);
}

/** "Mark all as read": flags every UID the page passes (the unread emails it is showing). */
export async function markTitanEmailsRead(uids: number[]) {
  return setSeenImpl("titan", uids, true);
}

export async function markYahooEmailsRead(uids: number[]) {
  return setSeenImpl("yahoo", uids, true);
}

export async function trashTitanEmail(uid: number) {
  return trashMailImpl("titan", uid);
}

export async function trashYahooEmail(uid: number) {
  return trashMailImpl("yahoo", uid);
}

/**
 * Moves a message from Trash back to INBOX: the Trash view's Restore and the post-trash Undo.
 * With `unblock`, its sender (From, Reply-To and the Shopify form's customer) also comes off
 * the blocklist; otherwise the next inbox load would move a blocked sender's email straight
 * back to Trash. Undo passes false when the delete didn't add the entry itself.
 */
async function restoreMailImpl(accountId: MailAccountId, trashUid: number, unblock: boolean): Promise<{
  data: { ok: true; unblocked: string[] } | null;
  error: string | null;
}> {
  const denied = await requireInboxAccess();
  if (denied) return { data: null, error: denied };

  const config = MAIL_ACCOUNTS[accountId];
  if (!mailAuthFor(accountId)) return { data: null, error: `${config.name} email is not configured` };

  try {
    const result = await withMailClient(accountId, "trash", async (client) => {
      const trashPath = await findTrashMailbox(client, accountId);
      if (!trashPath) return null;
      const lock = await client.getMailboxLock(trashPath);
      try {
        const head = unblock ? await client.fetchOne(String(trashUid), { envelope: true }, { uid: true }) : null;
        const senders = head ? envelopeSenders(head) : [];
        const cached = messageCache.get(`${accountId}:trash:${trashUid}`);
        const customer = cached ? replyTargetOf(cached)?.address : null;
        if (customer) senders.push(customer.toLowerCase());
        const moved = await client.messageMove(String(trashUid), "INBOX", { uid: true });
        return { moved, senders };
      } finally {
        lock.release();
      }
    });
    if (result === null) return { data: null, error: `No Trash folder found in the ${config.name} mailbox` };
    if (result.moved === false) {
      return { data: null, error: "Message not found in Trash (it may have been emptied or already restored)" };
    }

    scanCache.delete(`${accountId}:inbox`);
    messageCache.delete(`${accountId}:trash:${trashUid}`);
    const unblocked = result.senders.length > 0 ? await unblockAddresses(result.senders).catch(() => []) : [];
    return { data: { ok: true, unblocked }, error: null };
  } catch (err) {
    return { data: null, error: connectionErrorMessage(err, accountId) };
  }
}

export async function restoreTitanEmail(trashUid: number, unblock = true) {
  return restoreMailImpl("titan", trashUid, unblock);
}

export async function restoreYahooEmail(trashUid: number, unblock = true) {
  return restoreMailImpl("yahoo", trashUid, unblock);
}

export interface MailAccountOption {
  id: MailAccountId;
  label: string;
}

export async function listMailAccounts(): Promise<{
  data: MailAccountOption[] | null;
  error: string | null;
}> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };

  return {
    data: MAIL_ACCOUNT_ORDER.map((id) => ({ id, label: MAIL_ACCOUNTS[id].label })),
    error: null,
  };
}
