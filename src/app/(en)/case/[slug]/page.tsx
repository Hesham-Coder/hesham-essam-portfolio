import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { en } from "@/content/en";
import { CasePage } from "@/components/CasePage";

const projects = en.work.projects;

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
    title: `${p.title} — ${en.meta.title}`,
    description: p.summary,
    alternates: {
      canonical: `/case/${p.slug}/`,
      languages: {
        en: `/case/${p.slug}/`,
        ar: `/ar/case/${p.slug}/`,
        "x-default": `/case/${p.slug}/`,
      },
    },
    openGraph: {
      title: `${p.title} — Hesham Essam`,
      description: p.summary,
      url: `/case/${p.slug}/`,
      locale: "en_US",
    },
  };
}

export default async function Case({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  return <CasePage c={en} project={project} next={next.slug === project.slug ? undefined : next} />;
}
