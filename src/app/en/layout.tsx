import { Analytics } from "@/components/Analytics";
import type { Metadata } from "next";
import { en } from "@/content/en";
import { SITE_URL, person } from "@/lib/site";
import { fontClass } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: en.meta.title,
  description: en.meta.description,
  alternates: {
    canonical: "/en/",
    languages: {
      en: "/en/",
      ar: "/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    url: "/en/",
    title: en.meta.ogTitle,
    description: en.meta.ogDescription,
    siteName: person.name,
    locale: person.locale.en,
    images: [
      {
        url: "/og-pixel-en.jpg",
        width: 1200,
        height: 630,
        alt: "Hesham Essam — Full-Stack Engineer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: en.meta.ogTitle,
    description: en.meta.ogDescription,
    images: ["/og-pixel-en.jpg"],
  },
  robots: { index: true, follow: true },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  alternateName: person.nameAr,
  jobTitle: person.jobTitle,
  email: `mailto:${person.email}`,
  telephone: person.telephone,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Alexandria",
    addressCountry: "EG",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Arab Academy for Science, Technology and Maritime Transport",
  },
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/portrait.jpg`,
  knowsLanguage: ["ar", "en"],
  sameAs: [person.github, person.linkedin],
  knowsAbout: [
    "React",
    "Next.js",
    "Angular",
    "TypeScript",
    "Node.js",
    "Express.js",
    "Django",
    "FastAPI",
    "PostgreSQL",
    "Prisma",
    "Supabase",
    "Row-Level Security",
    "Docker",
    "Playwright",
    "Web Accessibility",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" className={fontClass} suppressHydrationWarning>
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
