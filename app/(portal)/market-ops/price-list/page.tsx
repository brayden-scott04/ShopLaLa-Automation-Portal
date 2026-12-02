import { PageHeader } from "@/components/page-header";
import { PriceListView } from "@/components/price-list/price-list-view";
import { priceList } from "@/lib/nav";
import { getItemAccess } from "@/lib/permissions";

export default async function PriceListPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { sku } = await searchParams;
  // Starting a price change plan from a row needs edit access to Price Change Plans itself;
  // createPricePlan re-checks that on the server.
  const planAccess = await getItemAccess("marketOps", "price-change-plans");
  return (
    <>
      <PageHeader icon={priceList.icon} title={priceList.name} description={priceList.description} />
      <PriceListView
        initialSku={typeof sku === "string" ? sku : null}
        canCreatePlans={planAccess === "edit"}
        canOpenPlans={planAccess !== "none"}
      />
    </>
  );
}
