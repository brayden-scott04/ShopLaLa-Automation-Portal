import { TeamScheduleDashboard } from "@/components/team/team-schedule-dashboard";

// Every signed-in staff member (the portal layout already requires a session). Not a NAV_GROUPS
// page; the entry point is the "Team work schedule" button on /team.
export default function TeamSchedulePage() {
  return <TeamScheduleDashboard />;
}
