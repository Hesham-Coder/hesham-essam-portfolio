// Content model for both locales. `en.ts` and `ar.ts` must both satisfy
// `SiteContent` so missing translations fail at compile time.

export interface Chapter {
  id: string;
  index: string;
  label: string;
  folio: string;
  note: string;
  margin: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface LiveItem {
  name: string;
  url: string;
  meta: string;
}

export interface SchematicLayer {
  code: string;
  title: string;
  summary: string;
  detail: string;
}

export interface SchematicProject {
  slug: string;
  name: string;
  tag: string;
  note: string;
  layers: SchematicLayer[];
}

export interface SkillGroup {
  title: string;
  summary: string;
  items: string[];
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

export interface Channel {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export interface MindsetPoint {
  step: string;
  title: string;
  body: string;
  evidence: string;
}

export interface HumanPoint {
  title: string;
  body: string;
}

export interface ProjectScreenshots {
  desktop: string;
  mobile: string;
  altDesktop: string;
  altMobile: string;
  caption: string;
}

export interface CareLinkPlateTab {
  id: string;
  label: string;
  heading: string;
  summary: string;
  items: { key: string; detail: string }[];
}

export interface Project {
  slug: string;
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
  repoUrl?: string;
  repoLabel?: string;
  screenshots?: ProjectScreenshots;
  /** The live site allows being shown inside this portfolio. */
  embeddable?: boolean;
  dossier: {
    problem: string;
    role: string;
    decisions: string;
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
  chapters: Chapter[];
  nav: {
    resume: string;
    hireMe: string;
    langSwitch: { href: string; label: string; ariaLabel: string };
    menuOpen: string;
    menuClose: string;
    skip: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    statement: string;
    lede: string;
    availability: string;
    ctaPrimary: { label: string; href: string };
    ctaSecondary: { label: string; href: string };
    ctaResume: { label: string; href: string };
    stats: Stat[];
    portraitCaption: string;
    schematicTitle: string;
    schematicSubtitle: string;
    schematicNoteLabel: string;
    schematicProjects: SchematicProject[];
  };
  live: {
    label: string;
    items: LiveItem[];
  };
  origin: {
    label: string;
    title: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
    portraitAlt: string;
    timelineLabel: string;
    items: ExperienceItem[];
    education: EducationItem;
  };
  mindset: {
    label: string;
    title: string;
    note: string;
    points: MindsetPoint[];
  };
  work: {
    label: string;
    title: string;
    note: string;
    desktopView: string;
    mobileView: string;
    viewCase: string;
    liveSite: string;
    viewRepo: string;
    problem: string;
    role: string;
    decisions: string;
    architecture: string;
    challenges: string;
    solution: string;
    outcome: string;
    tech: string;
    backToWork: string;
    nextCase: string;
    carelinkPlate: {
      eyebrow: string;
      title: string;
      tabs: CareLinkPlateTab[];
    };
  };
  craft: {
    label: string;
    title: string;
    note: string;
    groups: SkillGroup[];
    certTitle: string;
    certs: Certification[];
    languagesLabel: string;
    languages: string;
  };
  beyond: {
    label: string;
    title: string;
    quote: string;
    note: string;
    points: HumanPoint[];
  };
  github: {
    label: string;
    title: string;
    description: string;
    repos: string;
    followers: string;
    contributions: string;
    viewProfile: string;
    fallbackNote: string;
  };
  contact: {
    label: string;
    title: string;
    titleAccent: string;
    lead: string;
    copyEmailLabel: string;
    copiedFeedback: string;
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
    locationLabel: string;
    channels: Channel[];
    resumeCta: string;
    location: string;
  };
  footer: {
    tagline: string;
    colophon: string;
    copyright: string;
    backToTop: string;
    builtWith: string;
  };
}
