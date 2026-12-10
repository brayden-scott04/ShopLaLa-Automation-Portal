import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getMyPermissions } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { SOURCING_TEMPLATE_FILENAME } from "@/lib/sourcing-import";
import { buildSourcingTemplate } from "@/lib/xlsx/sourcing-template";

/**
 * GET /api/sourcing/template: the Sourcing "Import from Excel" template. View access is enough:
 * downloading a blank template changes nothing.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, "supplyChain", "sourcing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return new NextResponse(await buildSourcingTemplate(), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${SOURCING_TEMPLATE_FILENAME}"`,
      "Cache-Control": "no-store",
    },
  });
}
