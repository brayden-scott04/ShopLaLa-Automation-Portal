import { PageHeader } from "@/components/page-header";
import { LaunchChecklistView } from "@/components/launch-checklist/launch-checklist-view";
import { launchChecklist } from "@/lib/nav";

export default async function LaunchChecklistPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id, tab } = await searchParams;
  return (
    <>
      <PageHeader icon={launchChecklist.icon} title={launchChecklist.name} description={launchChecklist.description} />
      <LaunchChecklistView
        initialId={typeof id === "string" ? id : null}
        initialTab={tab === "completed" || tab === "performance" ? tab : "active"}
      />
    </>
  );
}
