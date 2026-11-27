import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function InventoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "inventory");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
