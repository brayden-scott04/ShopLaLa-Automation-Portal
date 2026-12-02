import { PageHeader } from "@/components/page-header";
import { FeedbackList } from "@/components/feedback/feedback-list";
import { feedback } from "@/lib/nav";
import { listFeedback } from "@/lib/actions/feedback";

export default async function FeedbackPage() {
  const { data, error } = await listFeedback();
  return (
    <>
      <PageHeader icon={feedback.icon} title={feedback.name} description={feedback.description} />
      <FeedbackList initial={data ?? []} loadError={error} />
    </>
  );
}
