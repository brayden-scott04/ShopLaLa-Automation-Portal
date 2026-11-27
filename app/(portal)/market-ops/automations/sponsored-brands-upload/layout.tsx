import { notFound } from "next/navigation";
import { assertItemAccess } from "@/lib/permissions";
import { SPONSORED_BRANDS_UPLOAD_ENABLED } from "@/lib/features";

export default async function SponsoredBrandsUploadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!SPONSORED_BRANDS_UPLOAD_ENABLED) notFound();
  await assertItemAccess("marketOps", "sponsored-brands-upload");
  return <>{children}</>;
}
