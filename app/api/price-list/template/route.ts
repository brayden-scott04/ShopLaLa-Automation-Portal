import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getMyPermissions } from "@/lib/permissions";
import { isAllowed } from "@/lib/roles";
import { TEMPLATE_FILENAME } from "@/lib/price-list-import";
import { buildPriceListTemplate } from "@/lib/xlsx/price-list-template";

/**
 * GET /api/price-list/template: the Price List import template. View access is enough:
 * downloading a blank template changes nothing.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { role, permissions } = await getMyPermissions();
  if (!isAllowed(role, permissions, "marketOps", "price-list")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return new NextResponse(await buildPriceListTemplate(), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${TEMPLATE_FILENAME}"`,
      "Cache-Control": "no-store",
    },
  });
}
