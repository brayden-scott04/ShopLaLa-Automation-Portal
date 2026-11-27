import { notFound } from "next/navigation";
import { assertItemAccess } from "@/lib/permissions";
import { ItemAccessProvider } from "@/components/item-access";
import { SPONSORED_BRANDS_UPLOAD_ENABLED } from "@/lib/features";

export default async function SponsoredBrandsUploadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!SPONSORED_BRANDS_UPLOAD_ENABLED) notFound();
  const level = await assertItemAccess("marketOps", "sponsored-brands-upload");
  return <ItemAccessProvider level={level}>{children}</ItemAccessProvider>;
}
