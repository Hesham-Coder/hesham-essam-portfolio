import type { SiteContent } from "@/content/types";
import { Block } from "./Chapter";
import { Reveal, Stagger, Item } from "./Motion";

export function Human({ c }: { c: SiteContent }) {
  return (
    <Block label={c.beyond.label} title={c.beyond.title} note={c.beyond.note}>
      <Reveal>
        <blockquote className="mb-10 max-w-3xl border-s-2 border-accent ps-5 font-display text-step-2 font-normal text-ink">
          “{c.beyond.quote}”
        </blockquote>
      </Reveal>

      <Stagger className="grid gap-6 md:grid-cols-3">
        {c.beyond.points.map((pt, i) => (
          <Item
            key={pt.title}
            as="article"
            className="border-t border-ink pt-5"
          >
            <span className="font-mono text-[12px] font-medium text-accent" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2 text-step-1b font-medium text-ink">{pt.title}</h3>
            <p className="mt-2.5 text-step-0 text-ink-soft">{pt.body}</p>
          </Item>
        ))}
      </Stagger>
    </Block>
  );
}
