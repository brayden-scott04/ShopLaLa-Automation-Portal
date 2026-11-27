import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function AdsBulkGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "ads-bulk-generator");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
