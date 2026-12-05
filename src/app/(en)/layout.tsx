import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { en } from "@/content/en";
import { SITE_URL, person } from "@/lib/site";
import { ThemeInit } from "@/components/ThemeInit";
import "../globals.css";

// Arabic falls through per-glyph from Geist (Latin) to Plex Arabic —
// one stack, no wrapper elements, no duplicate Latin rendering.
const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "600", "700"],
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-plex-arabic",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: en.meta.title,
  description: en.meta.description,
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      ar: "/ar/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    title: en.meta.ogTitle,
    description: en.meta.ogDescription,
    siteName: person.name,
    locale: person.locale.en,
    images: [{ url: "/portrait.jpg", width: 400, height: 400, alt: "Hesham Essam" }],
  },
  twitter: {
    card: "summary_large_image",
    title: en.meta.ogTitle,
    description: en.meta.ogDescription,
    images: ["/portrait.jpg"],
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
  url: `${SITE_URL}/`,
  knowsLanguage: ["ar", "en"],
  sameAs: [person.github, person.linkedin],
  knowsAbout: [
    "React",
    "Next.js",
    "Angular",
    "TypeScript",
    "Node.js",
    "Django",
    "PostgreSQL",
    "Supabase",
    "Web Accessibility",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${GeistSans.variable} ${GeistMono.variable} ${plexArabic.variable}`}
    >
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        <ThemeInit />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
