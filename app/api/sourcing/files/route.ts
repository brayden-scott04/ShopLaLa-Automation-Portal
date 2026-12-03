import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getT } from "@/lib/i18n/server";
import { FILE_KINDS, MAX_FILE_BYTES, isWorkbookName, type SourcingFileKind } from "@/lib/sourcing-constants";
import { sourcingAccess } from "./_access";

// Uploads for Supply Chain → Sourcing: a request's reference image or "Excel form" workbook, or a
// quote's photo. A route handler rather than a server action because server action bodies cap at
// 1 MB. Each upload replaces the previous file in that slot and deletes the old one.

const IMAGE_KINDS: SourcingFileKind[] = ["reference_image", "quote_image"];

export async function POST(req: NextRequest) {
  const access = await sourcingAccess();
  if (!access.ok) {
    return NextResponse.json({ error: access.status === 401 ? "Unauthorized" : "Forbidden" }, { status: access.status });
  }
  if (!access.canEdit) return NextResponse.json({ error: (await getT())("errors.viewOnly") }, { status: 403 });

  const form = await req.formData();
  const file = form.get("file");
  const kind = String(form.get("kind") ?? "") as SourcingFileKind;
  const targetId = String(form.get("targetId") ?? "");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a file" }, { status: 400 });
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: `Files must be ${MAX_FILE_BYTES / 1024 / 1024} MB or smaller` }, { status: 400 });
  }
  if (!FILE_KINDS.includes(kind) || !/^[0-9a-f-]{36}$/i.test(targetId)) {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }
  if (IMAGE_KINDS.includes(kind) && (!file.type.startsWith("image/") || file.type.includes("svg"))) {
    return NextResponse.json({ error: "Choose a PNG, JPG, WebP or GIF image" }, { status: 400 });
  }
  if (kind === "workbook" && !isWorkbookName(file.name)) {
    return NextResponse.json({ error: "Choose an .xlsx or .xls file" }, { status: 400 });
  }

  const service = createServiceClient();

  // Resolve the owning product and the slot's current file, refusing archived requests.
  let productId: string;
  let previousId: string | null;
  if (kind === "quote_image") {
    const { data: quote } = await service
      .from("sourcing_quotes")
      .select("image_id, sourcing_suppliers(product_id)")
      .eq("id", targetId)
      .maybeSingle();
    const supplier = quote?.sourcing_suppliers as unknown as { product_id: string } | null;
    if (!quote || !supplier) return NextResponse.json({ error: "Not found" }, { status: 404 });
    productId = supplier.product_id;
    previousId = quote.image_id;
  } else {
    productId = targetId;
    const { data: product } = await service
      .from("sourcing_products")
      .select("reference_image_id, workbook_id")
      .eq("id", productId)
      .maybeSingle();
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    previousId = kind === "workbook" ? product.workbook_id : product.reference_image_id;
  }
  const { data: product } = await service.from("sourcing_products").select("stage").eq("id", productId).maybeSingle();
  if (product?.stage === "history") {
    return NextResponse.json({ error: "Archived requests are read-only" }, { status: 400 });
  }

  const fileName = file.name.slice(0, 200) || "file";
  const { data: row, error } = await service
    .from("sourcing_files")
    .insert({
      product_id: productId,
      kind,
      file_name: fileName,
      mime_type: file.type || "application/octet-stream",
      size: file.size,
      data: Buffer.from(await file.arrayBuffer()).toString("base64"),
      created_by: access.username,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const pointer =
    kind === "quote_image"
      ? service.from("sourcing_quotes").update({ image_id: row.id, updated_by: access.username }).eq("id", targetId)
      : service
          .from("sourcing_products")
          .update({
            [kind === "workbook" ? "workbook_id" : "reference_image_id"]: row.id,
            updated_at: new Date().toISOString(),
            updated_by: access.username,
          })
          .eq("id", productId);
  const { error: linkError } = await pointer;
  if (linkError) {
    await service.from("sourcing_files").delete().eq("id", row.id);
    return NextResponse.json({ error: linkError.message }, { status: 500 });
  }
  if (previousId) await service.from("sourcing_files").delete().eq("id", previousId);

  return NextResponse.json({ data: { id: row.id, fileName } });
}
