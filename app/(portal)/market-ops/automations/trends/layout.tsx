import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function TrendsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "trends");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
