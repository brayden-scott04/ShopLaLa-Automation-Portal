"use client";

import { useEffect, useState, useTransition } from "react";
import { ShieldCheck, UserPlus, KeyRound, Trash2, SlidersHorizontal, PencilLine, Download, Upload } from "lucide-react";
import { StaffAccessImportDialog } from "@/components/admin/staff-access-import-dialog";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import {
  listStaff,
  createStaffMember,
  updateStaffMember,
  updatePermissions,
  renameStaffMember,
  resetPassword,
  deleteStaffMember,
  getDeletionPreview,
  getCurrentUser,
  type DeletionPreview,
} from "@/lib/actions/staff";
import {
  type AccessLevel,
  type Role,
  type Section,
  type StoredAccess,
  ACCESS_LEVELS,
  EMPTY_PERMISSIONS,
  SECTIONS,
  personalLevel,
  toStoredAccess,
  withPersonalLevel,
} from "@/lib/roles";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/nav";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { useLocalizedNav, useSubgroupLabel } from "@/lib/i18n/nav";

type StaffMember = {
  id: string;
  username: string;
  role: Role;
  created_at: string;
  permissions: StoredAccess;
};

const EMPTY_ACCESS: StoredAccess = { granted: EMPTY_PERMISSIONS, viewOnly: EMPTY_PERMISSIONS };

function accessSummary(access: StoredAccess): { total: number; viewOnly: number } {
  return {
    total: SECTIONS.reduce((sum, section) => sum + access.granted[section].length, 0),
    viewOnly: SECTIONS.reduce((sum, section) => sum + access.viewOnly[section].length, 0),
  };
}

export default function ManageUsersPage() {
  const t = useT();
  const locale = useLocale();
  const subgroupLabel = useSubgroupLabel();
  // The gated sections (sidebar Layer-1 groups), with the concrete items an admin
  // can grant per section. Ungated items (e.g. Team) are visible to everyone.
  const accessSections: { key: Section; label: string; colorVar: string; items: NavItem[] }[] =
    useLocalizedNav().map((group) => ({
      key: group.section,
      label: group.label,
      colorVar: group.colorVar,
      items: group.items.filter((item) => !item.ungated),
    }));
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [currentRole, setCurrentRole] = useState<Role>("user");
  const [isPending, startTransition] = useTransition();

  const isAdmin = currentRole === "admin";

  // Create user dialog
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ username: "", password: "" });
  const [createError, setCreateError] = useState<string | null>(null);

  // Reset password dialog
  const [resetTarget, setResetTarget] = useState<StaffMember | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);

  // Rename dialog
  const [renameTarget, setRenameTarget] = useState<StaffMember | null>(null);
  const [newUsername, setNewUsername] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletePreview, setDeletePreview] = useState<DeletionPreview | null>(null);
  /** Calendar event id → new creator's username, or "" = delete the event. Missing = not chosen yet. */
  const [eventTransfers, setEventTransfers] = useState<Record<string, string>>({});

  // Access (permissions) editor dialog
  const [accessTarget, setAccessTarget] = useState<StaffMember | null>(null);
  const [accessDraft, setAccessDraft] = useState<StoredAccess>(EMPTY_ACCESS);
  const [accessError, setAccessError] = useState<string | null>(null);

  function normalize(rows: unknown[]): StaffMember[] {
    return (rows as StaffMember[]).map((row) => ({
      ...row,
      permissions: toStoredAccess(row.permissions),
    }));
  }

  function reload() {
    startTransition(async () => {
      const staffRes = await listStaff();
      if (staffRes.error) setError(staffRes.error);
      else setStaff(normalize(staffRes.data ?? []));
    });
  }

  useEffect(() => {
    startTransition(async () => {
      const [staffRes, me] = await Promise.all([listStaff(), getCurrentUser()]);
      if (staffRes.error) setError(staffRes.error);
      else setStaff(normalize(staffRes.data ?? []));
      setCurrentUsername(me?.username ?? null);
      setCurrentRole(me?.role ?? "user");
      setIsLoading(false);
    });
  }, []);

  function handleCreate() {
    setCreateError(null);
    startTransition(async () => {
      const { error } = await createStaffMember(createForm.username, createForm.password);
      if (error) {
        setCreateError(error);
      } else {
        setShowCreate(false);
        setCreateForm({ username: "", password: "" });
        reload();
      }
    });
  }

  function handleReset() {
    if (!resetTarget) return;
    setResetError(null);
    startTransition(async () => {
      const { error } = await resetPassword(resetTarget.id, newPassword);
      if (error) {
        setResetError(error);
      } else {
        setResetTarget(null);
        setNewPassword("");
      }
    });
  }

  function handleRename() {
    if (!renameTarget) return;
    setRenameError(null);
    startTransition(async () => {
      const { error } = await renameStaffMember(renameTarget.id, newUsername);
      if (error) {
        setRenameError(error);
      } else {
        setRenameTarget(null);
        setNewUsername("");
        reload();
      }
    });
  }

  function openDelete(member: StaffMember) {
    setDeleteTarget(member);
    setDeleteError(null);
    setDeletePreview(null);
    setEventTransfers({});
    startTransition(async () => {
      const { data, error } = await getDeletionPreview(member.id);
      if (error) setDeleteError(error);
      else setDeletePreview(data);
    });
  }

  function transferAll(username: string) {
    if (!deletePreview) return;
    setEventTransfers(Object.fromEntries(deletePreview.createdEvents.map((e) => [e.id, username])));
  }

  const allEventsDecided =
    deletePreview !== null && deletePreview.createdEvents.every((e) => e.id in eventTransfers);

  function handleDelete() {
    if (!deleteTarget || !allEventsDecided) return;
    setDeleteError(null);
    startTransition(async () => {
      const transfers = Object.fromEntries(
        Object.entries(eventTransfers).map(([id, username]) => [id, username || null])
      );
      const { error } = await deleteStaffMember(deleteTarget.id, transfers);
      if (error) {
        setDeleteError(error);
      } else {
        setDeleteTarget(null);
        reload();
      }
    });
  }

  function handleRoleChange(member: StaffMember, nextRole: Role) {
    if (nextRole === member.role) return;
    startTransition(async () => {
      const { error } = await updateStaffMember(member.id, { role: nextRole });
      if (error) setError(error);
      reload();
    });
  }

  function openAccess(member: StaffMember) {
    setAccessTarget(member);
    setAccessDraft(member.permissions);
    setAccessError(null);
  }

  function setLevel(section: Section, id: string, level: AccessLevel) {
    setAccessDraft((draft) => withPersonalLevel(draft, section, id, level));
  }

  function handleSaveAccess() {
    if (!accessTarget) return;
    setAccessError(null);
    startTransition(async () => {
      const { error } = await updatePermissions(accessTarget.id, accessDraft);
      if (error) {
        setAccessError(error);
      } else {
        setAccessTarget(null);
        reload();
      }
    });
  }

  return (
    <>
      <PageHeader
        icon={ShieldCheck}
        title={t("admin.title")}
        description={isAdmin ? t("admin.descriptionAdmin") : t("admin.descriptionModerator")}
      />

      <div className="space-y-8 p-6 md:p-8">
        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {notice && (
          <div className="rounded-md border border-emerald-300/60 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            {notice}
          </div>
        )}

        {/* Active Users */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {t("admin.activeUsers")}
              </h2>
              {isLoading ? (
                <Skeleton className="mt-0.5 h-3.5 w-16" />
              ) : (
                <p className="text-xs text-muted-foreground">
                  {staff.length === 1 ? t("admin.memberCountOne") : t("admin.memberCount", { count: staff.length })}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {isAdmin && (
                <>
                  <a
                    href="/api/admin/users/export"
                    download
                    title={t("admin.exportAccessTitle")}
                    className="flex items-center gap-2 rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-accent"
                  >
                    <Download className="size-4" />
                    {t("admin.exportAccess")}
                  </a>
                  <button
                    onClick={() => {
                      setShowImport(true);
                      setNotice(null);
                    }}
                    className="flex items-center gap-2 rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-accent"
                  >
                    <Upload className="size-4" />
                    {t("admin.importAccess")}
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setShowCreate(true);
                  setCreateError(null);
                }}
                className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <UserPlus className="size-4" />
                {t("admin.createUser")}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("admin.username")}</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("admin.role")}</th>
                  {isAdmin && (
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("admin.access")}</th>
                  )}
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">{t("admin.joined")}</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">{t("admin.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="border-b border-border last:border-0">
                      <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-14 rounded-full" /></td>
                      {isAdmin && <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>}
                      <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Skeleton className="h-7 w-7 rounded-md" />
                          <Skeleton className="h-7 w-7 rounded-md" />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <>
                    {staff.map((member) => {
                      const isSelf = member.username === currentUsername;
                      const canEditRole = isAdmin && member.role !== "admin" && !isSelf;
                      const canManageAccess = isAdmin && member.role !== "admin";
                      const canResetThis = member.role === "user";
                      const canRename = isAdmin && member.role !== "admin";
                      return (
                        <tr
                          key={member.id}
                          className="border-b border-border last:border-0"
                        >
                          <td className="px-4 py-3 font-medium">{member.username}</td>
                          <td className="px-4 py-3">
                            {canEditRole ? (
                              <select
                                value={member.role}
                                disabled={isPending}
                                onChange={(e) =>
                                  handleRoleChange(member, e.target.value as Role)
                                }
                                className="rounded-md border border-input bg-background px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                                title={t("admin.changeRole")}
                              >
                                <option value="user">{t("roles.user")}</option>
                                <option value="moderator">{t("roles.moderator")}</option>
                                <option value="leader">{t("roles.leader")}</option>
                              </select>
                            ) : (
                              <span
                                className={
                                  member.role === "admin"
                                    ? "rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
                                    : "rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                                }
                              >
                                {t(`roles.${member.role}`)}
                              </span>
                            )}
                          </td>
                          {isAdmin && (
                            <td className="px-4 py-3 text-muted-foreground">
                              {member.role === "admin" ? (
                                <span className="text-xs">{t("admin.allAccess")}</span>
                              ) : (
                                <span className="text-xs">
                                  {accessSummary(member.permissions).total === 1
                                    ? t("admin.itemCountOne")
                                    : t("admin.itemCount", { count: accessSummary(member.permissions).total })}
                                  {accessSummary(member.permissions).viewOnly > 0 &&
                                    ` · ${t("admin.viewOnlyCount", { count: accessSummary(member.permissions).viewOnly })}`}
                                </span>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-3 text-muted-foreground">
                            {formatDate(locale, member.created_at)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              {canManageAccess && (
                                <button
                                  onClick={() => openAccess(member)}
                                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                                  title={t("admin.manageAccess")}
                                >
                                  <SlidersHorizontal className="size-4" />
                                </button>
                              )}
                              {canRename && (
                                <button
                                  onClick={() => {
                                    setRenameTarget(member);
                                    setNewUsername(member.username);
                                    setRenameError(null);
                                  }}
                                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                                  title={t("admin.changeUsername")}
                                >
                                  <PencilLine className="size-4" />
                                </button>
                              )}
                              {canResetThis && (
                                <button
                                  onClick={() => {
                                    setResetTarget(member);
                                    setNewPassword("");
                                    setResetError(null);
                                  }}
                                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                                  title={t("admin.resetPassword")}
                                >
                                  <KeyRound className="size-4" />
                                </button>
                              )}
                              {isAdmin && !isSelf && (
                                <button
                                  onClick={() => openDelete(member)}
                                  className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                  title={t("admin.deleteUser")}
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {staff.length === 0 && (
                      <tr>
                        <td
                          colSpan={isAdmin ? 5 : 4}
                          className="px-4 py-8 text-center text-muted-foreground"
                        >
                          {t("admin.noUsers")}
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Import access (Excel) Dialog */}
      {showImport && isAdmin && (
        <StaffAccessImportDialog
          currentUsername={currentUsername}
          onClose={() => setShowImport(false)}
          onApplied={(message) => {
            setShowImport(false);
            setNotice(message);
            reload();
          }}
        />
      )}

      {/* Create User Dialog */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="mb-4 text-lg font-semibold">{t("admin.createUser")}</h2>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">{t("admin.username")}</label>
                <input
                  type="text"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={createForm.username}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, username: e.target.value }))
                  }
                  placeholder={t("admin.usernamePlaceholder")}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{t("admin.password")}</label>
                <input
                  type="text"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder={t("admin.passwordPlaceholder")}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {t("admin.newAccountNote")}{" "}
                {isAdmin ? t("admin.newAccountAdmin") : t("admin.newAccountOther")}
              </p>
              {createError && (
                <p className="text-sm text-destructive">{createError}</p>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleCreate}
                disabled={isPending || !createForm.username || !createForm.password}
                className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                <UserPlus className="size-4" />
                {isPending ? t("admin.creating") : t("admin.createUser")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Dialog */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="mb-1 text-lg font-semibold">{t("admin.resetTitle")}</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              {t("admin.resetFor", { name: resetTarget.username })}
            </p>
            <input
              type="password"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t("admin.newPassword")}
            />
            {resetError && (
              <p className="mt-2 text-sm text-destructive">{resetError}</p>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setResetTarget(null)}
                className="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleReset}
                disabled={isPending || !newPassword}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {isPending ? t("common.saving") : t("admin.savePassword")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Dialog */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="mb-1 text-lg font-semibold">{t("admin.renameTitle")}</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              {t("admin.renameWho", { name: renameTarget.username })}
            </p>
            <input
              type="text"
              autoFocus
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newUsername.trim()) handleRename();
              }}
              placeholder={t("admin.newUsername")}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {t("admin.renameNote")}
            </p>
            {renameError && (
              <p className="mt-2 text-sm text-destructive">{renameError}</p>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setRenameTarget(null)}
                className="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleRename}
                disabled={
                  isPending ||
                  !newUsername.trim() ||
                  newUsername.trim().toLowerCase() === renameTarget.username
                }
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {isPending ? t("common.saving") : t("admin.saveUsername")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Access (permissions) Editor Dialog */}
      {accessTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-xl rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="mb-1 text-lg font-semibold">{t("admin.accessTitle")}</h2>
            <p className="mb-3 text-sm text-muted-foreground">
              {t("admin.accessWho", { name: accessTarget.username })}
            </p>
            <p className="mb-4 rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              {t("admin.accessLevelsHelp")}
            </p>
            <div className="max-h-[50vh] space-y-4 overflow-y-auto">
              {accessSections.map((section) => (
                <div key={section.key}>
                  <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <span
                      aria-hidden
                      className="size-2 rounded-[3px]"
                      style={{ backgroundColor: `var(${section.colorVar})` }}
                    />
                    {section.label}
                  </p>
                  {section.items.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{t("admin.noItems")}</p>
                  ) : (
                    <div className="space-y-1.5">
                      {section.items.map((item, i) => (
                        <div key={item.id}>
                        {item.subgroup && section.items[i - 1]?.subgroup !== item.subgroup && (
                          <p className="mt-2.5 mb-1.5 text-[11px] font-medium text-muted-foreground">
                            {subgroupLabel(item.subgroup)}
                          </p>
                        )}
                        <AccessRow
                          name={item.name}
                          noViewOnly={Boolean(item.noViewOnly)}
                          indent={Boolean(item.subgroup)}
                          personal={personalLevel(accessDraft, section.key, item.id)}
                          onChange={(level) => setLevel(section.key, item.id, level)}
                        />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {accessError && (
              <p className="mt-3 text-sm text-destructive">{accessError}</p>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setAccessTarget(null)}
                className="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleSaveAccess}
                disabled={isPending}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {isPending ? t("common.saving") : t("admin.saveAccess")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="mb-1 text-lg font-semibold">{t("admin.deleteTitle")}</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              {t("admin.deleteConfirm", { name: deleteTarget.username })}
            </p>

            {!deletePreview && !deleteError && (
              <p className="mb-4 text-sm text-muted-foreground">{t("admin.deleteLoading")}</p>
            )}

            {deletePreview && (
              <DeleteEventTransfers
                preview={deletePreview}
                candidates={staff.map((m) => m.username).filter((u) => u !== deletePreview.username)}
                transfers={eventTransfers}
                onTransferAll={transferAll}
                onChange={(id, username) => setEventTransfers((prev) => ({ ...prev, [id]: username }))}
              />
            )}

            {deleteError && (
              <p className="mb-3 text-sm text-destructive">{deleteError}</p>
            )}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-md px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleDelete}
                disabled={isPending || !allEventsDecided}
                className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
              >
                {isPending && deletePreview ? t("common.deleting") : t("common.delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * The delete dialog's calendar section: every event the person created, each with a picker for
 * who takes it over (or "Delete event"), plus a "Transfer all to" shortcut.
 */
function DeleteEventTransfers({
  preview,
  candidates,
  transfers,
  onTransferAll,
  onChange,
}: {
  preview: DeletionPreview;
  candidates: string[];
  transfers: Record<string, string>;
  onTransferAll: (username: string) => void;
  onChange: (eventId: string, username: string) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const name = preview.username;
  const selectClass =
    "rounded-md border border-input bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="mb-4 flex min-h-0 flex-col gap-3 text-sm">
      {preview.createdEvents.length === 0 ? (
        <p className="text-muted-foreground">{t("admin.deleteNoEvents", { name })}</p>
      ) : (
        <>
          <p>{t("admin.deleteCreatedEvents", { name, count: preview.createdEvents.length })}</p>
          <label className="flex items-center gap-2 text-xs font-medium">
            {t("admin.deleteTransferAll")}
            <select
              className={selectClass}
              value=""
              onChange={(e) => e.target.value && onTransferAll(e.target.value === "__delete" ? "" : e.target.value)}
            >
              <option value="">{t("admin.deleteChooseUser")}</option>
              {candidates.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
              <option value="__delete">{t("admin.deleteEventOption")}</option>
            </select>
          </label>
          <div className="min-h-0 overflow-y-auto rounded-md border border-border">
            <table className="w-full text-xs">
              <tbody>
                {preview.createdEvents.map((event) => {
                  const choice = transfers[event.id];
                  const hidden = choice && !event.calendarViewers.includes(choice);
                  return (
                    <tr key={event.id} className="border-b border-border last:border-0">
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                        {formatDate(locale, event.eventDate)}
                      </td>
                      <td className="px-3 py-2">
                        <p className="font-medium">
                          {event.title}
                          {event.repeats && (
                            <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                              {t("admin.deleteRepeats")}
                            </span>
                          )}
                        </p>
                        <p className="text-muted-foreground">{event.calendarName}</p>
                        {hidden && (
                          <p className="text-amber-600 dark:text-amber-400">
                            {t("admin.deleteCannotSee", { name: choice, calendar: event.calendarName })}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <select
                          className={cn(selectClass, choice === "" && "text-destructive")}
                          value={choice === undefined ? "__unset" : choice === "" ? "__delete" : choice}
                          onChange={(e) => onChange(event.id, e.target.value === "__delete" ? "" : e.target.value)}
                        >
                          {choice === undefined && (
                            <option value="__unset" disabled>{t("admin.deleteChooseUser")}</option>
                          )}
                          {candidates.map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                          <option value="__delete">{t("admin.deleteEventOption")}</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {preview.assignedEventCount > 0 && (
        <p className="text-xs text-muted-foreground">
          {t("admin.deleteAssignedNote", { name, count: preview.assignedEventCount })}
        </p>
      )}
    </div>
  );
}

/** One page in the Manage Access dialog: No access / View / Edit. */
function AccessRow({
  name,
  noViewOnly,
  indent,
  personal,
  onChange,
}: {
  name: string;
  noViewOnly: boolean;
  indent: boolean;
  personal: AccessLevel;
  onChange: (level: AccessLevel) => void;
}) {
  const t = useT();
  return (
    <div className={cn("flex items-center gap-3 py-0.5 text-sm", indent && "pl-3")}>
      <p className="min-w-0 flex-1 truncate">{name}</p>
      <div className="flex shrink-0 overflow-hidden rounded-md border border-input text-xs">
        {ACCESS_LEVELS.filter((level) => !(noViewOnly && level === "view" && personal !== "view")).map((level) => {
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChange(level)}
              className={cn(
                "border-l border-input px-2.5 py-1 font-medium first:border-l-0",
                personal === level
                  ? level === "edit"
                    ? "bg-primary text-primary-foreground"
                    : level === "view"
                      ? "bg-amber-500 text-white"
                      : "bg-muted text-foreground"
                  : "bg-background text-muted-foreground hover:bg-accent"
              )}
            >
              {t(`access.level.${level}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
