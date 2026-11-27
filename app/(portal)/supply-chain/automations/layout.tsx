import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function SupplyChainAutomationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("supplyChain", "automations");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
