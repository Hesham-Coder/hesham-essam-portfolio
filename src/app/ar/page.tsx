import type { Metadata } from "next";
import Desktop from "@/components/idea-os/Desktop";
import { ar } from "@/content/ar";
import { getProjects } from "@/lib/projects";
import { person } from "@/lib/site";

const title = "IDEA OS — هشام عصام، مطوّر ويب متكامل";
const description = "استكشف مشاريع هشام عصام، وجرّب أدوات التصميم والأتمتة، وابدأ التعاون من سطح مكتب IDEA OS بالعربية.";
const image = "/images/idea-os/pixel-flying.webp";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: "website",
    url: "/ar/",
    siteName: "IDEA OS",
    locale: person.locale.ar,
    title,
    description,
    images: [{ url: image, width: 418, height: 418, alt: "بيكسل، رفيق سطح مكتب IDEA OS" }],
  },
  twitter: { card: "summary", title, description, images: [image] },
};

export default function Page() {
  return <Desktop lang="ar" projects={getProjects("ar")} profile={ar.origin} />;
}
