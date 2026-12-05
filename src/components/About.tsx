import type { SiteContent } from "@/content/types";
import { Section } from "./Section";
import { Reveal, Stagger, Item } from "./Motion";

export function About({ c }: { c: SiteContent }) {
  return (
    <Section
      id="about"
      index={c.about.index}
      label={c.about.label}
      title={c.about.title}
      wide
    >
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <div className="space-y-5 text-[16.5px] leading-[1.75] text-ink-soft">
            {c.about.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "text-ink" : undefined}>
                {p}
              </p>
            ))}
          </div>
        </Reveal>

        {/* Fact rail — scannable in two seconds */}
        <Stagger as="ul" className="divide-y divide-line self-start border-y border-line">
          {c.about.facts.map((f) => (
            <Item as="li" key={f.label} className="py-4">
              <span className="label block">{f.label}</span>
              <span className="mt-1.5 block text-[15px] font-medium text-ink">{f.value}</span>
            </Item>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
