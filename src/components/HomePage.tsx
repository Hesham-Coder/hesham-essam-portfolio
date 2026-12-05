import type { SiteContent } from "@/content/types";
import { Hero } from "./Hero";
import { Navbar } from "./Navbar";
import { About } from "./About";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { Work } from "./Work";
import { Certifications } from "./Certifications";
import { Services } from "./Services";
import { Github } from "./Github";
import { SocialProof } from "./SocialProof";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { MotionConfig } from "framer-motion";
import type { GithubStats } from "@/lib/github";

// The whole home page, assembled once per locale. Section order is the
// recruiter scan path pinned in STRATEGY.md.

export function HomePage({ c, stats }: { c: SiteContent; stats: GithubStats }) {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top" />
      <a href="#main" className="skip-link">
        {c.nav.skip}
      </a>
      <Navbar c={c} />
      <main id="main">
        <Hero c={c} />
        <About c={c} />
        <Skills c={c} />
        <Experience c={c} />
        <Work c={c} />
        <Certifications c={c} />
        <Services c={c} />
        <Github c={c} stats={stats} />
        <SocialProof c={c} />
        <Contact c={c} />
      </main>
      <Footer c={c} />
    </MotionConfig>
  );
}
