import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function ProfitAnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("dashboard", "profit-analytics");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
