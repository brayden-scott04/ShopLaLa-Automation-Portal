import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { getMyPermissions } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { importTemplateEntry, isImportTemplateKind } from "@/lib/xlsx/import-templates";

/**
 * GET /api/import-templates/<kind>: the "Download template" workbook for a page's Excel upload
 * (kinds and their pages in lib/xlsx/import-templates.ts). View access to that page is enough:
 * downloading a blank template changes nothing.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/import-templates/[kind]">) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { kind } = await ctx.params;
  if (!isImportTemplateKind(kind)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const entry = importTemplateEntry(kind);

  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, entry.section, entry.item)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const params = req.nextUrl.searchParams;
  return new NextResponse(await entry.build(params), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${entry.filename(params)}"`,
      "Cache-Control": "no-store",
    },
  });
}
