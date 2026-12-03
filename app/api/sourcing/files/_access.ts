import { getSession } from "@/lib/session";
import { getMyPermissions } from "@/lib/permissions";
import { canEditItem, isAllowed } from "@/lib/roles";

/** Same rule as lib/actions/sourcing.ts: page access to view/download, edit access to upload. */
export async function sourcingAccess(): Promise<
  { ok: true; username: string; canEdit: boolean } | { ok: false; status: 401 | 403 }
> {
  const session = await getSession();
  if (!session) return { ok: false, status: 401 };
  const { role, permissions, editable } = await getMyPermissions();
  if (!isAllowed(role, permissions, "supplyChain", "sourcing")) return { ok: false, status: 403 };
  return { ok: true, username: session.username, canEdit: canEditItem(role, editable, "supplyChain", "sourcing") };
}
