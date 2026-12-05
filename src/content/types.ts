// Content model for both locales. `en.ts` and `ar.ts` must both satisfy
// `SiteContent`, so a missing translation is a type error, not a hole
// discovered in production.

export interface Stat {
  value: string;
  label: string;
}

export interface NavLink {
  href: string;
  label: string;
}

export interface LiveItem {
  name: string;
  url: string;
  meta: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
  /** Where this group actually shipped — never a percentage. */
  evidence: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  bullets: string[];
}

export interface EducationItem {
  period: string;
  degree: string;
  org: string;
  note: string;
}

export interface Certification {
  name: string;
  issuer: string;
}

export interface Service {
  title: string;
  description: string;
  points: string[];
}

export interface Channel {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export interface Project {
  slug: string;
  /** "A" … "D" */
  index: string;
  title: string;
  sector: string;
  status: string;
  year: string;
  headline: string;
  summary: string;
  stack: string[];
  url: string;
  urlLabel: string;
  dossier: {
    problem: string;
    role: string;
    architecture: string;
    challenges: string[];
    solution: string;
    outcome: string;
    tech: string;
  };
}

export interface SiteContent {
  lang: "en" | "ar";
  dir: "ltr" | "rtl";
  meta: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
  };
  nav: {
    links: NavLink[];
    resume: string;
    langSwitch: { href: string; label: string; ariaLabel: string };
    menuOpen: string;
    menuClose: string;
    skip: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    lede: string;
    availability: string;
    ctaPrimary: { label: string; href: string };
    ctaSecondary: { label: string; href: string };
    stats: Stat[];
    /** Ghosted bilingual watermark behind the headline. */
    watermark: string;
    watermarkLang: "ar" | "en";
    portraitCaption: string;
  };
  live: {
    label: string;
    items: LiveItem[];
  };
  about: {
    index: string;
    label: string;
    title: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  skills: {
    index: string;
    label: string;
    title: string;
    note: string;
    groups: SkillGroup[];
  };
  experience: {
    index: string;
    label: string;
    title: string;
    items: ExperienceItem[];
    education: EducationItem;
  };
  work: {
    index: string;
    label: string;
    title: string;
    note: string;
    projects: Project[];
    caseLabel: string;
    viewCase: string;
    liveSite: string;
    problem: string;
    role: string;
    architecture: string;
    challenges: string;
    solution: string;
    outcome: string;
    tech: string;
    backToWork: string;
    nextCase: string;
  };
  certifications: {
    index: string;
    label: string;
    title: string;
    items: Certification[];
    languagesLabel: string;
    languages: string;
  };
  services: {
    index: string;
    label: string;
    title: string;
    note: string;
    items: Service[];
    cta: string;
  };
  github: {
    index: string;
    label: string;
    title: string;
    description: string;
    repos: string;
    followers: string;
    contributions: string;
    viewProfile: string;
    fallbackNote: string;
  };
  socialProof: {
    index: string;
    label: string;
    title: string;
    testimonialsNote: string;
    writingTitle: string;
    writingNote: string;
    requestReferences: string;
  };
  contact: {
    index: string;
    label: string;
    title: string;
    titleAccent: string;
    lead: string;
    form: {
      name: string;
      email: string;
      topic: string;
      message: string;
      submit: string;
      topics: string[];
      namePlaceholder: string;
      emailPlaceholder: string;
      messagePlaceholder: string;
      privacyNote: string;
      validation: { name: string; email: string; message: string };
    };
    directLabel: string;
    channels: Channel[];
    resumeCta: string;
  };
  footer: {
    tagline: string;
    colophon: string;
    copyright: string;
    backToTop: string;
    builtWith: string;
  };
}
