import { Landing } from "@/components/public/landing";
import { getPublicContent } from "@/lib/server/content";

export default async function Home() {
  const { projects } = await getPublicContent();
  return <Landing initialProjects={projects} />;
}
