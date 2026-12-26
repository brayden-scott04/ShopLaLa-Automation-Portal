import { PageHeader } from "@/components/page-header";
import { topUpValidation } from "@/lib/nav";
import ValidationView from "./validation-view";

export default function TopUpValidationPage() {
  return (
    <>
      <PageHeader icon={topUpValidation.icon} title={topUpValidation.name} description={topUpValidation.description} />
      <ValidationView />
    </>
  );
}
