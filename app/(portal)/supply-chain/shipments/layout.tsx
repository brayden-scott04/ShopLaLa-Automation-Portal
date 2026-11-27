import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function ShipmentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("supplyChain", "shipments");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
