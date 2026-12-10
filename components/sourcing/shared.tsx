"use client";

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
import { useT } from "@/lib/i18n/client";
import type { Translator } from "@/lib/i18n/translate";
import { MAX_FILE_BYTES, isHttpUrl, isQuoteStatus, type SourcingFileKind } from "@/lib/sourcing-constants";

export const inputClass =
  "w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed read-only:bg-muted/40 read-only:focus:ring-0";

export const QUOTE_TEMPLATE_URL = "/sourcing/quote-template.xlsx";
export const QUOTE_TEMPLATE_NAME = "新品寻源_空白报价模板_含合并填写示例.xlsx";

export const fileUrl = (id: string, download = false) => `/api/sourcing/files/${id}${download ? "?download=1" : ""}`;

/** A quote's photo: an uploaded file, or a web link given in the Excel. */
export function quotePhotoSrc(q: { imageId: string | null; imageUrl: string }): string | null {
  if (q.imageId) return fileUrl(q.imageId);
  return isHttpUrl(q.imageUrl) ? q.imageUrl : null;
}

/** Known statuses are translated; anything typed in the Excel is shown as written. */
export function statusLabel(t: Translator, status: string): string {
  return isQuoteStatus(status) ? t(`sourcing.statuses.${status}`) : status;
}

/** Uploads one file into a slot (see app/api/sourcing/files/route.ts). */
export async function uploadSourcingFile(
  t: Translator,
  kind: SourcingFileKind,
  targetId: string,
  file: Blob,
  options: { fileName?: string; alsoQuoteIds?: string[] } = {}
): Promise<{ data: { id: string; fileName: string } | null; error: string | null }> {
  if (file.size > MAX_FILE_BYTES) {
    return { data: null, error: t("sourcing.errors.fileTooLarge", { mb: MAX_FILE_BYTES / 1024 / 1024 }) };
  }
  const body = new FormData();
  body.set("file", file, options.fileName ?? (file instanceof File ? file.name : "file"));
  body.set("kind", kind);
  body.set("targetId", targetId);
  if (options.alsoQuoteIds?.length) body.set("alsoQuoteIds", options.alsoQuoteIds.join(","));
  try {
    const res = await fetch("/api/sourcing/files", { method: "POST", body });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { data: null, error: json.error ?? t("sourcing.errors.uploadFailed", { status: res.status }) };
    return { data: json.data, error: null };
  } catch {
    return { data: null, error: t("sourcing.errors.uploadNetwork") };
  }
}

/** Labelled field used in the dialogs. */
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
    <label className={cn("flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted-foreground", wide && "sm:col-span-2")}>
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
  confirmLabel,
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
  const t = useT();
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <Button variant="destructive" onClick={onConfirm} disabled={busy}>
            {busy ? t("common.deleting") : (confirmLabel ?? t("sourcing.confirm"))}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A user-uploaded image from our own API (or an Excel-given link). Plain <img>: auth-gated responses. */
export function SourcingImg({ src, alt, className }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" className={cn("object-contain", className)} />;
}

/** Amber notice inside dialogs. */
export function FormError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
      {children}
    </p>
  );
}
