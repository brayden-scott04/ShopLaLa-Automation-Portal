import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function LaunchChecklistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("supplyChain", "launch-checklist");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
