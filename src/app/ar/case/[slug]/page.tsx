import { Moved } from "@/components/Moved";
import { getProjects } from "@/lib/projects";

export function generateStaticParams() {
  return getProjects("ar").map((p) => ({ slug: p.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Moved to={`/case/${(await params).slug}/`} />;
}
