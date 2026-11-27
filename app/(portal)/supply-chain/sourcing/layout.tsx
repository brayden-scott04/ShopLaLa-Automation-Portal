import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function SourcingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("supplyChain", "sourcing");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
