"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import {
  addFunctionalManager,
  addTeamMember,
  createTeam,
  removeFunctionalManager,
  removeTeamMember,
  setPeopleManager,
  setProfileReviewedOn,
  type StaffProfile,
} from "@/lib/actions/staff-profile";
import type { ProfileTask } from "@/lib/actions/tasks";
import { TEAM_NAME_MAX } from "@/lib/staff-profile-constants";
import { PRIORITY_CLASSES, PRIORITY_LABELS } from "@/lib/tasks-constants";

const inputClass =
  "w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
const selectClass =
  "h-7 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring";
const primaryBtn =
  "rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";

/** Open tasks by priority (1 first), then soonest due date; done tasks last. */
function compareProfileTasks(a: ProfileTask, b: ProfileTask): number {
  return (
    Number(a.done) - Number(b.done) ||
    a.priority - b.priority ||
    (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999") ||
    a.title.localeCompare(b.title)
  );
}

/** The Tasks page's priority pill (1 = highest). */
function TaskPriorityPill({ priority }: { priority: number }) {
  const t = useT();
  return (
    <span className={cn("rounded-md px-2 py-0.5 text-xs whitespace-nowrap", PRIORITY_CLASSES[priority])}>
      {priority} · {t.dynamic(`profile.taskPriorities.${priority}`, PRIORITY_LABELS[priority] ?? "")}
    </span>
  );
}

/** A username that links to that person's profile, with an optional remove button for editors. */
function PersonChip({ username, onRemove }: { username: string; onRemove?: () => void }) {
  const t = useT();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 py-0.5 pr-1 pl-2.5 text-sm">
      <Link href={`/team/${encodeURIComponent(username)}`} className="hover:text-primary hover:underline">
        {username}
      </Link>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          title={t("profile.remove", { name: username })}
          className="rounded-full p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="size-3" />
        </button>
      ) : (
        <span className="w-1" />
      )}
    </span>
  );
}

/** A select that fires once per choice and resets to its placeholder. */
function PickToAdd({
  options,
  placeholder,
  onPick,
  extra,
}: {
  options: string[];
  placeholder: string;
  onPick: (value: string) => void;
  extra?: { value: string; label: string };
}) {
  if (options.length === 0 && !extra) return null;
  return (
    <select
      value=""
      onChange={(e) => e.target.value && onPick(e.target.value)}
      className={selectClass}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
      {extra && <option value={extra.value}>{extra.label}</option>}
    </select>
  );
}

const NEW_TEAM = "__new__";

export function StaffProfileView({
  profile,
  onChanged,
}: {
  profile: StaffProfile;
  /** Refetches the profile after a write. */
  onChanged: () => Promise<void>;
}) {
  const { member, canEdit, directory } = profile;
  const t = useT();
  const locale = useLocale();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [newTeamOpen, setNewTeamOpen] = useState(false);

  const others = directory.filter((u) => u !== member.username);
  const tasks = useMemo(() => (profile.tasks ? [...profile.tasks].sort(compareProfileTasks) : null), [profile.tasks]);
  const joinableTeams = profile.allTeams.filter((team) => !profile.teams.some((m) => m.id === team.id));

  /** Runs a write, then refetches; shows the error instead if it failed. */
  async function run(action: () => Promise<{ error: string | null }>) {
    setBusy(true);
    const { error } = await action();
    if (error) setError(error);
    else {
      setError(null);
      await onChanged();
    }
    setBusy(false);
  }

  return (
    <div className={cn("space-y-6", busy && "pointer-events-none opacity-70")}>
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* ── Reporting ─────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle>{t("profile.reporting")}</CardTitle>
          <CardDescription>
            {t("profile.lastReviewed")}{" "}
            {canEdit ? (
              <input
                type="date"
                value={member.profile_reviewed_on ?? ""}
                onChange={(e) => run(() => setProfileReviewedOn(member.username, e.target.value || null))}
                className="rounded border border-input bg-background px-1.5 py-0.5 text-xs"
              />
            ) : (
              <span className="text-foreground">{member.profile_reviewed_on ?? t("common.dash")}</span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium">{t("profile.peopleManager")}</p>
            <p className="mb-2 text-xs text-muted-foreground">{t("profile.peopleManagerHint")}</p>
            {canEdit ? (
              <select
                value={member.people_manager ?? ""}
                onChange={(e) => run(() => setPeopleManager(member.username, e.target.value || null))}
                className={cn(selectClass, "h-8 text-sm")}
              >
                <option value="">{t("common.none")}</option>
                {others.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            ) : member.people_manager ? (
              <PersonChip username={member.people_manager} />
            ) : (
              <span className="text-sm text-muted-foreground">{t("common.notSet")}</span>
            )}
          </div>
          <div>
            <p className="text-sm font-medium">{t("profile.functionalManagers")}</p>
            <p className="mb-2 text-xs text-muted-foreground">{t("profile.functionalManagerHint")}</p>
            <div className="flex flex-wrap items-center gap-2">
              {profile.functionalManagers.map((m) => (
                <PersonChip
                  key={m}
                  username={m}
                  onRemove={canEdit ? () => run(() => removeFunctionalManager(member.username, m)) : undefined}
                />
              ))}
              {profile.functionalManagers.length === 0 && !canEdit && (
                <span className="text-sm text-muted-foreground">{t("common.notSet")}</span>
              )}
              {canEdit && (
                <PickToAdd
                  placeholder={t("profile.addPerson")}
                  options={others.filter((u) => !profile.functionalManagers.includes(u))}
                  onPick={(m) => run(() => addFunctionalManager(member.username, m))}
                />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Teams ─────────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle>{t("profile.teams")}</CardTitle>
          <CardDescription>{t("profile.teamsDescription", { name: member.username })}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.teams.length === 0 && <p className="text-sm text-muted-foreground">{t("profile.noTeams")}</p>}
          {profile.teams.map((team) => (
            <div key={team.id} className="rounded-lg border border-border p-3">
              <p className="mb-2 text-sm font-medium">
                {team.name} <span className="font-normal text-muted-foreground">· {team.members.length}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {team.members.map((u) => (
                  <PersonChip
                    key={u}
                    username={u}
                    onRemove={canEdit ? () => run(() => removeTeamMember(team.id, u)) : undefined}
                  />
                ))}
                {canEdit && (
                  <PickToAdd
                    placeholder={t("profile.addMember")}
                    options={directory.filter((u) => !team.members.includes(u))}
                    onPick={(u) => run(() => addTeamMember(team.id, u))}
                  />
                )}
              </div>
            </div>
          ))}
          {canEdit && (
            <PickToAdd
              placeholder={t("profile.addToTeam", { name: member.username })}
              options={joinableTeams.map((team) => team.name)}
              extra={{ value: NEW_TEAM, label: t("profile.newTeamOption") }}
              onPick={(name) => {
                if (name === NEW_TEAM) return setNewTeamOpen(true);
                const team = joinableTeams.find((j) => j.name === name);
                if (team) run(() => addTeamMember(team.id, member.username));
              }}
            />
          )}
          {canEdit && (
            <p className="text-xs text-muted-foreground">{t("profile.lastMemberNote")}</p>
          )}
        </CardContent>
      </Card>

      {/* ── Current tasks & projects (admins and leaders only) ── */}
      {tasks && (
        <Card>
          <CardHeader>
            <CardTitle>{t("profile.tasks")}</CardTitle>
            <CardDescription>{t("profile.tasksDescription", { name: member.username })}</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-border bg-muted/50">
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">{t("profile.priority")}</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">{t("profile.taskProject")}</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">{t("profile.dueDate")}</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">{t("profile.owner")}</th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">{t("profile.workingWith")}</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    className={cn("border-b border-border last:border-0", task.done && "text-muted-foreground opacity-60")}
                  >
                    <td className="px-4 py-2.5">
                      <TaskPriorityPill priority={task.priority} />
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={cn(task.done ? "line-through" : "font-medium")}>{task.title}</span>
                      {task.done && (
                        <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          {t("profile.taskDone")}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {task.dueDate ? formatDate(locale, task.dueDate) : t("common.dash")}
                    </td>
                    <td className="px-4 py-2.5">
                      {task.owner === member.username ? (
                        task.owner
                      ) : (
                        <Link href={`/team/${encodeURIComponent(task.owner)}`} className="hover:text-primary hover:underline">
                          {task.owner}
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {task.workingWith.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {task.workingWith.map((u) => (
                            <PersonChip key={u} username={u} />
                          ))}
                        </div>
                      ) : (
                        t("common.dash")
                      )}
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      {t("profile.noTasks")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {canEdit && (
        <>
          <NewTeamDialog
            open={newTeamOpen}
            onClose={() => setNewTeamOpen(false)}
            onSubmit={async (name) => {
              const { data, error } = await createTeam(name);
              if (error || !data) return error ?? t("errors.couldNotCreateTeam");
              await run(() => addTeamMember(data.id, member.username));
              return null;
            }}
          />
        </>
      )}
    </div>
  );
}

function NewTeamDialog({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => Promise<string | null>;
}) {
  const t = useT();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const err = await onSubmit(name);
    setBusy(false);
    if (err) return setError(err);
    setName("");
    setError(null);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{t("profile.newTeam")}</DialogTitle>
            <DialogDescription>{t("profile.newTeamDescription")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <input
              autoFocus
              className={inputClass}
              placeholder={t("profile.teamNamePlaceholder")}
              maxLength={TEAM_NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </DialogBody>
          <DialogFooter>
            <button type="submit" disabled={busy || !name.trim()} className={primaryBtn}>
              {busy ? t("profile.creating") : t("profile.createTeam")}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
