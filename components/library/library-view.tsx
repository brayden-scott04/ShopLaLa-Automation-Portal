"use client";

import { useCallback, useState, useTransition, type CSSProperties } from "react";
import Link from "next/link";
import {
  ArchiveRestore,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  History,
  Inbox,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useVisiblePolling } from "@/lib/use-visible-polling";
import { getLibraryOverview, listPendingRequests, removeLibraryDocument } from "@/lib/actions/library";
import { LIBRARY_TARGETS, targetsForDepartment } from "@/lib/library/targets";
import {
  DEPARTMENT_COLOR_VAR,
  LIBRARY_DEPARTMENTS,
  fileExtension,
  formatBytes,
  type LibraryDepartment,
  type LibraryDocument,
  type LibraryOverview,
  type LibraryRequest,
  type LibraryTargetStatus,
} from "@/lib/library/constants";
import { UploadDialog, type UploadDialogProps } from "./upload-dialog";
import { ReviewDialog } from "./review-dialog";
import { RestoreDialog } from "./restore-dialog";
import { StatusBadge, usePageName } from "./shared";

type UploadPreset = Pick<UploadDialogProps, "initialKind" | "initialDepartment" | "initialTarget">;

export function LibraryView({ initial, loadError, initialRequestId }: { initial: LibraryOverview | null; loadError: string | null; initialRequestId: string | null }) {
  const t = useT();
  const [data, setData] = useState<LibraryOverview | null>(initial);
  const [department, setDepartment] = useState<LibraryDepartment>(initial?.myDepartments[0] ?? "marketOps");
  const [upload, setUpload] = useState<UploadPreset | null>(null);
  const [reviewId, setReviewId] = useState<string | null>(initialRequestId);
  const [restoring, setRestoring] = useState<LibraryRequest | null>(null);
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await getLibraryOverview();
    if (res.data) setData(res.data);
  }, []);
  useVisiblePolling(refresh, 60_000);

  const done = (msg: string) => {
    setMessage(msg);
    refresh();
  };

  if (!data) return <p className="p-6 text-sm text-destructive md:p-8">{loadError ?? t("library.loadError")}</p>;
  const canUpload = data.myDepartments.length > 0;

  return (
    <div className="space-y-6 px-6 pb-10 md:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={!canUpload} onClick={() => setUpload({ initialDepartment: data.myDepartments.includes(department) ? department : undefined })}>
          <Upload /> {t("library.uploadButton")}
        </Button>
        {data.isApprover && (
          <Button variant="outline" onClick={() => setRequestsOpen(true)}>
            <ClipboardCheck /> {t("library.requestsButton")}
            {data.pendingCount > 0 && <Badge className="ml-1">{data.pendingCount}</Badge>}
          </Button>
        )}
        <p className="text-sm text-muted-foreground">
          {canUpload
            ? t("library.yourDepartments", { list: data.myDepartments.map((d) => t(`library.departments.${d}`)).join(", ") })
            : t("library.noDepartment")}
        </p>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-300/60 bg-emerald-50/60 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200">
          <span>{message}</span>
          <button type="button" className="text-xs underline" onClick={() => setMessage(null)}>
            {t("library.dismiss")}
          </button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <div className="flex flex-wrap gap-2">
            {LIBRARY_DEPARTMENTS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDepartment(d)}
                style={{ "--dept": `var(${DEPARTMENT_COLOR_VAR[d]})` } as CSSProperties}
                className={cn(
                  "flex items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm font-medium transition-colors",
                  department === d ? "border-[var(--dept)] bg-[color-mix(in_oklch,var(--dept),transparent_88%)]" : "border-transparent bg-muted/50 hover:bg-muted"
                )}
              >
                <span className="size-2.5 rounded-full bg-[var(--dept)]" />
                {t(`library.departments.${d}`)}
                {data.myDepartments.includes(d) && <Badge variant="outline">{t("library.yours")}</Badge>}
              </button>
            ))}
          </div>

          <DepartmentSection
            department={department}
            data={data}
            onUpload={setUpload}
            onRestore={setRestoring}
            onOpen={setReviewId}
            onChanged={done}
          />
        </div>

        <RecentActivity data={data} onOpen={setReviewId} />
      </div>

      <UploadDialog
        open={upload !== null}
        onOpenChange={(o) => !o && setUpload(null)}
        myDepartments={data.myDepartments}
        isApprover={data.isApprover}
        {...upload}
        onDone={done}
      />
      <ReviewDialog requestId={reviewId} onClose={() => setReviewId(null)} onChanged={done} />
      <RestoreDialog backup={restoring} onClose={() => setRestoring(null)} onDone={done} />
      {data.isApprover && (
        <RequestsSheet
          open={requestsOpen}
          onOpenChange={setRequestsOpen}
          onOpen={(id) => {
            setRequestsOpen(false);
            setReviewId(id);
          }}
        />
      )}
    </div>
  );
}

function DepartmentSection({
  department,
  data,
  onUpload,
  onRestore,
  onOpen,
  onChanged,
}: {
  department: LibraryDepartment;
  data: LibraryOverview;
  onUpload: (preset: UploadPreset) => void;
  onRestore: (backup: LibraryRequest) => void;
  onOpen: (id: string) => void;
  onChanged: (message: string) => void;
}) {
  const t = useT();
  const mine = data.myDepartments.includes(department);
  const targets = targetsForDepartment(department);
  const statusOf = new Map(data.targets.map((s) => [s.key, s]));
  const documents = data.documents.filter((d) => d.department === department);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="size-4" /> {t("library.dataPages")}
          </CardTitle>
          <CardDescription>{t("library.dataPagesHint")}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {targets.map((tg) => (
            <TargetCard
              key={tg.key}
              status={statusOf.get(tg.key)!}
              canUpload={mine}
              isApprover={data.isApprover}
              onUpload={() => onUpload({ initialKind: "data", initialTarget: tg.key })}
              onRestore={onRestore}
              onOpen={onOpen}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-4" /> {t("library.documents")}
              </CardTitle>
              <CardDescription>{t("library.documentsHint")}</CardDescription>
            </div>
            <Button size="sm" variant="outline" disabled={!mine} onClick={() => onUpload({ initialKind: "document", initialDepartment: department })}>
              <Upload /> {t("library.uploadDocument")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{t("library.noDocuments")}</p>
          ) : (
            <ul className="divide-y">
              {documents.map((d) => (
                <DocumentRow key={d.id} doc={d} isApprover={data.isApprover} onChanged={onChanged} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TargetCard({
  status,
  canUpload,
  isApprover,
  onUpload,
  onRestore,
  onOpen,
}: {
  status: LibraryTargetStatus;
  canUpload: boolean;
  isApprover: boolean;
  onUpload: () => void;
  onRestore: (backup: LibraryRequest) => void;
  onOpen: (id: string) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const info = LIBRARY_TARGETS[status.key];
  const hasAccess = status.access !== "none";
  const date = (v: string) => formatDate(locale, v, { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          {hasAccess ? (
            <Link href={info.href} className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary">
              {t.dynamic(`library.targets.${status.key}.name`, status.key)}
              <ExternalLink className="size-3" />
            </Link>
          ) : (
            <span className="font-medium">{t.dynamic(`library.targets.${status.key}.name`, status.key)}</span>
          )}
          {status.pending > 0 && <Badge className="border-0 bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t("library.pendingCount", { count: status.pending })}</Badge>}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{t.dynamic(`library.targets.${status.key}.updates`, "")}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {status.lastUpdatedAt
            ? t("library.lastUpdated", { date: date(status.lastUpdatedAt), name: status.lastUpdatedBy ?? t("library.someone") })
            : t("library.neverUpdated")}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={!canUpload} onClick={onUpload} title={canUpload ? undefined : t("library.notYourDepartment")}>
          <Upload /> {t("library.uploadUpdate")}
        </Button>
        {hasAccess && info.templateHref && (
          <Button size="sm" variant="outline" nativeButton={false} render={<a href={info.templateHref} />}>
            <Download /> {t("library.template")}
          </Button>
        )}
        {hasAccess && info.exportHref && (
          <Button size="sm" variant="outline" nativeButton={false} render={<a href={info.exportHref} />}>
            <Download /> {t("library.exportCurrent")}
          </Button>
        )}
      </div>

      <div className="border-t pt-2">
        <p className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <History className="size-3" /> {t("library.backups", { count: status.backups.length })}
        </p>
        {status.backups.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("library.noBackups")}</p>
        ) : (
          <ul className="space-y-1">
            {status.backups.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <button type="button" className="text-left hover:text-primary hover:underline" onClick={() => onOpen(b.id)}>
                  {b.decidedAt ? date(b.decidedAt) : ""} · {b.kind === "restore" ? t("library.kind.restore") : b.fileName}
                </button>
                {b.status === "failed" && <StatusBadge status="failed" />}
                <a className="text-primary hover:underline" href={`/api/library/files/${b.id}?which=snapshot`}>
                  {t("library.downloadBackup")}
                </a>
                {isApprover && (
                  <button type="button" className="inline-flex items-center gap-0.5 text-primary hover:underline" onClick={() => onRestore(b)}>
                    <ArchiveRestore className="size-3" /> {t("library.restoreButton")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function DocumentRow({ doc, isApprover, onChanged }: { doc: LibraryDocument; isApprover: boolean; onChanged: (message: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const pageName = usePageName();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const inline = fileExtension(doc.fileName) === "pdf";

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-medium">{doc.title}</p>
        {doc.description && <p className="mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground">{doc.description}</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          {doc.fileName} · {formatBytes(doc.size)} · {t("library.publishedBy", { name: doc.publishedBy ?? t("library.someone"), date: formatDate(locale, doc.publishedAt, { dateStyle: "medium" }) })}
          {doc.pagePath && (
            <>
              {" · "}
              <Link href={doc.pagePath} className="text-primary hover:underline">
                {pageName(doc.pagePath)}
              </Link>
            </>
          )}
        </p>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="outline" nativeButton={false} render={<a href={`/api/library/documents/${doc.id}${inline ? "?inline=1" : ""}`} target={inline ? "_blank" : undefined} rel="noreferrer" />}>
          {inline ? <ExternalLink /> : <Download />} {inline ? t("library.open") : t("library.download")}
        </Button>
        {isApprover &&
          (confirming ? (
            <Button
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await removeLibraryDocument(doc.id);
                  if (res.error) return setError(res.error);
                  onChanged(t("library.documentRemoved"));
                })
              }
            >
              {t("library.confirmRemove")}
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setConfirming(true)} aria-label={t("library.removeDocument")}>
              <Trash2 />
            </Button>
          ))}
      </div>
    </li>
  );
}

function requestName(t: ReturnType<typeof useT>, r: LibraryRequest): string {
  return r.target ? t.dynamic(`library.targets.${r.target}.name`, r.target) : r.title;
}

function RecentActivity({ data, onOpen }: { data: LibraryOverview; onOpen: (id: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const items = filter === "mine" ? data.recent.filter((r) => r.submittedBy === data.me) : data.recent;

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Inbox className="size-4" /> {t("library.recent")}
        </CardTitle>
        <CardDescription>{t("library.recentHint")}</CardDescription>
        <SegmentedControl
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: "all", label: t("library.filterAll") },
            { value: "mine", label: t("library.filterMine") },
          ]}
        />
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("library.noActivity")}</p>
        ) : (
          <ul className="space-y-2">
            {items.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => onOpen(r.id)} className="w-full rounded-lg border p-3 text-left text-sm hover:bg-muted/40">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium">{requestName(t, r)}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  {r.target && r.kind !== "restore" && <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.title}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t(r.kind === "restore" ? "library.kind.restore" : r.kind === "data" ? "library.kind.data" : "library.kind.document")} ·{" "}
                    {t("library.activityBy", { name: r.submittedBy ?? t("library.someone"), date: formatDate(locale, r.submittedAt, { dateStyle: "medium", timeStyle: "short" }) })}
                  </p>
                  {r.decidedAt && r.decidedBy && r.status !== "pending" && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t(`library.decided.${r.status === "cancelled" ? "cancelled" : r.status === "denied" ? "denied" : "approved"}`, {
                        name: r.decidedBy,
                        date: formatDate(locale, r.decidedAt, { dateStyle: "medium", timeStyle: "short" }),
                      })}
                    </p>
                  )}
                  {r.status === "denied" && r.denyReason && (
                    <p className="mt-1 rounded bg-destructive/5 px-2 py-1 text-xs text-destructive">{t("library.reason", { reason: r.denyReason })}</p>
                  )}
                  {r.preview && r.status === "pending" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("library.changeSummary", { added: r.preview.summary.added, updated: r.preview.summary.updated, deleted: r.preview.summary.deleted })}
                    </p>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Leaders/admins: every pending request, oldest first. */
function RequestsSheet({ open, onOpenChange, onOpen }: { open: boolean; onOpenChange: (o: boolean) => void; onOpen: (id: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const [items, setItems] = useState<LibraryRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listPendingRequests().then((res) => {
      if (res.data) setItems(res.data);
      else setError(res.error);
    });
  }, []);

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (o) load();
      }}
    >
      <SheetContent side="right" className="flex flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{t("library.requestsTitle")}</SheetTitle>
          <SheetDescription>{t("library.requestsHint")}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 pb-4">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {items?.length === 0 && <p className="text-sm text-muted-foreground">{t("library.noRequests")}</p>}
          {items?.map((r) => (
            <button key={r.id} type="button" onClick={() => onOpen(r.id)} className="w-full rounded-lg border p-3 text-left text-sm hover:bg-muted/40">
              <p className="font-medium">
                {r.target ? t("library.requestForPage", { page: requestName(t, r) }) : t("library.requestDocument", { title: r.title })}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t(`library.departments.${r.department}`)} · {r.fileName} ·{" "}
                {t("library.activityBy", { name: r.submittedBy ?? t("library.someone"), date: formatDate(locale, r.submittedAt, { dateStyle: "medium", timeStyle: "short" }) })}
              </p>
              <p className="mt-1 line-clamp-2 text-xs">{r.description}</p>
              {r.preview && (
                <p className="mt-1 text-xs font-medium">
                  {t("library.changeSummary", { added: r.preview.summary.added, updated: r.preview.summary.updated, deleted: r.preview.summary.deleted })}
                </p>
              )}
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

