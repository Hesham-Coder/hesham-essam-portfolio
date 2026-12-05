// GitHub Pages project site. Set NEXT_PUBLIC_BASE_PATH when building for
// deployment (e.g. "/hesham-essam-portfolio"); empty for local dev.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (p: string) => `${basePath}${p}`;

// Canonical production origin (includes the project path).
export const SITE_URL = "https://hesham-coder.github.io/hesham-essam-portfolio";

export const person = {
  name: "Hesham Essam",
  nameAr: "هشام عصام",
  jobTitle: "Full-Stack Developer",
  email: "hesham1essam@gmail.com",
  telephone: "+201556766477",
  github: "https://github.com/Hesham-Coder",
  linkedin: "https://www.linkedin.com/in/hesham-essam-dev/",
  locale: { en: "en_US", ar: "ar_EG" } as const,
};
