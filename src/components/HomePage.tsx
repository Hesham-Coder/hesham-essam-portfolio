import type { Project, SiteContent } from "@/content/types";
import type { GithubStats } from "@/lib/github";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { Chapter } from "./Chapter";
import { Origin } from "./Origin";
import { Mindset } from "./Mindset";
import { Work } from "./Work";
import { Github } from "./Github";
import { Craft } from "./Craft";
import { Human } from "./Human";
import { Contact } from "./Contact";
import { Footer } from "./Footer";

export function HomePage({ c, stats, projects }: { c: SiteContent; stats: GithubStats; projects: Project[] }) {
  return (
    <>
      <div id="top" />
      <a href="#main" className="skip-link">
        {c.nav.skip}
      </a>
      <Navbar c={c} />
      <main id="main">
        {/* Chapter 01 — The Introduction */}
        <Hero c={c} />

        {/* Chapter 02 — The Origin */}
        <Chapter c={c} id="origin">
          <Origin c={c} />
        </Chapter>

        {/* Chapter 03 — The Mindset (Charcoal Band) */}
        <Chapter c={c} id="mindset" dark>
          <Mindset c={c} />
        </Chapter>

        {/* Chapter 04 — Selected Work */}
        <Chapter c={c} id="work">
          <Work c={c} projects={projects} />
          <Github c={c} stats={stats} />
        </Chapter>

        {/* Chapter 05 — The Craft */}
        <Chapter c={c} id="craft">
          <Craft c={c} />
        </Chapter>

        {/* Chapter 06 — Beyond the Code */}
        <Chapter c={c} id="beyond">
          <Human c={c} />
        </Chapter>

        {/* Chapter 07 — The Next Chapter (Charcoal Colophon) */}
        <Chapter c={c} id="next" dark>
          <Contact c={c} />
        </Chapter>
      </main>
      <Footer c={c} />
    </>
  );
}
