"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { approveLibraryRequest, cancelLibraryRequest, denyLibraryRequest, getLibraryRequest } from "@/lib/actions/library";
import { MAX_DENY_REASON, formatBytes, type LibraryRequestDetail } from "@/lib/library/constants";
import { ChangePreview, TargetBanner } from "./change-preview";
import { FileViewer } from "./file-viewer";
import { StatusBadge, usePageName } from "./shared";

type View = "changes" | "file";

/**
 * One request: who sent it, why, which page it affects, the file itself and (for a pending data
 * upload) the preview re-run against today's data. Leaders/admins approve or deny here; the
 * submitter can withdraw a pending request.
 */
export function ReviewDialog({ requestId, onClose, onChanged }: { requestId: string | null; onClose: () => void; onChanged: (message: string) => void }) {
  return (
    <Dialog open={requestId !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-4xl">{requestId && <ReviewBody key={requestId} id={requestId} onClose={onClose} onChanged={onChanged} />}</DialogContent>
    </Dialog>
  );
}

function ReviewBody({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: (message: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const pageName = usePageName();
  const [detail, setDetail] = useState<LibraryRequestDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [view, setView] = useState<View>("changes");
  const [denying, setDenying] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    getLibraryRequest(id).then((res) => {
      if (cancelled) return;
      if (res.data) setDetail(res.data);
      else setLoadError(res.error);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loadError) return <p className="p-6 text-sm text-destructive">{loadError}</p>;
  if (!detail) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const r = detail.request;
  const isData = r.kind !== "document";
  const changeSet = detail.live ?? r.preview;
  const fileUrl = `/api/library/files/${r.id}?which=file&inline=1`;
  const blocked = Boolean(detail.live?.blocking.length);

  const act = (fn: () => Promise<{ error: string | null }>, message: string) => {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (res.error) return setError(res.error);
      onChanged(message);
      onClose();
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex flex-wrap items-center gap-2">
          {r.title}
          <StatusBadge status={r.status} />
        </DialogTitle>
        <DialogDescription>
          {t(r.kind === "restore" ? "library.kind.restore" : isData ? "library.kind.data" : "library.kind.document")} ·{" "}
          {t(`library.departments.${r.department}`)} ·{" "}
          {t("library.review.submittedBy", { name: r.submittedBy ?? t("library.someone"), date: formatDate(locale, r.submittedAt, { dateStyle: "medium", timeStyle: "short" }) })}
        </DialogDescription>
      </DialogHeader>

      <DialogBody className="space-y-4">
        {isData && r.target && <TargetBanner target={r.target} />}
        {!isData && (
          <p className="text-sm">
            {r.pagePath ? (
              <>
                {t("library.review.linkedTo")}{" "}
                <Link href={r.pagePath} className="text-primary hover:underline" target="_blank">
                  {pageName(r.pagePath)}
                </Link>
              </>
            ) : (
              t("library.review.libraryOnly")
            )}
          </p>
        )}

        <div className="space-y-1">
          <Label>{t("library.review.description")}</Label>
          <p className="rounded-lg border bg-muted/30 p-3 text-sm whitespace-pre-wrap">{r.description}</p>
        </div>

        {r.status === "denied" && r.denyReason && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
            <p className="font-medium text-destructive">{t("library.review.deniedBecause", { name: r.decidedBy ?? t("library.someone") })}</p>
            <p className="mt-1 whitespace-pre-wrap">{r.denyReason}</p>
          </div>
        )}
        {r.status === "failed" && typeof r.result?.error === "string" && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {t("library.review.failedBecause", { error: r.result.error })}
          </p>
        )}

        {isData && (
          <SegmentedControl
            value={view}
            onValueChange={setView}
            options={[
              { value: "changes", label: t("library.review.tabChanges") },
              { value: "file", label: t("library.review.tabFile", { size: formatBytes(r.size) }) },
            ]}
          />
        )}

        {isData && view === "changes" && (
          <div className="space-y-2">
            {detail.live && (
              <p className="text-xs text-muted-foreground">{t("library.review.liveNote")}</p>
            )}
            {!detail.live && r.status === "pending" && detail.liveError && (
              <p className="text-sm text-destructive">{t("library.review.liveError", { error: detail.liveError })}</p>
            )}
            {!detail.live && r.status !== "pending" && <p className="text-xs text-muted-foreground">{t("library.review.storedNote")}</p>}
            {detail.changedSinceSubmit && (
              <div className="flex gap-2 rounded-lg border border-amber-300/60 bg-amber-50/60 p-3 text-sm text-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                {t("library.review.changedSinceSubmit")}
              </div>
            )}
            {changeSet ? <ChangePreview changeSet={changeSet} /> : null}
          </div>
        )}

        {(!isData || view === "file") &&
          (r.hasFile ? <FileViewer url={fileUrl} fileName={r.fileName} /> : <p className="text-sm text-muted-foreground">{t("library.review.filePruned")}</p>)}

        {denying && (
          <div className="space-y-1.5">
            <Label htmlFor="deny-reason">{t("library.review.denyReason")}</Label>
            <Textarea id="deny-reason" rows={3} maxLength={MAX_DENY_REASON} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("library.review.denyPlaceholder")} />
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </DialogBody>

      <DialogFooter>
        {detail.canCancel && !denying && (
          <Button variant="outline" disabled={pending} onClick={() => act(() => cancelLibraryRequest(r.id), t("library.review.cancelled"))}>
            {t("library.review.withdraw")}
          </Button>
        )}
        {detail.canDecide && !denying && (
          <>
            <Button variant="destructive" disabled={pending} onClick={() => setDenying(true)}>
              {t("library.review.deny")}
            </Button>
            <Button disabled={pending || blocked} onClick={() => act(() => approveLibraryRequest(r.id), t("library.review.approved"))}>
              {pending && <Loader2 className="animate-spin" />}
              {isData ? t("library.review.approveApply") : t("library.review.approvePublish")}
            </Button>
          </>
        )}
        {denying && (
          <>
            <Button variant="outline" disabled={pending} onClick={() => setDenying(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" disabled={pending} onClick={() => act(() => denyLibraryRequest(r.id, reason), t("library.review.denied"))}>
              {pending && <Loader2 className="animate-spin" />}
              {t("library.review.confirmDeny")}
            </Button>
          </>
        )}
      </DialogFooter>
    </>
  );
}
