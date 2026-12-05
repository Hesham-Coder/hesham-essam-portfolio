import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ar } from "@/content/ar";
import { CasePage } from "@/components/CasePage";

const projects = ar.work.projects;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.title} — ${ar.meta.title}`,
    description: p.summary,
    alternates: {
      canonical: `/ar/case/${p.slug}/`,
      languages: {
        en: `/case/${p.slug}/`,
        ar: `/ar/case/${p.slug}/`,
        "x-default": `/case/${p.slug}/`,
      },
    },
    openGraph: {
      title: `${p.title} — هشام عصام`,
      description: p.summary,
      url: `/ar/case/${p.slug}/`,
      locale: "ar_EG",
    },
  };
}

export default async function Case({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  return <CasePage c={ar} project={project} next={next.slug === project.slug ? undefined : next} />;
}
