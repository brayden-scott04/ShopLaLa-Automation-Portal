import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function CompanyInboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("others", "company-inbox");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
