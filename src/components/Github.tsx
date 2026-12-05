import Link from "next/link";
import type { SiteContent } from "@/content/types";
import type { GithubStats } from "@/lib/github";
import { person } from "@/lib/site";
import { Section } from "./Section";
import { Reveal, Stagger, Item } from "./Motion";

// Server component: stats arrive as props from the page, fetched at
// build. Three mono readouts, one profile link — no widgets, no JS.

export function Github({ c, stats }: { c: SiteContent; stats: GithubStats }) {
  const readouts = [
    { label: c.github.repos, value: stats.ok ? String(stats.repos) : "–" },
    { label: c.github.followers, value: stats.ok ? String(stats.followers) : "–" },
    { label: c.github.contributions, value: stats.ok ? stats.since : "–" },
  ];

  return (
    <Section
      id="github"
      index={c.github.index}
      label={c.github.label}
      title={c.github.title}
      note={c.github.description}
      wide
      alt
    >
      <div className="grid gap-8 lg:grid-cols-[1.4fr_auto] lg:items-end">
        <Stagger className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          {readouts.map((r) => (
            <Item key={r.label} className="bg-canvas px-6 py-7">
              <span className="block font-mono text-[2.75rem] font-semibold leading-none text-ink">
                {r.value}
              </span>
              <span className="label mt-3 block">{r.label}</span>
            </Item>
          ))}
        </Stagger>

        <Reveal delay={0.15}>
          <Link
            href={person.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost w-full justify-center sm:w-auto"
          >
            {c.github.viewProfile}
            <span aria-hidden>↗</span>
          </Link>
        </Reveal>
      </div>

      {!stats.ok && (
        <Reveal>
          <p role="status" className="mt-5 font-mono text-[12.5px] text-muted">
            ⚠ {c.github.fallbackNote}
          </p>
        </Reveal>
      )}
    </Section>
  );
}
