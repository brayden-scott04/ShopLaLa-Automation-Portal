// Shared by lib/actions/staff-profile.ts and the /team/<username> Profile tab. Kept out of the
// "use server" file because constants exported from one arrive as undefined on the client.
// Limits must match the CHECK constraints in sql/staff_profiles_migration.sql.

export const TEAM_NAME_MAX = 40;

export interface TeamWithMembers {
  id: string;
  name: string;
  members: string[];
}
