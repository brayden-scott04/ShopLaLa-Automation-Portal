"use client";

import { useEffect, useState } from "react";
import { Ban, Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  addBlockedSender,
  listBlockedSenders,
  removeBlockedSender,
  updateBlockedSender,
} from "@/lib/actions/mail-blocklist";
import { BLOCK_NOTE_MAX, type BlockedSender } from "@/lib/mail-blocklist-constants";

const ACCOUNT_NAMES: Record<string, string> = { titan: "info@lalagreen.com", yahoo: "cs_shoplala@yahoo.com" };

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Company Inbox → "Blocked senders": every address whose new mail is moved straight to
 * Trash. Deleting an email adds its sender here; staff with edit access can also add, edit
 * and remove addresses. View-only staff see the list read-only.
 */
export function BlockedSendersDialog({
  open,
  onOpenChange,
  canEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canEdit: boolean;
}) {
  const [entries, setEntries] = useState<BlockedSender[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const [newAddress, setNewAddress] = useState("");
  const [newNote, setNewNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAddress, setEditAddress] = useState("");
  const [editNote, setEditNote] = useState("");
  const [rowError, setRowError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  useEffect(() => {
    // Reloaded on every open, so entries added by deletes since last time show up.
    if (!open) return;
    listBlockedSenders().then(({ data, error }) => {
      setLoadError(error);
      if (!error) setEntries(data ?? []);
    });
  }, [open]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newAddress.trim()) return;
    setAdding(true);
    setFormError(null);
    addBlockedSender({ address: newAddress, note: newNote }).then(({ data, error }) => {
      setAdding(false);
      if (error || !data) {
        setFormError(error ?? "Failed to block this address");
        return;
      }
      setEntries((prev) => [data, ...(prev ?? [])]);
      setNewAddress("");
      setNewNote("");
    });
  }

  function startEdit(entry: BlockedSender) {
    setEditingId(entry.id);
    setEditAddress(entry.address);
    setEditNote(entry.note);
    setRowError(null);
    setConfirmRemoveId(null);
  }

  function handleSave(id: string) {
    setBusyId(id);
    setRowError(null);
    updateBlockedSender(id, { address: editAddress, note: editNote }).then(({ data, error }) => {
      setBusyId(null);
      if (error || !data) {
        setRowError(error ?? "Failed to save");
        return;
      }
      setEntries((prev) => (prev ?? []).map((e) => (e.id === id ? data : e)));
      setEditingId(null);
    });
  }

  function handleRemove(id: string) {
    setBusyId(id);
    setRowError(null);
    removeBlockedSender(id).then(({ error }) => {
      setBusyId(null);
      setConfirmRemoveId(null);
      if (error) {
        setRowError(error);
        return;
      }
      setEntries((prev) => (prev ?? []).filter((e) => e.id !== id));
    });
  }

  const q = query.trim().toLowerCase();
  const shown = (entries ?? []).filter(
    (e) => !q || e.address.includes(q) || e.note.toLowerCase().includes(q) || (e.sourceSubject ?? "").toLowerCase().includes(q)
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setEditingId(null);
          setConfirmRemoveId(null);
          setRowError(null);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Blocked senders</DialogTitle>
          <DialogDescription>
            New emails from these addresses go straight to Trash, in both mailboxes. Deleting an email adds its
            sender here. Restoring an email from Trash removes its sender.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-4">
          {canEdit && (
            <form onSubmit={handleAdd} className="flex flex-col gap-2 rounded-lg border border-border p-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="name@example.com"
                  aria-label="Email address to block"
                  className="sm:flex-1"
                />
                <Input
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Note (optional)"
                  aria-label="Note"
                  maxLength={BLOCK_NOTE_MAX}
                  className="sm:flex-1"
                />
                <Button type="submit" disabled={adding || !newAddress.trim()}>
                  <Plus className="size-4" />
                  {adding ? "Adding…" : "Block"}
                </Button>
              </div>
              {formError && <p className="text-sm text-destructive">{formError}</p>}
            </form>
          )}

          {entries && entries.length > 5 && (
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search blocked senders"
                aria-label="Search blocked senders"
                className="pl-8"
              />
            </div>
          )}

          {rowError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {rowError}
            </div>
          )}

          {loadError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {loadError}
            </div>
          ) : entries === null ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center text-muted-foreground">
              <Ban className="size-7" />
              <p className="mt-3 text-sm">No blocked senders yet.</p>
            </div>
          ) : shown.length === 0 ? (
            <p className="text-sm text-muted-foreground">No blocked senders match “{query}”.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {shown.map((entry) => {
                const editing = editingId === entry.id;
                const busy = busyId === entry.id;
                return (
                  <li key={entry.id} className="flex flex-col gap-1.5 px-3 py-2.5">
                    {editing ? (
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Input
                          value={editAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          aria-label="Email address"
                          className="sm:flex-1"
                          autoFocus
                        />
                        <Input
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="Note (optional)"
                          aria-label="Note"
                          maxLength={BLOCK_NOTE_MAX}
                          className="sm:flex-1"
                        />
                        <div className="flex gap-1">
                          <Button size="sm" disabled={busy} onClick={() => handleSave(entry.id)}>
                            <Check className="size-4" />
                            Save
                          </Button>
                          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setEditingId(null)}>
                            <X className="size-4" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{entry.address}</p>
                          {entry.note && <p className="text-sm break-words text-muted-foreground">{entry.note}</p>}
                        </div>
                        {canEdit && (
                          <div className="flex shrink-0 items-center gap-1">
                            {confirmRemoveId === entry.id ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={busy}
                                  onClick={() => handleRemove(entry.id)}
                                >
                                  {busy ? "Removing…" : "Unblock"}
                                </Button>
                                <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmRemoveId(null)}>
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() => startEdit(entry)}
                                  title="Edit"
                                  aria-label={`Edit ${entry.address}`}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                <Button
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setConfirmRemoveId(entry.id);
                                    setEditingId(null);
                                  }}
                                  title="Unblock"
                                  aria-label={`Unblock ${entry.address}`}
                                  className="text-muted-foreground hover:text-destructive"
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    <p className={cn("text-xs text-muted-foreground", editing && "mt-0.5")}>
                      {entry.source === "auto_delete"
                        ? `Blocked when ${entry.addedBy ?? "someone"} deleted ${
                            entry.sourceSubject ? `“${entry.sourceSubject}”` : "an email"
                          }${entry.sourceAccount ? ` (${ACCOUNT_NAMES[entry.sourceAccount] ?? entry.sourceAccount})` : ""}`
                        : `Added by ${entry.addedBy ?? "someone"}`}{" "}
                      on {formatDay(entry.createdAt)}
                      {entry.blockedCount > 0 &&
                        ` · ${entry.blockedCount} ${entry.blockedCount === 1 ? "email" : "emails"} moved to Trash${
                          entry.lastBlockedAt ? `, last ${formatDay(entry.lastBlockedAt)}` : ""
                        }`}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
