import Link from "next/link";
import type { SiteContent, Project } from "@/content/types";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Reveal } from "./Motion";
import { MotionConfig } from "framer-motion";

// Case dossier — the long-form version of one work card. Same
// anatomy in both locales: context → engineering challenge →
// decisions → stack → result.

export function CasePage({ c, project, next }: { c: SiteContent; project: Project; next?: Project }) {
  const d = project.dossier;
  const rows: { label: string; body: string }[] = [
    { label: c.work.problem, body: d.problem },
    { label: c.work.role, body: d.role },
    { label: c.work.architecture, body: d.architecture },
    { label: c.work.solution, body: d.solution },
    { label: c.work.outcome, body: d.outcome },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" />
      <a href="#main" className="skip-link">
        {c.nav.skip}
      </a>
      <Navbar c={c} />
      <main id="main">
        {/* Header */}
        <header className="border-b border-line pt-28 sm:pt-32">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <Reveal>
              <Link
                href="/#work"
                className="inline-flex items-center gap-2 font-mono text-[13px] text-muted transition-colors hover:text-ink"
              >
                <span aria-hidden>←</span>
                {c.work.backToWork}
              </Link>

              <div className="mt-8 flex items-center gap-4">
                <span
                  aria-hidden
                  className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface-2 font-mono text-base font-bold text-accent"
                >
                  {project.index}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip">{project.sector}</span>
                  <span className="chip">{project.status}</span>
                  <span className="chip">{project.year}</span>
                </div>
              </div>

              <h1 className="mt-6 text-balance font-semibold text-display !leading-[1.06]">
                {project.title}
              </h1>
              <p className="mt-5 max-w-2xl text-lede text-ink-soft">{project.headline}</p>

              <div className="mt-7 flex flex-wrap items-center gap-4 pb-2">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {c.work.liveSite}: {project.urlLabel}
                  <span aria-hidden>↗</span>
                </a>
              </div>
            </Reveal>
          </div>
        </header>

        {/* Dossier body */}
        <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
          <div className="space-y-12">
            {rows.map((r, i) => (
              <Reveal key={r.label} delay={i * 0.04}>
                <article className="grid gap-3 border-t border-line pt-8 sm:grid-cols-[10rem_1fr] sm:gap-8">
                  <h2 className="label pt-1">{r.label}</h2>
                  <p className="text-pretty text-[16.5px] leading-[1.75] text-ink-soft">{r.body}</p>
                </article>
              </Reveal>
            ))}

            {/* Challenges */}
            <Reveal>
              <article className="grid gap-3 border-t border-line pt-8 sm:grid-cols-[10rem_1fr] sm:gap-8">
                <h2 className="label pt-1">{c.work.challenges}</h2>
                <ol className="space-y-4">
                  {d.challenges.map((ch, i) => (
                    <li key={ch} className="flex gap-4">
                      <span className="mt-0.5 font-mono text-[12px] font-semibold text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-pretty text-[16.5px] leading-[1.75] text-ink-soft">
                        {ch}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>

            {/* Stack */}
            <Reveal>
              <article className="grid gap-3 border-t border-line pt-8 sm:grid-cols-[10rem_1fr] sm:gap-8">
                <h2 className="label pt-1">{c.work.tech}</h2>
                <ul className="flex flex-wrap gap-1.5">
                  {d.tech.split(" · ").map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </div>

          {/* Next case */}
          {next && (
            <Reveal delay={0.1}>
              <Link
                href={`/case/${next.slug}/`}
                className="group mt-16 flex items-center justify-between gap-6 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line-strong sm:p-8"
              >
                <div className="min-w-0">
                  <span className="label">{c.work.nextCase}</span>
                  <p className="mt-2 truncate text-[19px] font-semibold text-ink transition-colors group-hover:text-accent">
                    {next.title}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="shrink-0 font-mono text-2xl text-accent transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                >
                  →
                </span>
              </Link>
            </Reveal>
          )}
        </div>
      </main>
      <Footer c={c} />
    </MotionConfig>
  );
}
