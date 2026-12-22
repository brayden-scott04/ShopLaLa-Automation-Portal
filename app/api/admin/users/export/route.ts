import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/service";
import { sanitizeStoredAccess } from "@/lib/permissions";
import { toRole } from "@/lib/roles";
import { buildStaffAccessWorkbook } from "@/lib/xlsx/staff-access";

/**
 * GET /api/admin/users/export: Manage Users → "Export access". Admin only. Every account with its
 * page access, in the layout Import access reads back (lib/xlsx/staff-access.ts).
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await createServiceClient()
    .from("staff")
    .select("username, role, permissions")
    .order("created_at", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const buffer = await buildStaffAccessWorkbook(
    (data ?? []).map((s) => ({ username: s.username, role: toRole(s.role), access: sanitizeStoredAccess(s.permissions) })),
    session.username
  );
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="staff-access-${date}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
