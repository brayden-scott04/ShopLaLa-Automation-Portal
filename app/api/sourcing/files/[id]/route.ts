import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { sourcingAccess } from "../_access";

// Serves one Sourcing file. Images are shown inline (thumbnails, previews); workbooks, or anything
// requested with ?download=1, come back as an attachment. Anyone who can open the page can read.

export async function GET(req: NextRequest, ctx: RouteContext<"/api/sourcing/files/[id]">) {
  const access = await sourcingAccess();
  if (!access.ok) {
    return NextResponse.json({ error: access.status === 401 ? "Unauthorized" : "Forbidden" }, { status: access.status });
  }

  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: row, error } = await createServiceClient()
    .from("sourcing_files")
    .select("file_name, mime_type, data")
    .eq("id", id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const bytes = Buffer.from(row.data, "base64");
  // SVG can carry script, so it is always a download, never rendered from our origin.
  const inline =
    row.mime_type.startsWith("image/") && !row.mime_type.includes("svg") && !req.nextUrl.searchParams.has("download");
  const ascii = row.file_name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": inline ? row.mime_type : row.mime_type || "application/octet-stream",
      "Content-Length": String(bytes.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(row.file_name)}`,
      "X-Content-Type-Options": "nosniff",
      // File ids never change content: a replaced file gets a new id.
      "Cache-Control": "private, max-age=86400, immutable",
    },
  });
}
