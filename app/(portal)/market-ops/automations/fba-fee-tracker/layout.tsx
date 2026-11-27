import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function FbaFeeTrackerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("marketOps", "fba-fee-tracker");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
