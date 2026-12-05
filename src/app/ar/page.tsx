import { ar } from "@/content/ar";
import { fetchGithubStats } from "@/lib/github";
import { HomePage } from "@/components/HomePage";

export default async function Page() {
  const stats = await fetchGithubStats();
  return <HomePage c={ar} stats={stats} />;
}
