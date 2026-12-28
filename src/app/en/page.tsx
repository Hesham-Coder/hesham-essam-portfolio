import type { Metadata } from "next";
import Desktop from "@/components/idea-os/Desktop";
import { en } from "@/content/en";
import { getProjects } from "@/lib/projects";
import { person } from "@/lib/site";

const title = "IDEA OS — Hesham Essam, Full-Stack Developer";
const description = "Explore Hesham Essam’s full-stack projects, try live design and engineering demos, and start a collaboration from the IDEA OS desktop.";
const image = "/og-pixel-en.jpg";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: "website",
    url: "/en/",
    siteName: "IDEA OS",
    locale: person.locale.en,
    title,
    description,
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Page() {
  return <Desktop lang="en" projects={getProjects("en")} profile={en.origin} cv={{ certs: en.craft.certs }} />;
}
