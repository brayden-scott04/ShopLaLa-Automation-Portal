"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useT } from "@/lib/i18n/client";
import { getLibraryMe, submitLibraryRequest } from "@/lib/actions/library";
import { LIBRARY_TARGETS, type TargetKey } from "@/lib/library/targets";
import { MAX_DESCRIPTION, type RequestStatus } from "@/lib/library/constants";
import { TargetBanner } from "./change-preview";
import { uploadToLibrary } from "./upload-file";

export interface SubmitForApprovalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: TargetKey;
  /** The file the page's import dialog just previewed. */
  file: File | null;
  /** Adapter options (e.g. Master List mode + the SKUs ticked in the page's own preview). */
  options?: Record<string, unknown>;
  /** One line describing what the page's preview showed, e.g. "12 added, 3 deleted". */
  summary?: string;
  /** Called when the confirmation is closed after a successful submit/apply, with the request's status. */
  onDone: (status: RequestStatus) => void;
}

/**
 * The last step of every page's Excel import: instead of applying straight away, the file goes to
 * the Central Library with a description, for a leader or admin to approve (and is backed up
 * when applied). Leaders and admins can "Apply now", which still goes through the Library.
 */
export function SubmitForApprovalDialog({
  open,
  onOpenChange,
  target,
  file,
  options,
  summary,
  onDone,
}: SubmitForApprovalProps) {
  const t = useT();
  const [me, setMe] = useState<{
    departments: string[];
    isApprover: boolean;
  } | null>(null);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState<{
    status: RequestStatus;
    message: string;
  } | null>(null);
  const department = LIBRARY_TARGETS[target].department;
  const inDepartment = me?.departments.includes(department) ?? true;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getLibraryMe().then((res) => !cancelled && res.data && setMe(res.data));
    return () => {
      cancelled = true;
    };
  }, [open]);

  function submit(applyNow: boolean) {
    if (!file) return;
    setError(null);
    if (!description.trim())
      return setError(t("library.errors.descriptionRequired"));
    startTransition(async () => {
      const { path, error: upError } = await uploadToLibrary(
        { kind: "data", department, target },
        file,
      );
      if (!path) return setError(upError);
      const { data, error: submitError } = await submitLibraryRequest({
        kind: "data",
        department,
        target,
        title: file.name.replace(/\.[^.]+$/, ""),
        description,
        path,
        fileName: file.name,
        mime: file.type || null,
        size: file.size,
        options,
        applyNow,
      });
      if (!data) return setError(submitError);
      if (data.error) return setError(data.error);
      const message =
        data.status === "approved"
          ? t("library.upload.applied")
          : data.status === "failed"
            ? t("library.upload.failed")
            : t("library.upload.submitted");
      setDescription("");
      setDone({ status: data.status, message });
    });
  }

  function close(next: boolean) {
    if (next) return onOpenChange(true);
    onOpenChange(false);
    if (done) {
      const status = done.status;
      setDone(null);
      onDone(status);
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        {done ? (
          <>
            <DialogHeader>
              <DialogTitle>{t("library.submit.title")}</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <div className="flex gap-2 rounded-lg border border-emerald-300/60 bg-emerald-50/60 p-3 text-sm text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <p>
                  {done.message}{" "}
                  <Link href="/library" className="underline">
                    {t("library.submit.openLibrary")}
                  </Link>
                </p>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button onClick={() => close(false)}>
                {t("library.submit.close")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{t("library.submit.title")}</DialogTitle>
              <DialogDescription>
                {t("library.submit.description")}{" "}
                <Link
                  href="/library"
                  className="text-primary hover:underline"
                  target="_blank"
                >
                  {t("nav.library")}
                </Link>
              </DialogDescription>
            </DialogHeader>
            <DialogBody className="space-y-3">
              <TargetBanner target={target} />
              {summary && (
                <p className="rounded-lg border bg-muted/30 p-3 text-sm">
                  {summary}
                </p>
              )}
              {file && (
                <p className="text-xs text-muted-foreground">
                  {t("library.submit.file", { file: file.name })}
                </p>
              )}
              {!inDepartment && (
                <p className="text-sm text-destructive">
                  {t("library.errors.notInDepartment")}
                </p>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="submit-desc">
                  {t("library.upload.descriptionLabel")}
                </Label>
                <Textarea
                  id="submit-desc"
                  rows={4}
                  value={description}
                  maxLength={MAX_DESCRIPTION}
                  placeholder={t("library.upload.descriptionPlaceholder")}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => close(false)}
              >
                {t("common.cancel")}
              </Button>
              {me?.isApprover && (
                <Button
                  variant="outline"
                  disabled={pending || !description.trim() || !inDepartment}
                  onClick={() => submit(true)}
                >
                  {t("library.upload.applyNow")}
                </Button>
              )}
              <Button
                disabled={
                  pending || !description.trim() || !file || !inDepartment
                }
                onClick={() => submit(false)}
              >
                {pending && <Loader2 className="animate-spin" />}
                {t("library.upload.submit")}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
