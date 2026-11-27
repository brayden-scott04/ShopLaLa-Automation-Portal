import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function OrdersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("supplyChain", "orders");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
