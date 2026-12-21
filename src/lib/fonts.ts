import {
  Archivo,
  Newsreader,
  IBM_Plex_Mono,
  IBM_Plex_Sans_Arabic,
  Amiri,
} from "next/font/google";

// Self-hosted at build time by next/font (zero runtime Google requests).
// Latin faces fall through per-glyph to the Arabic companions:
// Newsreader → Amiri (display), Archivo → IBM Plex Sans Arabic (body),
// IBM Plex Mono → IBM Plex Sans Arabic (indices & metadata).

export const newsreader = Newsreader({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--font-newsreader",
  style: ["normal", "italic"],
});

export const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archivo",
});

export const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--font-plex-mono",
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  preload: false,
  display: "swap",
  variable: "--font-plex-arabic",
});

export const amiri = Amiri({
  weight: ["400", "700"],
  subsets: ["arabic", "latin"],
  preload: false,
  display: "swap",
  variable: "--font-amiri",
});

export const fontClass = `${newsreader.variable} ${archivo.variable} ${plexMono.variable} ${plexArabic.variable} ${amiri.variable}`;
