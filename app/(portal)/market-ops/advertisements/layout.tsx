import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function AdvertisementsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "advertisements");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
