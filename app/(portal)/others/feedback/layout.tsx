import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function FeedbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const level = await assertItemAccess("others", "feedback");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
