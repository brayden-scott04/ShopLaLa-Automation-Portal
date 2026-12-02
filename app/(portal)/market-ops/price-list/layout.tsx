import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function PriceListLayout({ children }: { children: React.ReactNode }) {
  const level = await assertItemAccess("marketOps", "price-list");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
