"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MAX_FILE_BYTES, type SourcingFileKind } from "@/lib/sourcing-constants";

export const inputClass =
  "w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed read-only:bg-muted/40 read-only:focus:ring-0";

export const fileUrl = (id: string, download = false) => `/api/sourcing/files/${id}${download ? "?download=1" : ""}`;

/** Uploads one file into a slot (see app/api/sourcing/files/route.ts). */
export async function uploadSourcingFile(
  kind: SourcingFileKind,
  targetId: string,
  file: File
): Promise<{ data: { id: string; fileName: string } | null; error: string | null }> {
  if (file.size > MAX_FILE_BYTES) {
    return { data: null, error: `Files must be ${MAX_FILE_BYTES / 1024 / 1024} MB or smaller` };
  }
  const body = new FormData();
  body.set("file", file);
  body.set("kind", kind);
  body.set("targetId", targetId);
  try {
    const res = await fetch("/api/sourcing/files", { method: "POST", body });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { data: null, error: json.error ?? `Upload failed (${res.status})` };
    return { data: json.data, error: null };
  } catch {
    return { data: null, error: "Upload failed. Check your connection and try again." };
  }
}

/**
 * A text box that saves on blur (or Enter for single-line) when the value changed. Mirrors the
 * prototype's editable boxes; Escape reverts. Read-only for view-only staff and archived requests.
 */
export function SaveField({
  value,
  onSave,
  placeholder,
  readOnly,
  multiline,
  required,
  className,
  ariaLabel,
}: {
  value: string;
  onSave: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  multiline?: boolean;
  required?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const [draft, setDraft] = useState(value);
  // Follow the saved value when it changes from outside (refresh, another field's save).
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setDraft(value);
  }

  function commit() {
    const next = draft.trim();
    if (next !== value.trim()) onSave(next);
  }

  const shared = {
    value: draft,
    readOnly,
    placeholder: readOnly ? "" : placeholder,
    "aria-label": ariaLabel,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.key === "Escape") {
        setDraft(value);
        (e.target as HTMLElement).blur();
      } else if (e.key === "Enter" && (!multiline || !e.shiftKey)) {
        e.preventDefault();
        (e.target as HTMLElement).blur();
      }
    },
  };

  return (
    <div className={cn("relative", className)}>
      {multiline ? (
        <textarea {...shared} rows={2} className={cn(inputClass, "min-h-9 resize-y", required && "pr-5")} />
      ) : (
        <input {...shared} className={cn(inputClass, required && "pr-5")} />
      )}
      {required && <RequiredMark className="top-1.5 right-1.5" />}
    </div>
  );
}

export function RequiredMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute text-sm font-bold leading-none text-destructive", className)}>
      *
    </span>
  );
}

/** Labelled field used in the detail grids and dialogs. */
export function Field({
  label,
  required,
  wide,
  children,
}: {
  label: React.ReactNode;
  required?: boolean;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted-foreground", wide && "sm:col-span-2 lg:col-span-3")}>
      <span>
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </span>
      {children}
    </label>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  busy,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A user-uploaded image from our own API. Plain <img>: these are auth-gated API responses. */
export function SourcingImg({ id, alt, className, onClick }: { id: string; alt: string; className?: string; onClick?: () => void }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={fileUrl(id)} alt={alt} loading="lazy" onClick={onClick} className={cn("object-contain", className)} />;
}
