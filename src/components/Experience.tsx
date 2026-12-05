import type { SiteContent } from "@/content/types";
import { Section } from "./Section";
import { Reveal, Stagger, Item } from "./Motion";

// Experience as a vertical timeline: period in mono at the rail,
// role/org as the heading, bullets as evidence. Education closes it.

export function Experience({ c }: { c: SiteContent }) {
  return (
    <Section
      id="experience"
      index={c.experience.index}
      label={c.experience.label}
      title={c.experience.title}
      wide
    >
      <div className="relative">
        {/* rail */}
        <span
          aria-hidden
          className="absolute bottom-4 left-[7px] top-3 w-px bg-line rtl:left-auto rtl:right-[7px]"
        />
        <Stagger as="ol" className="space-y-10">
          {c.experience.items.map((job) => (
            <Item as="li" key={job.role + job.period} className="relative pl-9 rtl:pl-0 rtl:pr-9">
              <span
                aria-hidden
                className="absolute left-0 top-2 h-[15px] w-[15px] rounded-full border-[3px] border-canvas bg-ember rtl:left-auto rtl:right-0"
              />
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-mono text-[13px] font-medium text-accent">{job.period}</span>
                <span className="chip">{job.org}</span>
              </div>
              <h3 className="mt-2 text-h3 font-semibold text-ink">{job.role}</h3>
              <ul className="mt-3 space-y-2">
                {job.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex gap-3 text-[15.5px] leading-relaxed text-ink-soft"
                  >
                    <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-line-strong" />
                    {b}
                  </li>
                ))}
              </ul>
            </Item>
          ))}
        </Stagger>

        {/* Education */}
        <Reveal className="mt-12">
          <div className="panel flex flex-col gap-3 p-6 sm:flex-row sm:items-baseline sm:gap-8">
            <span className="label shrink-0 sm:w-32">{c.experience.education.period}</span>
            <div>
              <h3 className="text-h3 font-semibold text-ink">{c.experience.education.degree}</h3>
              <p className="mt-1 text-[15px] text-ink-soft">{c.experience.education.org}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                {c.experience.education.note}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
