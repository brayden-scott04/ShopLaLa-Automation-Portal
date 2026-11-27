import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function ListingScoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("visual", "listing-score");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
