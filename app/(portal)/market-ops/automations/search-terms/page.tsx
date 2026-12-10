import { PageHeader } from "@/components/page-header";
import { searchTerms } from "@/lib/nav";
import SearchTermsView from "./search-terms-view";

export default function SearchTermsPage() {
  return (
    <>
      <PageHeader icon={searchTerms.icon} title={searchTerms.name} description={searchTerms.description} />
      <SearchTermsView />
    </>
  );
}
