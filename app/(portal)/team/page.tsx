"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarClock, ChartColumnBig, Pencil, Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser, getStaffDirectory, updateJobRole } from "@/lib/actions/staff";
import { canManageProfiles, type Role } from "@/lib/roles";
import { useT } from "@/lib/i18n/client";

type DirectoryEntry = {
  id: string;
  username: string;
  role: Role;
  job_role: string | null;
};

/** Admin-only: plain text until clicked, then an input that saves on blur or Enter (Escape cancels). */
function JobRoleEditor({
  member,
  onSaved,
  onError,
}: {
  member: DirectoryEntry;
  onSaved: (jobRole: string | null) => void;
  onError: (error: string) => void;
}) {
  const t = useT();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // Some browsers fire blur when the input unmounts; this stops Escape from saving.
  const cancelled = useRef(false);

  function startEditing() {
    cancelled.current = false;
    setValue(member.job_role ?? "");
    setIsEditing(true);
  }

  async function save() {
    if (cancelled.current) return;
    const next = value.trim();
    if (next === (member.job_role ?? "")) {
      setIsEditing(false);
      return;
    }
    setIsSaving(true);
    const { data, error } = await updateJobRole(member.id, next);
    setIsSaving(false);
    setIsEditing(false);
    if (error) onError(error);
    else onSaved(data?.job_role ?? null);
  }

  if (!isEditing) {
    return (
      <button
        type="button"
        onClick={startEditing}
        title={t("team.editJobRole")}
        className="group inline-flex items-center gap-1.5 text-left"
      >
        <span className={member.job_role ? "" : "text-muted-foreground"}>
          {member.job_role ?? t("team.addJobRole")}
        </span>
        <Pencil className="size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    );
  }

  return (
    <Input
      autoFocus
      value={value}
      maxLength={60}
      placeholder={t("team.addJobRole")}
      disabled={isSaving}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          cancelled.current = true;
          setIsEditing(false);
        }
      }}
      className="h-8 max-w-56"
    />
  );
}

export default function TeamPage() {
  const t = useT();
  const [staff, setStaff] = useState<DirectoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canSeeOverview, setCanSeeOverview] = useState(false);

  useEffect(() => {
    Promise.all([getStaffDirectory(), getCurrentUser()]).then(([{ data, error }, user]) => {
      if (error) setError(error);
      else setStaff((data as DirectoryEntry[]) ?? []);
      setIsAdmin(user?.role === "admin");
      setCanSeeOverview(!!user && canManageProfiles(user.role));
      setIsLoading(false);
    });
  }, []);

  return (
    <>
      <PageHeader
        icon={Users}
        title={t("team.title")}
        description={t("team.description")}
      />

      <div className="p-6 md:p-8">
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          {canSeeOverview && (
            <Link
              href="/team/skills"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <ChartColumnBig className="size-4" />
              {t("skillsDashboard.overviewButton")}
            </Link>
          )}
          {/* Everyone: availability is useful to the whole team, not just managers. */}
          <Link
            href="/team/schedule"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <CalendarClock className="size-4" />
            {t("teamSchedule.button")}
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("team.username")}</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("team.jobRole")}</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("team.portalRole")}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-5 w-14 rounded-full" /></td>
                  </tr>
                ))
              ) : (
                <>
                  {staff.map((member) => (
                    <tr key={member.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/team/${encodeURIComponent(member.username)}`}
                          title={t("team.viewProfile")}
                          className="underline-offset-4 hover:text-primary hover:underline"
                        >
                          {member.username}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {isAdmin ? (
                          <JobRoleEditor
                            member={member}
                            onError={setError}
                            onSaved={(jobRole) => {
                              setError(null);
                              setStaff((prev) =>
                                prev.map((m) => (m.id === member.id ? { ...m, job_role: jobRole } : m)),
                              );
                            }}
                          />
                        ) : (
                          <span className={member.job_role ? "" : "text-muted-foreground"}>
                            {member.job_role ?? "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            member.role === "admin"
                              ? "bg-primary/10 text-primary"
                              : member.role === "leader"
                                ? "bg-violet-500/10 text-violet-600 dark:text-violet-400"
                                : member.role === "moderator"
                                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                  : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {t(`roles.${member.role}`)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {staff.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        {t("team.noAccounts")}
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
