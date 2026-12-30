import { Analytics } from "@/components/Analytics";
import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import { ar } from "@/content/ar";
import { SITE_URL, person } from "@/lib/site";
import { fontClass } from "@/lib/fonts";
import "../globals.css";

const alexandria = Alexandria({
  subsets: ["arabic"],
  weight: "variable",
  display: "swap",
  variable: "--font-alexandria",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: ar.meta.title,
  description: ar.meta.description,
  alternates: {
    canonical: "/",
    languages: {
      en: "/en/",
      ar: "/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    title: ar.meta.ogTitle,
    description: ar.meta.ogDescription,
    siteName: person.name,
    locale: person.locale.ar,
    images: [
      {
        url: "/og-pixel-ar.jpg",
        width: 1200,
        height: 630,
        alt: "هشام عصام — مطوّر Full-Stack",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: ar.meta.ogTitle,
    description: ar.meta.ogDescription,
    images: ["/og-pixel-ar.jpg"],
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
    <html lang="ar" dir="rtl" className={`${fontClass} ${alexandria.variable}`} suppressHydrationWarning>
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
