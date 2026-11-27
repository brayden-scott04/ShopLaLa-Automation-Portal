import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function CalendarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("others", "calendar");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
