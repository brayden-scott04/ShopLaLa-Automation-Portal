import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { canManageProfiles } from "@/lib/roles";
import { SkillsOverview } from "@/components/team/skills-overview";

// Admins and leaders only. Not a NAV_GROUPS page, so there is no per-person access to grant:
// everyone else is sent back to /team (and getSkillsOverview re-checks the role).
export default async function SkillsOverviewPage() {
  const session = await getSession();
  if (!session || !canManageProfiles(session.role)) redirect("/team");
  return <SkillsOverview />;
}
