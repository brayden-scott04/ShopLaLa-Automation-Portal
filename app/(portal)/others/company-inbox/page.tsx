"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArchiveRestore,
  Ban,
  CheckCheck,
  CircleCheck,
  Forward,
  Inbox,
  Mail,
  MailOpen,
  RefreshCw,
  Reply,
  ReplyAll,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { companyInbox } from "@/lib/nav";
import {
  listTitanEmails,
  getTitanEmail,
  getTitanThread,
  getTitanRepliedUids,
  sendTitanEmail,
  trashTitanEmail,
  restoreTitanEmail,
  setTitanEmailSeen,
  markTitanEmailsRead,
  listYahooEmails,
  getYahooEmail,
  getYahooThread,
  getYahooRepliedUids,
  sendYahooEmail,
  trashYahooEmail,
  restoreYahooEmail,
  setYahooEmailSeen,
  markYahooEmailsRead,
  listMailAccounts,
  type MailAccountId,
  type MailAccountOption,
  type MailComposeMode,
  type MailFolder,
  type MailListItem,
  type ThreadItem,
} from "@/lib/actions/mail";
import { useCanEdit } from "@/components/item-access";
import { ThreadView } from "./thread-view";
import { InlineReply, type InlineReplyHandle, type ReplyDraft } from "./inline-reply";
import { BlockedSendersDialog } from "./blocked-senders-dialog";

const MAIL_ACTIONS: Record<
  MailAccountId,
  {
    list: typeof listTitanEmails;
    message: typeof getTitanEmail;
    thread: typeof getTitanThread;
    replied: typeof getTitanRepliedUids;
    send: typeof sendTitanEmail;
    trash: typeof trashTitanEmail;
    restore: typeof restoreTitanEmail;
    setSeen: typeof setTitanEmailSeen;
    markAllRead: typeof markTitanEmailsRead;
  }
> = {
  titan: {
    list: listTitanEmails,
    message: getTitanEmail,
    thread: getTitanThread,
    replied: getTitanRepliedUids,
    send: sendTitanEmail,
    trash: trashTitanEmail,
    restore: restoreTitanEmail,
    setSeen: setTitanEmailSeen,
    markAllRead: markTitanEmailsRead,
  },
  yahoo: {
    list: listYahooEmails,
    message: getYahooEmail,
    thread: getYahooThread,
    replied: getYahooRepliedUids,
    send: sendYahooEmail,
    trash: trashYahooEmail,
    restore: restoreYahooEmail,
    setSeen: setYahooEmailSeen,
    markAllRead: markYahooEmailsRead,
  },
};

const FOLDER_OPTIONS: { value: MailFolder; label: string }[] = [
  { value: "inbox", label: "Inbox" },
  { value: "trash", label: "Trash" },
];

/** One list per account + folder. */
const viewKey = (account: MailAccountId, folder: MailFolder) => `${account}:${folder}`;
const threadKey = (account: MailAccountId, folder: MailFolder, uid: number) =>
  `${account}:${folder}:${uid}`;

interface Notice {
  text: string;
  error: boolean;
  /**
   * Set after a successful trash: the message's UID in Trash, for Undo. `unblock` is true
   * when that delete added the sender to the blocklist, so Undo takes them off again.
   */
  undo?: { account: MailAccountId; trashUid: number; unblock: boolean };
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function CompanyInboxPage() {
  // View-only staff can read mail but not reply, forward, trash or restore it.
  const canEdit = useCanEdit();
  const [accounts, setAccounts] = useState<MailAccountOption[]>([]);
  const [activeAccount, setActiveAccount] = useState<MailAccountId>("titan");
  const [activeFolder, setActiveFolder] = useState<MailFolder>("inbox");

  const [messages, setMessages] = useState<MailListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedUid, setSelectedUid] = useState<number | null>(null);
  const [thread, setThread] = useState<ThreadItem[] | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isThreadLoading, setIsThreadLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Unsent replies per thread, so clicking another email doesn't lose what was typed.
  // A mutable map held in state (not a ref) so it can be read while rendering.
  const [drafts] = useState(() => new Map<string, ReplyDraft>());
  const inlineReplyRef = useRef<InlineReplyHandle | null>(null);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const [isMoving, setIsMoving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // In-memory caches so switching accounts/folders or re-opening an email is
  // instant; each cached view is still refreshed in the background.
  const listCache = useRef(new Map<string, MailListItem[]>());
  const threadCache = useRef(new Map<string, ThreadItem[]>());
  // Which list / email the latest request is for, so a slow response for
  // something the user has already moved away from is ignored.
  const currentView = useRef(viewKey(activeAccount, activeFolder));
  const currentThreadKey = useRef<string | null>(null);

  const anchor = thread?.find((item) => item.isAnchor) ?? null;
  const activeLabel = accounts.find((a) => a.id === activeAccount)?.label ?? "mailbox";
  const inTrash = activeFolder === "trash";

  useEffect(() => {
    listMailAccounts().then(({ data }) => {
      if (data) setAccounts(data);
    });
  }, []);

  function showNotice(next: Notice) {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(next);
    // Leave Undo up a little longer than a plain message.
    noticeTimer.current = setTimeout(() => setNotice(null), next.undo ? 10000 : 6000);
  }

  function loadMessages(account = activeAccount, folder = activeFolder) {
    const key = viewKey(account, folder);
    currentView.current = key;
    const cached = listCache.current.get(key);
    if (cached) {
      setMessages(cached);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }
    setIsRefreshing(true);
    setListError(null);

    MAIL_ACTIONS[account].list(folder).then(({ data, error, autoTrashed }) => {
      // New mail from blocked senders was moved to Trash on the server, so that list is stale.
      if (autoTrashed) listCache.current.delete(viewKey(account, "trash"));
      if (currentView.current !== key) return;
      setIsLoading(false);
      setIsRefreshing(false);
      if (error) {
        if (!cached) setListError(error);
        return;
      }
      if (autoTrashed) {
        showNotice({
          text: `${autoTrashed} new ${autoTrashed === 1 ? "email" : "emails"} from blocked senders moved to Trash.`,
          error: false,
        });
      }
      const items = data ?? [];
      // Keep the replied badges we already know about until the fresh scan lands.
      const knownReplied = new Set((cached ?? []).filter((m) => m.replied).map((m) => m.uid));
      const merged = items.map((m) => (knownReplied.has(m.uid) ? { ...m, replied: true } : m));
      listCache.current.set(key, merged);
      setMessages(merged);

      // "Replied" badges only make sense for the inbox, and load separately so
      // the list never waits on the Sent scan.
      if (folder !== "inbox") return;
      MAIL_ACTIONS[account]
        .replied(items.map((m) => ({ uid: m.uid, messageId: m.messageId })))
        .then(({ data: repliedUids }) => {
          const replied = new Set(repliedUids);
          const withBadges = (listCache.current.get(key) ?? []).map((m) => ({
            ...m,
            replied: replied.has(m.uid),
          }));
          listCache.current.set(key, withBadges);
          if (currentView.current === key) setMessages(withBadges);
        });
    });
  }

  // Reload only when the account or folder changes, not on every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => loadMessages(), [activeAccount, activeFolder]);

  function openMessage(uid: number) {
    const account = activeAccount;
    const folder = activeFolder;
    const key = threadKey(account, folder, uid);
    currentThreadKey.current = key;
    setSelectedUid(uid);
    setDetailError(null);

    // Like Gmail, opening an unread email marks it read (for everyone: it's the
    // mailbox's own flag). View-only staff can't change flags, so it stays as is for them.
    if (folder === "inbox" && canEdit && messages.some((m) => m.uid === uid && !m.seen)) {
      handleSetSeen(uid, true);
    }

    const cached = threadCache.current.get(key);
    setThread(cached ?? null);
    setIsDetailLoading(!cached);

    // Trash shows just the email itself: replies to it are still in the inbox
    // and Sent, and it can't be replied to from here anyway.
    if (folder === "trash") {
      setIsThreadLoading(false);
      MAIL_ACTIONS[account].message(uid, "trash").then(({ data, error }) => {
        if (currentThreadKey.current !== key) return;
        setIsDetailLoading(false);
        if (error || !data) {
          if (!cached) setDetailError(error ?? "Failed to load message");
          return;
        }
        const items: ThreadItem[] = [{ ...data, folder: "inbox", outgoing: false, isAnchor: true }];
        threadCache.current.set(key, items);
        setThread(items);
      });
      return;
    }

    setIsThreadLoading(true);

    // Fast path: the clicked email alone, shown as soon as it arrives.
    let shown = !!cached;
    let threadDone = false;
    if (!cached) {
      MAIL_ACTIONS[account].message(uid).then(({ data }) => {
        if (currentThreadKey.current !== key || !data || threadDone) return;
        shown = true;
        setThread([{ ...data, folder: "inbox", outgoing: false, isAnchor: true }]);
        setDetailError(null);
        setIsDetailLoading(false);
      });
    }

    // Full conversation — replaces the single email when it's ready.
    MAIL_ACTIONS[account].thread(uid).then(({ data, error }) => {
      if (currentThreadKey.current !== key) return;
      setIsThreadLoading(false);
      if (error || !data) {
        // Keep showing the single email (or the cached thread) if we have one.
        if (!shown) {
          setDetailError(error ?? "Failed to load message");
          setIsDetailLoading(false);
        }
        return;
      }
      threadDone = true;
      setIsDetailLoading(false);
      threadCache.current.set(key, data.items);
      setThread(data.items);
      setDetailError(null);
    });
  }

  function clearSelection() {
    currentThreadKey.current = null;
    setSelectedUid(null);
    setThread(null);
    setDetailError(null);
    setIsDetailLoading(false);
    setIsThreadLoading(false);
    setSentNotice(null);
  }

  function switchView(account: MailAccountId, folder: MailFolder) {
    setActiveAccount(account);
    setActiveFolder(folder);
    setMessages(listCache.current.get(viewKey(account, folder)) ?? []);
    setListError(null);
    clearSelection();
  }

  function handleAccountChange(id: MailAccountId) {
    if (id === activeAccount) return;
    switchView(id, activeFolder);
    setNotice(null);
  }

  function handleFolderChange(folder: MailFolder) {
    if (folder === activeFolder) return;
    switchView(activeAccount, folder);
  }

  /** Takes a message out of a cached list (and closes it if it's open) after it moved folders. */
  function removeFromView(account: MailAccountId, folder: MailFolder, uid: number) {
    const key = viewKey(account, folder);
    const remaining = (listCache.current.get(key) ?? []).filter((m) => m.uid !== uid);
    listCache.current.set(key, remaining);
    threadCache.current.delete(threadKey(account, folder, uid));
    if (currentView.current !== key) return;
    setMessages(remaining);
    if (currentThreadKey.current === threadKey(account, folder, uid)) clearSelection();
  }

  function handleTrash() {
    if (selectedUid === null) return;
    const account = activeAccount;
    const uid = selectedUid;
    setIsMoving(true);

    MAIL_ACTIONS[account].trash(uid).then(({ data, error }) => {
      setIsMoving(false);
      if (error || !data) {
        if (currentView.current === viewKey(account, "inbox")) {
          showNotice({ text: error ?? "Failed to move to Trash", error: true });
        }
        return;
      }
      removeFromView(account, "inbox", uid);
      // The Trash list is now out of date; it reloads when next opened.
      listCache.current.delete(viewKey(account, "trash"));
      const { blocked } = data;
      showNotice({
        text: !blocked
          ? "Moved to Trash."
          : blocked.added
            ? `Moved to Trash. ${blocked.address} is now blocked: their new emails will go straight to Trash.`
            : `Moved to Trash. ${blocked.address} was already blocked.`,
        error: false,
        undo:
          data.trashUid !== null
            ? { account, trashUid: data.trashUid, unblock: blocked?.added ?? false }
            : undefined,
      });
    });
  }

  /**
   * Moves a Trash message back to the inbox, from the Trash view's Restore button or Undo.
   * Restoring also unblocks the sender (unless `unblock` is false), or their next email
   * would be moved straight back to Trash.
   */
  function handleRestore(account: MailAccountId, trashUid: number, unblock = true) {
    setIsMoving(true);
    setNotice(null);

    MAIL_ACTIONS[account].restore(trashUid, unblock).then(({ data, error }) => {
      setIsMoving(false);
      if (error) {
        showNotice({ text: error, error: true });
        return;
      }
      removeFromView(account, "trash", trashUid);
      const unblocked = data?.unblocked ?? [];
      showNotice({
        text:
          unblocked.length > 0
            ? `Restored to Inbox. ${unblocked.join(", ")} ${unblocked.length === 1 ? "is" : "are"} no longer blocked.`
            : "Restored to Inbox.",
        error: false,
      });
      // Restored mail gets a new inbox UID, so refetch rather than patching the cache.
      listCache.current.delete(viewKey(account, "inbox"));
      if (currentView.current === viewKey(account, "inbox")) loadMessages(account, "inbox");
    });
  }

  function handleSent({ warning }: { savedToSent: boolean; warning: string | null }) {
    setSentNotice(warning ?? "Message sent.");
    setTimeout(() => setSentNotice(null), 6000);
    // Pull the just-appended Sent copy into the thread and refresh the list's
    // "replied" badge, instead of waiting for a manual Refresh click.
    if (selectedUid !== null) openMessage(selectedUid);
    loadMessages();
  }

  /** Patches messages' read state in a cached list (and on screen if that list is showing). */
  function patchSeen(account: MailAccountId, uid: number | number[], seen: boolean) {
    const key = viewKey(account, "inbox");
    const uids = new Set(Array.isArray(uid) ? uid : [uid]);
    const next = (listCache.current.get(key) ?? []).map((m) => (uids.has(m.uid) ? { ...m, seen } : m));
    listCache.current.set(key, next);
    if (currentView.current === key) setMessages(next);
  }

  /** Mark as read / unread. Optimistic: the row changes at once and flips back if the server refuses. */
  function handleSetSeen(uid: number, seen: boolean) {
    const account = activeAccount;
    patchSeen(account, uid, seen);
    MAIL_ACTIONS[account].setSeen(uid, seen).then(({ error }) => {
      if (!error) return;
      patchSeen(account, uid, !seen);
      showNotice({ text: error, error: true });
    });
  }

  /** Marks every unread email in the current list as read, in one IMAP call. */
  function handleMarkAllRead() {
    const account = activeAccount;
    const uids = messages.filter((m) => !m.seen).map((m) => m.uid);
    if (uids.length === 0) return;
    patchSeen(account, uids, true);
    MAIL_ACTIONS[account].markAllRead(uids).then(({ error }) => {
      if (error) {
        patchSeen(account, uids, false);
        showNotice({ text: error, error: true });
        return;
      }
      showNotice({
        text: `Marked ${uids.length} ${uids.length === 1 ? "email" : "emails"} as read.`,
        error: false,
      });
    });
  }

  function startReply(mode: MailComposeMode) {
    inlineReplyRef.current?.start(mode);
  }

  const currentThread = selectedUid !== null ? threadKey(activeAccount, activeFolder, selectedUid) : null;
  const unreadCount = inTrash ? 0 : messages.filter((m) => !m.seen).length;
  const selectedSeen = messages.find((m) => m.uid === selectedUid)?.seen ?? true;

  return (
    <>
      <PageHeader
        icon={companyInbox.icon}
        title={companyInbox.name}
        description={companyInbox.description}
      />

      <div className="flex flex-col gap-4 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {accounts.length > 0 && (
              <SegmentedControl
                value={activeAccount}
                onValueChange={handleAccountChange}
                options={accounts.map((a) => ({ value: a.id, label: a.label }))}
              />
            )}
            <SegmentedControl
              value={activeFolder}
              onValueChange={handleFolderChange}
              options={FOLDER_OPTIONS}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setBlockedOpen(true)}>
              <Ban className="size-4" />
              Blocked senders
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadMessages()}
              disabled={isRefreshing}
            >
              <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </div>

        <BlockedSendersDialog open={blockedOpen} onOpenChange={setBlockedOpen} canEdit={canEdit} />

        {notice && (
          <div
            className={cn(
              "flex items-center justify-between gap-4 rounded-md border px-4 py-3 text-sm",
              notice.error
                ? "border-destructive/30 bg-destructive/10 text-destructive"
                : "border-primary/30 bg-primary/10 text-primary"
            )}
          >
            <span>{notice.text}</span>
            {notice.undo && (
              <Button
                variant="outline"
                size="sm"
                disabled={isMoving}
                onClick={() => handleRestore(notice.undo!.account, notice.undo!.trashUid, notice.undo!.unblock)}
              >
                Undo
              </Button>
            )}
          </div>
        )}

        {listError && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {listError}
          </div>
        )}

        {!listError && (
          <div className="grid gap-4 md:h-[calc(100dvh-15rem)] md:min-h-[560px] md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
            <div className="flex max-h-[70vh] min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-background md:max-h-none">
              <div className="flex items-center justify-between border-b border-border px-4 py-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{inTrash ? "Trash" : "Inbox"}</span>
                {!isLoading && (
                  <span className="flex items-center gap-2">
                    <span>
                      {messages.length} {messages.length === 1 ? "conversation" : "conversations"}
                      {unreadCount > 0 && ` · ${unreadCount} unread`}
                    </span>
                    {canEdit && !inTrash && (
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={unreadCount === 0}
                        onClick={handleMarkAllRead}
                        title={unreadCount === 0 ? "Everything here is already read" : "Mark all as read"}
                        className="text-muted-foreground"
                      >
                        <CheckCheck className="size-3.5" />
                        Mark all as read
                      </Button>
                    )}
                  </span>
                )}
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                {isLoading ? (
                  <div className="flex flex-col gap-3 p-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                    {inTrash ? (
                      <Trash2 className="size-8 text-muted-foreground" />
                    ) : (
                      <Inbox className="size-8 text-muted-foreground" />
                    )}
                    <p className="mt-4 text-sm font-medium text-foreground">No messages</p>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Nothing in the {activeLabel} {inTrash ? "Trash" : "inbox"} right now.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {messages.map((msg) => {
                      const unread = !msg.seen && !inTrash;
                      const selected = selectedUid === msg.uid;
                      return (
                        <li key={msg.uid} className="group relative">
                          <button
                            type="button"
                            onClick={() => openMessage(msg.uid)}
                            className={cn(
                              "relative flex w-full flex-col gap-0.5 py-2.5 pr-4 pl-6 text-left transition-shadow hover:z-10 hover:shadow-md",
                              // Gmail-style: unread rows are white and bold, read rows sit back in grey.
                              unread ? "bg-background" : "bg-muted/70",
                              selected && "bg-primary/10"
                            )}
                          >
                            {unread && (
                              <span className="absolute top-1/2 left-2 size-2 -translate-y-1/2 rounded-full bg-primary" />
                            )}
                            {selected && <span className="absolute inset-y-0 left-0 w-0.5 bg-primary" />}
                            <span className="flex items-center justify-between gap-2">
                              <span
                                className={cn(
                                  "truncate text-sm",
                                  unread ? "font-bold text-foreground" : "font-normal text-muted-foreground"
                                )}
                              >
                                {msg.from}
                              </span>
                              <span
                                className={cn(
                                  "flex shrink-0 items-center gap-1.5 text-xs",
                                  unread ? "font-bold text-foreground" : "text-muted-foreground"
                                )}
                              >
                                {/* A replied email shows REPLIED in place of READ. The
                                    customer's follow-up is a new message, so it
                                    arrives as UNREAD on its own row. */}
                                {!inTrash &&
                                  (unread ? (
                                    <span className="rounded bg-primary px-1.5 py-px text-[10px] font-bold tracking-wide text-primary-foreground">
                                      UNREAD
                                    </span>
                                  ) : msg.replied ? (
                                    <span className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-1.5 py-px text-[10px] font-semibold tracking-wide text-primary">
                                      <CircleCheck className="size-3" />
                                      REPLIED
                                    </span>
                                  ) : (
                                    <span className="rounded border border-border bg-background/60 px-1.5 py-px text-[10px] font-medium tracking-wide text-muted-foreground">
                                      READ
                                    </span>
                                  ))}
                                {formatDate(msg.date)}
                              </span>
                            </span>
                            <span
                              className={cn(
                                "truncate pr-8 text-sm",
                                unread ? "font-semibold text-foreground" : "text-muted-foreground"
                              )}
                            >
                              {msg.subject || "(no subject)"}
                            </span>
                          </button>
                          {canEdit && !inTrash && (
                            <button
                              type="button"
                              onClick={() => handleSetSeen(msg.uid, unread)}
                              title={unread ? "Mark as read" : "Mark as unread"}
                              aria-label={unread ? "Mark as read" : "Mark as unread"}
                              className="absolute right-3 bottom-2 z-20 hidden size-7 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm ring-1 ring-border group-hover:inline-flex hover:text-foreground focus-visible:inline-flex"
                            >
                              {unread ? <MailOpen className="size-4" /> : <Mail className="size-4" />}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background">
              {!selectedUid ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center text-muted-foreground">
                  <Mail className="size-8" />
                  <p className="mt-4 text-sm">Select a message to read it</p>
                </div>
              ) : isDetailLoading ? (
                <div className="flex flex-col gap-3 p-6">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="mt-4 h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : detailError ? (
                <div className="m-6 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {detailError}
                </div>
              ) : anchor && thread ? (
                <>
                  {canEdit && (
                    <div className="flex items-center gap-1 border-b border-border px-4 py-1.5">
                      {inTrash ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isMoving}
                          onClick={() => handleRestore(activeAccount, selectedUid)}
                        >
                          <ArchiveRestore className="size-4" />
                          {isMoving ? "Restoring…" : "Restore to Inbox"}
                        </Button>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isMoving}
                            onClick={handleTrash}
                            title="Move to Trash and block this sender"
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            {isMoving ? "Moving…" : "Delete"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetSeen(selectedUid, !selectedSeen)}
                            title={selectedSeen ? "Mark as unread" : "Mark as read"}
                            className="text-muted-foreground"
                          >
                            {selectedSeen ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                            {selectedSeen ? "Mark as unread" : "Mark as read"}
                          </Button>
                          <span className="ml-auto flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!anchor.replyAddress}
                              onClick={() => startReply("reply")}
                              title="Reply"
                              className="text-muted-foreground"
                            >
                              <Reply className="size-4" />
                              <span className="hidden lg:inline">Reply</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!anchor.replyAddress}
                              onClick={() => startReply("replyAll")}
                              title="Reply all"
                              className="text-muted-foreground"
                            >
                              <ReplyAll className="size-4" />
                              <span className="hidden lg:inline">Reply all</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => startReply("forward")}
                              title="Forward"
                              className="text-muted-foreground"
                            >
                              <Forward className="size-4" />
                              <span className="hidden lg:inline">Forward</span>
                            </Button>
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-5 pb-6">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                      <h2 className="text-xl break-words text-foreground">
                        {anchor.subject || "(no subject)"}
                      </h2>
                      {!inTrash &&
                        (selectedSeen ? (
                          <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium tracking-wide text-muted-foreground">
                            READ
                          </span>
                        ) : (
                          <span className="rounded bg-primary px-2 py-0.5 text-xs font-bold tracking-wide text-primary-foreground">
                            UNREAD
                          </span>
                        ))}
                    </div>

                    {sentNotice && (
                      <div className="mb-4 rounded-md border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
                        {sentNotice}
                      </div>
                    )}

                    <ThreadView key={currentThread} items={thread} anchorUid={selectedUid} />
                    {isThreadLoading && (
                      <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <RefreshCw className="size-3 animate-spin" />
                        Loading conversation…
                      </p>
                    )}

                    {!inTrash && canEdit && currentThread && (
                      <div className="mt-6">
                        <InlineReply
                          key={currentThread}
                          ref={inlineReplyRef}
                          send={MAIL_ACTIONS[activeAccount].send}
                          detail={anchor}
                          ownAddress={accounts.find((a) => a.id === activeAccount)?.label ?? ""}
                          initialDraft={drafts.get(currentThread)}
                          onDraftChange={(draft) => {
                            if (draft) drafts.set(currentThread, draft);
                            else drafts.delete(currentThread);
                          }}
                          onSent={handleSent}
                        />
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

