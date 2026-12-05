import type { SiteContent } from "@/content/types";
import { Section } from "./Section";
import { Stagger, Item } from "./Motion";

// Skills, by concern — every group carries its evidence line. No
// percentage bars (banned): the proof is where each kit shipped.

export function Skills({ c }: { c: SiteContent }) {
  return (
    <Section
      id="skills"
      index={c.skills.index}
      label={c.skills.label}
      title={c.skills.title}
      note={c.skills.note}
      wide
      alt
    >
      <Stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {c.skills.groups.map((g) => (
          <Item
            key={g.title}
            as="article"
            className="panel flex flex-col p-6 transition-colors duration-300 hover:border-line-strong"
          >
            <h3 className="font-mono text-[13px] font-semibold uppercase tracking-wider text-accent">
              {g.title}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-5 text-[13px] leading-relaxed text-muted">
              <span className="text-accent" aria-hidden>
                ✓{" "}
              </span>
              {g.evidence}
            </p>
          </Item>
        ))}
      </Stagger>
    </Section>
  );
}
