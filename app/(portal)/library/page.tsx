import { Library } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { LibraryView } from "@/components/library/library-view";
import { getLibraryOverview } from "@/lib/actions/library";
import { getT } from "@/lib/i18n/server";

// Central Library: everyone signed in can view it. Uploading is limited to the person's
// departments (their Teams) and approving to leaders/admins; lib/actions/library.ts checks both.
export default async function LibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getT();
  const [{ data, error }, params] = await Promise.all([getLibraryOverview(), searchParams]);
  const request = typeof params.request === "string" ? params.request : null;
  return (
    <>
      <PageHeader icon={Library} title={t("library.title")} description={t("library.description")} />
      <LibraryView initial={data} loadError={error} initialRequestId={request} />
    </>
  );
}
