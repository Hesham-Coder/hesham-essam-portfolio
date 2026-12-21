import type { SiteContent } from "@/content/types";
import { Block } from "./Chapter";
import { Stagger, Item } from "./Motion";

export function Mindset({ c }: { c: SiteContent }) {
  return (
    <Block label={c.mindset.label} title={c.mindset.title} note={c.mindset.note}>
      <Stagger
        as="ol"
        className="grid gap-px border border-rule-dark bg-rule-dark md:grid-cols-2"
      >
        {c.mindset.points.map((pt) => (
          <Item
            as="li"
            key={pt.step}
            className="flex flex-col justify-between bg-ink-elevated p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[14px] font-medium text-accent-ink">
                  {pt.step}
                </span>
                <span className="tag">{pt.evidence}</span>
              </div>
              <h3 className="mt-4 text-step-1b font-medium text-on-dark">{pt.title}</h3>
              <p className="mt-3 text-step-0 text-on-dark-muted">{pt.body}</p>
            </div>
          </Item>
        ))}
      </Stagger>
    </Block>
  );
}
