import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { en } from "@/content/en";
import { getProjects } from "@/lib/projects";
import { person } from "@/lib/site";
import { CasePage } from "@/components/CasePage";

const projects = getProjects("en");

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
  const ogImg = p.screenshots?.desktop ?? "/og-pixel-en.jpg";
  return {
    title: `${p.title} — ${en.meta.title}`,
    description: p.summary,
    alternates: {
      canonical: `/en/case/${p.slug}/`,
      languages: {
        en: `/en/case/${p.slug}/`,
        ar: `/case/${p.slug}/`,
        "x-default": `/case/${p.slug}/`,
      },
    },
    openGraph: {
      type: "article",
      siteName: person.name,
      title: `${p.title} — Hesham Essam`,
      description: p.summary,
      url: `/en/case/${p.slug}/`,
      locale: person.locale.en,
      images: [{ url: ogImg, width: 1200, height: 630, alt: p.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${p.title} — Hesham Essam`,
      description: p.summary,
      images: [ogImg],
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
