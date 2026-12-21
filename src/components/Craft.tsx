import type { SiteContent } from "@/content/types";
import { Block } from "./Chapter";
import { Reveal, Stagger, Item } from "./Motion";

export function Craft({ c }: { c: SiteContent }) {
  return (
    <Block label={c.craft.label} title={c.craft.title} note={c.craft.note}>
      <Stagger className="grid gap-5 md:grid-cols-2">
        {c.craft.groups.map((g, idx) => (
          <Item
            key={g.title}
            as="article"
            className="flex flex-col border border-rule-strong bg-paper-elevated p-6"
          >
            <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-3">
              <h3 className="text-step-1b font-medium text-ink">{g.title}</h3>
              <span className="font-mono text-[12px] text-accent">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </div>

            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">{g.summary}</p>

            <ul className="mt-4 flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <li key={s} className="tag whitespace-normal">
                  {s}
                </li>
              ))}
            </ul>

            <p className="mt-auto border-t border-rule pt-4 font-mono text-[11.5px] leading-relaxed text-ink-soft">
              <span className="text-slate" aria-hidden="true">
                ✓{" "}
              </span>
              {g.evidence}
            </p>
          </Item>
        ))}
      </Stagger>

      {/* Education & Verified Credentials */}
      <div className="mt-14">
        <p className="label label-accent mb-4">{c.craft.certTitle}</p>
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Stagger as="ul" className="border-t border-ink">
            {c.craft.certs.map((cert) => (
              <Item
                as="li"
                key={cert.name}
                className="flex items-baseline justify-between gap-6 border-b border-rule py-3.5"
              >
                <span className="text-step-0 font-medium text-ink">{cert.name}</span>
                <span className="shrink-0 font-mono text-[12.5px] text-ink-muted">
                  {cert.issuer}
                </span>
              </Item>
            ))}
          </Stagger>

          <Reveal>
            <div className="flex h-full flex-col justify-center border border-ink bg-paper-elevated p-6">
              <span className="label">{c.craft.languagesLabel}</span>
              <p className="mt-2.5 text-step-1b font-medium text-ink">{c.craft.languages}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </Block>
  );
}
