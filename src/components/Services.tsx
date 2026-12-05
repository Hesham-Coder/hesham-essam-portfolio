import Link from "next/link";
import type { SiteContent } from "@/content/types";
import { Section } from "./Section";
import { Stagger, Item } from "./Motion";

// Services — four hireable offers, each with concrete deliverables.
// Ends on the contact CTA because this is the commercial beat.

export function Services({ c }: { c: SiteContent }) {
  return (
    <Section
      id="services"
      index={c.services.index}
      label={c.services.label}
      title={c.services.title}
      note={c.services.note}
      wide
      alt
    >
      <Stagger className="grid gap-5 md:grid-cols-2">
        {c.services.items.map((s, i) => (
          <Item key={s.title} as="article" className="panel flex flex-col p-6 sm:p-7">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[12px] font-semibold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[17.5px] font-semibold text-ink">{s.title}</h3>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{s.description}</p>
            <ul className="mt-4 space-y-2 border-t border-line pt-4">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3 text-[14px] text-muted">
                  <span aria-hidden className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-ember" />
                  {p}
                </li>
              ))}
            </ul>
          </Item>
        ))}
      </Stagger>

      <div className="mt-10">
        <Link href="#contact" className="btn btn-primary">
          {c.services.cta}
          <span aria-hidden>→</span>
        </Link>
      </div>
    </Section>
  );
}
