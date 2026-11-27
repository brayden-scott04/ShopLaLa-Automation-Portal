import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("others", "tasks");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
