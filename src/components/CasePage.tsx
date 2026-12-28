import Link from "next/link";
import type { SiteContent, Project } from "@/content/types";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ContactDock } from "./ContactDock";
import { ProjectShowcase } from "./ProjectShowcase";

export function CasePage({
  c,
  project,
  next,
}: {
  c: SiteContent;
  project: Project;
  next?: Project;
}) {
  const d = project.dossier;
  const homeWork = c.lang === "ar" ? "/ar/#work" : "/#work";
  const casePrefix = c.lang === "ar" ? "/ar/case" : "/case";
  const translatedCase = c.lang === "ar" ? `/case/${project.slug}/` : `/ar/case/${project.slug}/`;

  const rows: { label: string; body: string }[] = [
    { label: c.work.problem, body: d.problem },
    { label: c.work.role, body: d.role },
    { label: c.work.decisions, body: d.decisions },
    { label: c.work.architecture, body: d.architecture },
    { label: c.work.solution, body: d.solution },
    { label: c.work.outcome, body: d.outcome },
  ].filter(({ body }) => body);
  const tech = d.tech.split(" · ").filter(Boolean);

  return (
    <>
      <div id="top" />
      <a href="#main" className="skip-link">
        {c.nav.skip}
      </a>
      <Navbar c={{
        ...c,
        chapters: c.chapters.filter(({ id }) => id === "work" || id === "next"),
        nav: { ...c.nav, langSwitch: { ...c.nav.langSwitch, href: translatedCase } },
      }} />
      <main id="main">
        <header className="border-b border-ink bg-paper pt-28 pb-12 sm:pt-36">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <Link
              href={homeWork}
              className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-accent"
            >
              <span aria-hidden="true">{c.lang === "ar" ? "→" : "←"}</span>
              {c.work.backToWork}
            </Link>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-10 w-10 place-items-center border border-ink bg-paper-elevated font-mono text-sm font-medium text-accent"
              >
                {project.index}
              </span>
              <span className="tag tag--live">{project.status}</span>
              {project.sector && <span className="tag">{project.sector}</span>}
              {project.year && <span className="tag">{project.year}</span>}
            </div>

            <h1 className="mt-6 text-balance font-medium text-step-4 text-ink">
              {project.title}
            </h1>
            <p className="mt-4 max-w-3xl text-step-1b text-ink-soft">{project.headline}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {project.url !== project.repoUrl ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {c.work.liveSite}: {project.urlLabel}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}

              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  {c.work.viewRepo}: {project.repoLabel}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
          {/* Visual Composition Showcase */}
          {(project.screenshots || project.slug === "carelink") && (
            <div className="mb-14">
              <ProjectShowcase c={c} project={project} />
            </div>
          )}

          {project.summary !== project.headline && !d.problem && (
            <p className="max-w-[46rem] pb-8 text-step-0 text-ink-soft">{project.summary}</p>
          )}

          {/* Full Engineering Dossier */}
          <div>
            {rows.map((r) => (
              <article key={r.label} className="dossier-row">
                <h2 className="label pt-1">{r.label}</h2>
                <p className="max-w-[46rem] text-step-0 text-ink-soft">{r.body}</p>
              </article>
            ))}

            {d.challenges.length > 0 && <article className="dossier-row">
              <h2 className="label pt-1">{c.work.challenges}</h2>
              <ol className="space-y-4">
                {d.challenges.map((ch, i) => (
                  <li key={ch} className="flex gap-4">
                    <span className="mt-0.5 font-mono text-[12px] font-medium text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="max-w-[46rem] text-step-0 text-ink-soft">{ch}</span>
                  </li>
                ))}
              </ol>
            </article>}

            {tech.length > 0 && <article className="dossier-row">
              <h2 className="label pt-1">{c.work.tech}</h2>
              <ul className="flex flex-wrap gap-1.5">
                {tech.map((t) => (
                  <li key={t} className="tag whitespace-normal">
                    {t}
                  </li>
                ))}
              </ul>
            </article>}
          </div>

          {next ? (
            <Link
              href={`${casePrefix}/${next.slug}/`}
              className="group mt-14 flex items-center justify-between gap-6 border border-ink bg-paper-elevated p-6 transition-colors hover:bg-paper-deep sm:p-8"
            >
              <div className="min-w-0">
                <span className="label">{c.work.nextCase}</span>
                <p className="mt-2 truncate text-step-1b font-medium text-ink">
                  {next.title}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="shrink-0 font-mono text-2xl text-accent transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              >
                →
              </span>
            </Link>
          ) : null}
        </div>
      </main>
      <Footer c={c} projectTitle={project.title} />
      <ContactDock lang={c.lang} projectTitle={project.title} />
    </>
  );
}
