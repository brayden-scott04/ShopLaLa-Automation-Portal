import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";

export default async function NewProductLaunchWorkflowLayout({ children }: { children: React.ReactNode }) {
  const level = await assertItemAccess("marketOps", "new-product-launch-workflow");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
