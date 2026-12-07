import { NextResponse, type NextRequest } from "next/server";
import { getMailImage, type MailAccountId, type MailRole } from "@/lib/actions/mail";

// Serves one picture from a Company Inbox message, straight from IMAP (nothing is stored).
// The URL comes from MailDetail.images; getMailImage does the access check and only ever
// returns parts that BODYSTRUCTURE marks as images.

const STATUS: Record<string, number> = { Unauthorized: 401, Forbidden: 403, "Not found": 404 };

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const { data, error } = await getMailImage(
    (params.get("account") ?? "") as MailAccountId,
    (params.get("folder") ?? "") as MailRole,
    Number(params.get("uid")),
    params.get("part") ?? ""
  );
  if (!data) return NextResponse.json({ error }, { status: STATUS[error ?? ""] ?? 502 });

  const ascii = data.filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const disposition = params.has("download") ? "attachment" : "inline";
  return new NextResponse(new Uint8Array(data.bytes), {
    headers: {
      "Content-Type": data.contentType,
      "Content-Length": String(data.bytes.length),
      "Content-Disposition": `${disposition}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(data.filename)}`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      // A message's parts never change for a given UID.
      "Cache-Control": "private, max-age=86400",
    },
  });
}
