import { NextResponse, type NextRequest } from "next/server";
import { signedFileUrl } from "@/lib/actions/library";

/**
 * GET /api/library/files/<requestId>?which=file|snapshot[&inline=1]: a Central Library request's
 * uploaded file, or the backup taken before it was applied. Redirects to a short-lived signed
 * storage URL. Everyone signed in can read the Library (signedFileUrl checks the session).
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const which = req.nextUrl.searchParams.get("which") === "snapshot" ? "snapshot" : "file";
  const inline = req.nextUrl.searchParams.get("inline") === "1";
  const { data, error } = await signedFileUrl({ requestId: id, which }, inline);
  if (!data) return NextResponse.json({ error }, { status: error === "Unauthorized" ? 401 : 404 });
  return NextResponse.redirect(data, { headers: { "Cache-Control": "no-store" } });
}
