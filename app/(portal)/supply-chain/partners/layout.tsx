import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function PartnersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("supplyChain", "partners");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
