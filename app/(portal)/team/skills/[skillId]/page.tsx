import { SkillDetailView } from "@/components/team/skill-detail-view";

// Every signed-in staff member can open a skill's dashboard, like the Skills tab itself.
export default async function SkillDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ skillId: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { skillId } = await params;
  const { from } = await searchParams;
  return <SkillDetailView skillId={skillId} from={typeof from === "string" ? from : undefined} />;
}
