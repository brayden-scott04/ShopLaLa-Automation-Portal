import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function TopUpValidationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "top-up-validation");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
