import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Both editions plus every case dossier, with reciprocal hreflang.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const cases = getProjects("en").map((p) => ({
    url: `${SITE_URL}/case/${p.slug}/`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
    alternates: {
      languages: {
        en: `${SITE_URL}/case/${p.slug}/`,
        ar: `${SITE_URL}/ar/case/${p.slug}/`,
      },
    },
  }));

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 1,
      alternates: {
        languages: { en: `${SITE_URL}/`, ar: `${SITE_URL}/ar/` },
      },
    },
    {
      url: `${SITE_URL}/ar/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
      alternates: {
        languages: { en: `${SITE_URL}/`, ar: `${SITE_URL}/ar/` },
      },
    },
    ...cases,
  ];
}
