"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { previewLibraryRestore, restoreLibraryBackup } from "@/lib/actions/library";
import type { ChangeSet } from "@/lib/library/changeset";
import type { LibraryRequest } from "@/lib/library/constants";
import { LIBRARY_TARGETS } from "@/lib/library/targets";
import { ChangePreview } from "./change-preview";

/**
 * Restore a page to how it was just before an upload was applied. Shows what the restore would
 * change against today's data before anything is written.
 */
export function RestoreDialog({ backup, onClose, onDone }: { backup: LibraryRequest | null; onClose: () => void; onDone: (message: string) => void }) {
  return (
    <Dialog open={backup !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl">{backup && <RestoreBody key={backup.id} backup={backup} onClose={onClose} onDone={onDone} />}</DialogContent>
    </Dialog>
  );
}

function RestoreBody({ backup, onClose, onDone }: { backup: LibraryRequest; onClose: () => void; onDone: (message: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const [changeSet, setChangeSet] = useState<ChangeSet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const target = backup.target!;

  useEffect(() => {
    let cancelled = false;
    previewLibraryRestore(backup.id).then((res) => {
      if (cancelled) return;
      if (res.data) setChangeSet(res.data);
      else setError(res.error);
    });
    return () => {
      cancelled = true;
    };
  }, [backup.id]);

  function restore() {
    setError(null);
    startTransition(async () => {
      const { data, error: restoreError } = await restoreLibraryBackup(backup.id);
      if (!data || restoreError) return setError(restoreError ?? t("library.errors.submitFailed"));
      onDone(t("library.restore.done"));
      onClose();
    });
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("library.restore.title", { page: t.dynamic(`library.targets.${target}.name`, target) })}</DialogTitle>
        <DialogDescription>
          {t("library.restore.description", {
            date: backup.decidedAt ? formatDate(locale, backup.decidedAt, { dateStyle: "medium", timeStyle: "short" }) : "",
            file: backup.fileName,
          })}
        </DialogDescription>
      </DialogHeader>
      <DialogBody className="space-y-3">
        {!LIBRARY_TARGETS[target].restoreRemovesRows && <p className="text-sm text-muted-foreground">{t("library.restore.keepsNewRows")}</p>}
        {changeSet ? <ChangePreview changeSet={changeSet} target={target} /> : !error && <Skeleton className="h-48 w-full" />}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" disabled={pending} onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button disabled={pending || !changeSet || changeSet.blocking.length > 0} onClick={restore}>
          {pending && <Loader2 className="animate-spin" />}
          {t("library.restore.confirm")}
        </Button>
      </DialogFooter>
    </>
  );
}
