import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function SearchTermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "search-terms");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
