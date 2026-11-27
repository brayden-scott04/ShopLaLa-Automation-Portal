import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function PpcTopUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "ppc-top-up");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
