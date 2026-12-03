import { PageHeader } from "@/components/page-header";
import { SourcingView } from "@/components/sourcing/sourcing-view";
import { sourcing } from "@/lib/nav";
import type { SourcingStage } from "@/lib/sourcing-constants";

export default async function SourcingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { view, id } = await searchParams;
  const stage: SourcingStage = view === "found" || view === "history" ? view : "pending";
  const productId = typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id) ? id : null;
  return (
    <>
      <PageHeader icon={sourcing.icon} title={sourcing.name} description={sourcing.description} />
      <SourcingView initialView={stage} initialId={productId} />
    </>
  );
}
