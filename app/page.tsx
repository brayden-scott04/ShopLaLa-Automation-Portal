import { redirect } from "next/navigation";
import { getMyLandingPath } from "@/lib/permissions";

export default async function Home() {
  redirect(await getMyLandingPath());
}
