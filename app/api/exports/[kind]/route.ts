import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getMyPermissions } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { EXPORT_KINDS, type ExportKind } from "@/lib/import-sync";
import { exportEntry } from "@/lib/xlsx/exports";

/**
 * GET /api/exports/<kind>: a page's "Export" workbook, its current data in the import layout
 * (kinds and their pages in lib/xlsx/exports.ts). View access to that page is enough:
 * downloading changes nothing. Importing the file back needs edit access, like any import.
 */
export async function GET(_req: Request, ctx: RouteContext<"/api/exports/[kind]">) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { kind } = await ctx.params;
  if (!(EXPORT_KINDS as readonly string[]).includes(kind)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const entry = exportEntry(kind as ExportKind);

  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, entry.section, entry.item)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data, error } = await entry.build(session.username);
  if (!data) return NextResponse.json({ error }, { status: 500 });
  return new NextResponse(data, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${entry.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
