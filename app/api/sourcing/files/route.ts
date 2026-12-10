import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getT } from "@/lib/i18n/server";
import { FILE_KINDS, MAX_FILE_BYTES, isWorkbookName, type SourcingFileKind } from "@/lib/sourcing-constants";
import { sourcingAccess } from "./_access";

// Uploads for Supply Chain → Sourcing: a product's reference image or its quote-template workbook,
// or a quote line's photo. A route handler rather than a server action because server action
// bodies cap at 1 MB. Each upload replaces the previous file in that slot.
//
// A quote photo can be shared: an Excel import uploads a merged photo cell once and passes the
// other lines in `alsoQuoteIds` (comma-separated). A replaced photo is only deleted once no quote
// points at it any more.

const IMAGE_KINDS: SourcingFileKind[] = ["reference_image", "quote_image"];
const UUID = /^[0-9a-f-]{36}$/i;
const MAX_SHARED = 500;

export async function POST(req: NextRequest) {
  const access = await sourcingAccess();
  if (!access.ok) {
    return NextResponse.json({ error: access.status === 401 ? "Unauthorized" : "Forbidden" }, { status: access.status });
  }
  const t = await getT();
  if (!access.canEdit) return NextResponse.json({ error: t("errors.viewOnly") }, { status: 403 });

  const form = await req.formData();
  const file = form.get("file");
  const kind = String(form.get("kind") ?? "") as SourcingFileKind;
  const targetId = String(form.get("targetId") ?? "");
  const also = String(form.get("alsoQuoteIds") ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: t("sourcing.errors.chooseFile") }, { status: 400 });
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: t("sourcing.errors.fileTooLarge", { mb: MAX_FILE_BYTES / 1024 / 1024 }) }, { status: 400 });
  }
  if (
    !FILE_KINDS.includes(kind) ||
    !UUID.test(targetId) ||
    also.length > MAX_SHARED ||
    also.some((id) => !UUID.test(id)) ||
    (also.length && kind !== "quote_image")
  ) {
    return NextResponse.json({ error: t("sourcing.errors.invalidUpload") }, { status: 400 });
  }
  if (IMAGE_KINDS.includes(kind) && (!file.type.startsWith("image/") || file.type.includes("svg"))) {
    return NextResponse.json({ error: t("sourcing.errors.imageType") }, { status: 400 });
  }
  if (kind === "workbook" && !isWorkbookName(file.name)) {
    return NextResponse.json({ error: t("sourcing.errors.workbookType") }, { status: 400 });
  }

  const service = createServiceClient();

  // Resolve the owning product and the slot's current file(s), refusing archived products.
  let productId: string;
  let previousIds: string[];
  const quoteIds = [targetId, ...also.filter((id) => id !== targetId)];
  if (kind === "quote_image") {
    const { data: quotes } = await service
      .from("sourcing_quotes")
      .select("id, image_id, sourcing_suppliers(product_id)")
      .in("id", quoteIds);
    const owners = new Set((quotes ?? []).map((q) => (q.sourcing_suppliers as unknown as { product_id: string } | null)?.product_id));
    // Every line must exist and belong to the same product.
    if (!quotes || quotes.length !== quoteIds.length || owners.size !== 1 || owners.has(undefined)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    productId = [...owners][0] as string;
    previousIds = quotes.map((q) => q.image_id).filter((x): x is string => Boolean(x));
  } else {
    productId = targetId;
    const { data: product } = await service
      .from("sourcing_products")
      .select("reference_image_id, workbook_id")
      .eq("id", productId)
      .maybeSingle();
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const previous = kind === "workbook" ? product.workbook_id : product.reference_image_id;
    previousIds = previous ? [previous] : [];
  }
  const { data: product } = await service.from("sourcing_products").select("stage").eq("id", productId).maybeSingle();
  if (product?.stage === "history") return NextResponse.json({ error: t("sourcing.errors.archived") }, { status: 400 });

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
      ? service.from("sourcing_quotes").update({ image_id: row.id, image_url: "", updated_by: access.username }).in("id", quoteIds)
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

  if (previousIds.length) {
    let unused = previousIds;
    if (kind === "quote_image") {
      const { data: still } = await service.from("sourcing_quotes").select("image_id").in("image_id", previousIds);
      const used = new Set((still ?? []).map((q) => q.image_id));
      unused = previousIds.filter((id) => !used.has(id));
    }
    if (unused.length) await service.from("sourcing_files").delete().in("id", unused);
  }

  return NextResponse.json({ data: { id: row.id, fileName } });
}
