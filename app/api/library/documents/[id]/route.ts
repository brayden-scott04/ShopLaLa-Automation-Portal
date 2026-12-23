import { NextResponse, type NextRequest } from "next/server";
import { signedFileUrl } from "@/lib/actions/library";

/** GET /api/library/documents/<id>[?inline=1]: an approved Central Library document (signed storage URL). */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const inline = req.nextUrl.searchParams.get("inline") === "1";
  const { data, error } = await signedFileUrl({ documentId: id }, inline);
  if (!data) return NextResponse.json({ error }, { status: error === "Unauthorized" ? 401 : 404 });
  return NextResponse.redirect(data, { headers: { "Cache-Control": "no-store" } });
}
