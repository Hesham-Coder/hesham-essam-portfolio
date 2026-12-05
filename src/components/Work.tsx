import Link from "next/link";
import type { SiteContent } from "@/content/types";
import { Section } from "./Section";
import { Stagger, Item } from "./Motion";

// The work grid: four production systems, each a hairline card with
// index letter, sector/status chips, headline, stack — and a route
// into the full case dossier.

export function Work({ c }: { c: SiteContent }) {
  return (
    <Section
      id="work"
      index={c.work.index}
      label={c.work.label}
      title={c.work.title}
      note={c.work.note}
      wide
      alt
    >
      <Stagger className="grid gap-5 md:grid-cols-2">
        {c.work.projects.map((p) => (
          <Item key={p.slug} as="article" className="group flex flex-col">
            <Link
              href={`/case/${p.slug}/`}
              className="panel flex h-full flex-col p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 font-mono text-sm font-bold text-accent transition-colors group-hover:border-accent/40"
                >
                  {p.index}
                </span>
                <span className="text-right">
                  <span className="chip block">{p.sector}</span>
                </span>
              </div>

              <h3 className="mt-5 text-[19px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                {p.title}
              </h3>
              <p className="mt-1 font-mono text-[12px] text-muted">
                {p.status} · {p.year}
              </p>

              <p className="mt-4 text-pretty text-[15.5px] leading-relaxed text-ink-soft">
                {p.headline}
              </p>

              <ul className="mt-5 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>

              <span className="mt-6 inline-flex items-center gap-2 border-t border-line pt-4 text-[14px] font-semibold text-accent">
                {c.work.viewCase}
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </Item>
        ))}
      </Stagger>
    </Section>
  );
}
