import { PageHeader } from "@/components/page-header";
import { SourcingView } from "@/components/sourcing/sourcing-view";
import { sourcing } from "@/lib/nav";
import type { SourcingView as View } from "@/lib/sourcing-constants";

export default async function SourcingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { view, id } = await searchParams;
  // "found" was its own tab before v2; it now lives in the 新品 list, so old links still land there.
  const initialView: View = view === "history" ? "history" : "active";
  const productId = typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id) ? id : null;
  return (
    <>
      <PageHeader icon={sourcing.icon} title={sourcing.name} description={sourcing.description} />
      <SourcingView initialView={initialView} initialId={productId} />
    </>
  );
}
