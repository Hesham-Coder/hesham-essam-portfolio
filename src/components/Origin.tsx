import type { SiteContent } from "@/content/types";
import { withBase } from "@/lib/site";
import { Block } from "./Chapter";
import { Reveal, Stagger, Item } from "./Motion";

export function Origin({ c }: { c: SiteContent }) {
  return (
    <Block label={c.origin.label} title={c.origin.title}>
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Narrative prose */}
        <Reveal className="min-w-0 lg:col-span-7">
          <div className="space-y-5 text-step-0" style={{ maxWidth: "var(--measure)" }}>
            {c.origin.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "text-ink" : "text-ink-soft"}>
                {p}
              </p>
            ))}
          </div>
        </Reveal>

        {/* Portrait & Factual Ledger */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <Reveal delay={0.06}>
            <figure className="border border-ink bg-paper-elevated p-3">
              <div className="aspect-[497/509] w-full overflow-hidden bg-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBase("/portrait.jpg")}
                  alt={c.origin.portraitAlt}
                  width={497}
                  height={509}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[11.5px] text-ink-muted">
                <span>{c.hero.portraitCaption}</span>
                <span>Alexandria, EG</span>
              </figcaption>
            </figure>
          </Reveal>

          <Stagger as="dl" className="grid grid-cols-1 border border-rule-strong bg-rule gap-px sm:grid-cols-2">
            {c.origin.facts.map((f) => (
              <Item key={f.label} className="bg-paper-elevated p-4">
                <dt className="label">{f.label}</dt>
                <dd className="mt-1.5 text-[14.5px] font-medium text-ink">{f.value}</dd>
              </Item>
            ))}
          </Stagger>
        </div>
      </div>

      {/* Career & Academic Timeline */}
      <div className="mt-14">
        <p className="label label-accent mb-4">{c.origin.timelineLabel}</p>
        <Stagger as="ol" className="border-t border-ink">
          {c.origin.items.map((job) => (
            <Item as="li" key={job.role + job.period} className="dossier-row">
              <div>
                <span className="block font-mono text-[13px] font-medium text-accent">
                  {job.period}
                </span>
                <span className="mt-1.5 block font-mono text-[12px] uppercase tracking-[0.1em] text-ink-muted">
                  {job.org}
                </span>
              </div>
              <div>
                <h3 className="text-step-1b font-medium text-ink">{job.role}</h3>
                <ul className="mt-3 space-y-2">
                  {job.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-step-0 text-ink-soft">
                      <span aria-hidden="true" className="mt-[0.72em] h-px w-3 shrink-0 bg-rule-strong" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Item>
          ))}
        </Stagger>

        <Reveal>
          <div className="dossier-row border-t-ink!">
            <div>
              <span className="block font-mono text-[13px] font-medium text-slate">
                {c.origin.education.period}
              </span>
            </div>
            <div>
              <h3 className="text-step-1b font-medium text-ink">{c.origin.education.degree}</h3>
              <p className="mt-1 text-[15px] font-medium text-ink-soft">{c.origin.education.org}</p>
              <p className="mt-2 max-w-[46rem] text-[15px] leading-relaxed text-ink-soft">
                {c.origin.education.note}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Block>
  );
}
