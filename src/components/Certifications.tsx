import type { SiteContent } from "@/content/types";
import { Section } from "./Section";
import { Stagger, Item, Reveal } from "./Motion";

export function Certifications({ c }: { c: SiteContent }) {
  return (
    <Section
      id="certifications"
      index={c.certifications.index}
      label={c.certifications.label}
      title={c.certifications.title}
      wide
    >
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <Stagger as="ul" className="divide-y divide-line border-y border-line">
          {c.certifications.items.map((cert) => (
            <Item as="li" key={cert.name} className="flex items-baseline justify-between gap-6 py-4">
              <span className="text-[16px] font-medium text-ink">{cert.name}</span>
              <span className="shrink-0 font-mono text-[13px] text-muted">{cert.issuer}</span>
            </Item>
          ))}
        </Stagger>

        <Reveal>
          <div className="panel flex h-full flex-col justify-center p-6">
            <span className="label">{c.certifications.languagesLabel}</span>
            <p className="mt-3 text-[17px] font-medium text-ink">
              {c.certifications.languages}
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
