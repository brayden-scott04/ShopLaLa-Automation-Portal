"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n/client";
import { useLocalizedNav } from "@/lib/i18n/nav";
import { cn } from "@/lib/utils";
import { previewLibraryUpload, submitLibraryRequest } from "@/lib/actions/library";
import type { ChangeSet } from "@/lib/library/changeset";
import { LIBRARY_TARGETS, targetsForDepartment, type TargetKey } from "@/lib/library/targets";
import {
  DATA_EXTENSIONS,
  DOCUMENT_EXTENSIONS,
  LIBRARY_DEPARTMENTS,
  MAX_DESCRIPTION,
  formatBytes,
  isAllowedFile,
  maxBytes,
  type LibraryDepartment,
} from "@/lib/library/constants";
import { ChangePreview } from "./change-preview";
import { uploadToLibrary } from "./upload-file";

export const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50";

type Kind = "data" | "document";
type Step = "setup" | "preview" | "details";

export interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  myDepartments: LibraryDepartment[];
  isApprover: boolean;
  initialKind?: Kind;
  initialDepartment?: LibraryDepartment;
  initialTarget?: TargetKey;
  onDone: (message: string) => void;
}

/**
 * Upload to the Central Library, in steps: choose what it is (data update for a page, or a
 * document) and the file; for data, preview exactly what changes on the page; then describe the
 * upload and submit it for approval (leaders/admins can also apply it straight away).
 */
export function UploadDialog(props: UploadDialogProps) {
  // Remount on every open so each upload starts clean.
  return props.open ? <UploadDialogInner {...props} /> : null;
}

function UploadDialogInner({ open, onOpenChange, myDepartments, isApprover, initialKind, initialDepartment, initialTarget, onDone }: UploadDialogProps) {
  const t = useT();
  const nav = useLocalizedNav();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();

  const firstDept = initialTarget ? LIBRARY_TARGETS[initialTarget].department : (initialDepartment ?? myDepartments[0] ?? "marketOps");
  const [kind, setKind] = useState<Kind>(initialKind ?? (initialTarget ? "data" : "data"));
  const [department, setDepartment] = useState<LibraryDepartment>(firstDept);
  const [target, setTarget] = useState<TargetKey | "">(initialTarget ?? "");
  const [pagePath, setPagePath] = useState("");
  const [masterMode, setMasterMode] = useState<"append" | "overwrite">("append");
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<Step>("setup");
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);
  const [changeSet, setChangeSet] = useState<ChangeSet | null>(null);
  const [options, setOptions] = useState<Record<string, unknown>>({});
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const allowed = myDepartments.includes(department);
  const deptTargets = targetsForDepartment(department);
  const deptPages = useMemo(() => nav.find((g) => g.section === department)?.items ?? [], [nav, department]);
  const accept = (kind === "data" ? DATA_EXTENSIONS : DOCUMENT_EXTENSIONS).map((e) => `.${e}`).join(",");

  function pickFile(f: File | null) {
    setError(null);
    setUploadedPath(null);
    setChangeSet(null);
    if (!f) return setFile(null);
    if (!isAllowedFile(kind, f.name)) {
      setError(t(kind === "data" ? "library.errors.dataType" : "library.errors.documentType"));
      return setFile(null);
    }
    if (f.size > maxBytes(kind)) {
      setError(t("library.errors.tooLarge", { max: Math.round(maxBytes(kind) / 1024 / 1024) }));
      return setFile(null);
    }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  /** Uploads the file once; returns its storage path. */
  async function ensureUploaded(): Promise<string | null> {
    if (uploadedPath) return uploadedPath;
    if (!file) return null;
    const { path, error: upError } = await uploadToLibrary(
      { kind, department, target: kind === "data" ? (target as TargetKey) : null },
      file
    );
    if (!path) {
      setError(upError);
      return null;
    }
    setUploadedPath(path);
    return path;
  }

  function next() {
    setError(null);
    if (kind === "data" && !target) return setError(t("library.errors.pickPage"));
    if (!file) return setError(t("library.errors.pickFile"));
    startTransition(async () => {
      const path = await ensureUploaded();
      if (!path) return;
      if (kind === "document") return setStep("details");
      const opts = target === "master-list" ? { mode: masterMode } : {};
      const { data, error: planError } = await previewLibraryUpload({ path, fileName: file.name, target: target as TargetKey, options: opts });
      if (!data) return setError(planError);
      setChangeSet(data.changeSet);
      setOptions(data.options);
      setStep("preview");
    });
  }

  function submit(applyNow: boolean) {
    setError(null);
    if (!description.trim()) return setError(t("library.errors.descriptionRequired"));
    startTransition(async () => {
      const path = await ensureUploaded();
      if (!path || !file) return;
      const { data, error: submitError } = await submitLibraryRequest({
        kind,
        department,
        target: kind === "data" ? (target as TargetKey) : null,
        pagePath: kind === "document" ? pagePath || null : null,
        title,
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
      onDone(
        data.status === "approved"
          ? t("library.upload.applied")
          : data.status === "failed"
            ? t("library.upload.failed")
            : t("library.upload.submitted")
      );
      onOpenChange(false);
    });
  }

  const blocked = Boolean(changeSet?.blocking.length);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("library.upload.title")}</DialogTitle>
          <DialogDescription>
            {t(step === "setup" ? "library.upload.stepSetup" : step === "preview" ? "library.upload.stepPreview" : "library.upload.stepDetails")}
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="space-y-4">
          {step === "setup" && (
            <>
              <SegmentedControl
                value={kind}
                onValueChange={(k) => {
                  setKind(k);
                  pickFile(null);
                }}
                options={[
                  { value: "data", label: t("library.upload.kindData") },
                  { value: "document", label: t("library.upload.kindDocument") },
                ]}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{t("library.upload.department")}</Label>
                  <select
                    className={selectClass}
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value as LibraryDepartment);
                      setTarget("");
                      setPagePath("");
                    }}
                  >
                    {LIBRARY_DEPARTMENTS.map((d) => (
                      <option key={d} value={d} disabled={!myDepartments.includes(d)}>
                        {t(`library.departments.${d}`)}
                        {!myDepartments.includes(d) ? ` (${t("library.upload.notYours")})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {kind === "data" ? (
                  <div className="space-y-1.5">
                    <Label>{t("library.upload.page")}</Label>
                    <select className={selectClass} value={target} onChange={(e) => setTarget(e.target.value as TargetKey)} disabled={!allowed}>
                      <option value="">{t("library.upload.pickPage")}</option>
                      {deptTargets.map((tg) => (
                        <option key={tg.key} value={tg.key}>
                          {t.dynamic(`library.targets.${tg.key}.name`, tg.key)}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label>{t("library.upload.linkPage")}</Label>
                    <select className={selectClass} value={pagePath} onChange={(e) => setPagePath(e.target.value)} disabled={!allowed}>
                      <option value="">{t("library.upload.noLink")}</option>
                      {deptPages.map((p) => (
                        <option key={p.href} value={p.href}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {!allowed && <p className="text-sm text-destructive">{t("library.errors.notInDepartment")}</p>}

              {kind === "data" && target && (
                <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                  <p className="font-medium">{t.dynamic(`library.targets.${target}.name`, target)}</p>
                  <p className="mt-1 text-muted-foreground">{t.dynamic(`library.targets.${target}.updates`, "")}</p>
                  {target === "master-list" && (
                    <div className="mt-3 space-y-1.5">
                      <p className="text-xs font-medium text-foreground">{t("library.upload.masterMode")}</p>
                      <SegmentedControl
                        value={masterMode}
                        onValueChange={setMasterMode}
                        options={[
                          { value: "append", label: t("library.upload.masterAppend") },
                          { value: "overwrite", label: t("library.upload.masterOverwrite") },
                        ]}
                      />
                    </div>
                  )}
                </div>
              )}

              {kind === "document" && (
                <p className="text-xs text-muted-foreground">{t("library.upload.documentHint")}</p>
              )}

              <button
                type="button"
                disabled={!allowed}
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (allowed) pickFile(e.dataTransfer.files?.[0] ?? null);
                }}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-sm text-muted-foreground transition-colors hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-50",
                  file && "border-primary/40 bg-primary/5 text-foreground"
                )}
              >
                <FileUp className="size-6" />
                {file ? (
                  <span className="font-medium">
                    {file.name} · {formatBytes(file.size)}
                  </span>
                ) : (
                  <span>{t("library.upload.dropFile", { types: accept.replaceAll(",", ", "), max: Math.round(maxBytes(kind) / 1024 / 1024) })}</span>
                )}
              </button>
              <input ref={fileInput} type="file" accept={accept} className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
            </>
          )}

          {step === "preview" && changeSet && <ChangePreview changeSet={changeSet} target={target as TargetKey} />}

          {step === "details" && (
            <div className="space-y-3">
              {kind === "data" && target && changeSet && (
                <p className="rounded-lg border bg-muted/30 p-3 text-sm">
                  {t("library.upload.summary", {
                    page: t.dynamic(`library.targets.${target}.name`, target),
                    added: changeSet.summary.added,
                    updated: changeSet.summary.updated,
                    deleted: changeSet.summary.deleted,
                  })}
                </p>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="lib-title">{t("library.upload.titleLabel")}</Label>
                <Input id="lib-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lib-desc">{t("library.upload.descriptionLabel")}</Label>
                <Textarea
                  id="lib-desc"
                  rows={5}
                  value={description}
                  maxLength={MAX_DESCRIPTION}
                  placeholder={t("library.upload.descriptionPlaceholder")}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </DialogBody>

        <DialogFooter>
          {step !== "setup" && (
            <Button variant="outline" disabled={pending} onClick={() => setStep(step === "details" && kind === "data" ? "preview" : "setup")}>
              {t("library.upload.back")}
            </Button>
          )}
          {step === "setup" && (
            <Button disabled={pending || !allowed || !file} onClick={next}>
              {pending && <Loader2 className="animate-spin" />}
              {kind === "data" ? t("library.upload.previewChanges") : t("library.upload.next")}
            </Button>
          )}
          {step === "preview" && (
            <Button disabled={pending || blocked} onClick={() => setStep("details")}>
              {t("library.upload.next")}
            </Button>
          )}
          {step === "details" && (
            <>
              {isApprover && (
                <Button variant="outline" disabled={pending || !description.trim()} onClick={() => submit(true)}>
                  {t("library.upload.applyNow")}
                </Button>
              )}
              <Button disabled={pending || !description.trim()} onClick={() => submit(false)}>
                {pending && <Loader2 className="animate-spin" />}
                {t("library.upload.submit")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
