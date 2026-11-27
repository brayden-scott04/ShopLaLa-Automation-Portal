import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function FinanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("others", "finance");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
