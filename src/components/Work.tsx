import Link from "next/link";
import type { Project, SiteContent } from "@/content/types";
import { Block } from "./Chapter";
import { Stagger, Item } from "./Motion";
import { ProjectShowcase } from "./ProjectShowcase";

export function Work({ c, projects }: { c: SiteContent; projects: Project[] }) {
  const casePrefix = c.lang === "ar" ? "/ar/case" : "/case";

  return (
    <Block label={c.work.label} title={c.work.title} note={c.work.note}>
      <Stagger className="space-y-14">
        {projects.map((p) => (
          <Item
            key={p.slug}
            as="article"
            className="border-t-2 border-ink pt-8"
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Editorial Case Breakdown */}
              <div className="min-w-0 lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center border border-ink bg-paper-elevated font-mono text-[13px] font-medium text-accent">
                    {p.index}
                  </span>
                  <span className="tag tag--live">{p.status}</span>
                  <span className="tag">{p.sector}</span>
                  <span className="font-mono text-[11.5px] text-ink-muted">{p.year}</span>
                </div>

                <h3 className="mt-5 text-step-2 font-medium text-ink">{p.title}</h3>
                <p className="mt-2.5 text-step-1b text-ink-soft">{p.headline}</p>
                <p className="mt-4 text-step-0 text-ink-soft">{p.summary}</p>

                <dl className="mt-6 space-y-3 border-t border-rule pt-4 text-[14.5px]">
                  <div className="grid gap-1 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                    <dt className="label pt-0.5">{c.work.role}</dt>
                    <dd className="text-ink-soft">{p.dossier.role}</dd>
                  </div>
                  <div className="grid gap-1 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                    <dt className="label pt-0.5">{c.work.outcome}</dt>
                    <dd className="text-ink">{p.dossier.outcome}</dd>
                  </div>
                </dl>

                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <li key={s} className="tag whitespace-normal">
                      {s}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href={`${casePrefix}/${p.slug}/`} className="btn btn-primary">
                    {c.work.viewCase}
                    <span aria-hidden="true">→</span>
                  </Link>

                  {p.url !== p.repoUrl ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                    >
                      {c.work.liveSite}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}

                  {p.repoUrl ? (
                    <a
                      href={p.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                    >
                      {c.work.viewRepo}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Visual Presentation Frame */}
              <div className="min-w-0 lg:col-span-6">
                <ProjectShowcase c={c} project={p} />
              </div>
            </div>
          </Item>
        ))}
      </Stagger>
    </Block>
  );
}
