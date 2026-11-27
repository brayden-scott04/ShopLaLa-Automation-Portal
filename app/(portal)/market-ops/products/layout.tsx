import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "products");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
