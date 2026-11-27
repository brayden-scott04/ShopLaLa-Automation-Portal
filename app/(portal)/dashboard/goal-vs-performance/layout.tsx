import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function GoalVsPerformanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("dashboard", "goal-vs-performance");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
