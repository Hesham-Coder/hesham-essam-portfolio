import type { SiteContent } from "@/content/types";
import type { GithubStats } from "@/lib/github";
import { person } from "@/lib/site";
import { Block } from "./Chapter";
import { Reveal, Stagger, Item } from "./Motion";

export function Github({ c, stats }: { c: SiteContent; stats: GithubStats }) {
  const readouts = [
    { label: c.github.repos, value: stats.ok ? String(stats.repos) : "–" },
    { label: c.github.followers, value: stats.ok ? String(stats.followers) : "–" },
    { label: c.github.contributions, value: stats.ok ? stats.since : "–" },
  ];

  return (
    <Block label={c.github.label} title={c.github.title} note={c.github.description}>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_auto] lg:items-end">
        <Stagger className="ledger grid-cols-2! md:grid-cols-3!">
          {readouts.map((r) => (
            <Item key={r.label} className="last:col-span-2 md:last:col-span-1">
              <span className="block font-mono text-step-2 font-medium leading-none text-ink">
                {r.value}
              </span>
              <span className="label mt-3 block">{r.label}</span>
            </Item>
          ))}
        </Stagger>

        <Reveal delay={0.1}>
          <a
            href={person.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary w-full justify-center sm:w-auto"
          >
            {c.github.viewProfile}
            <span aria-hidden="true">↗</span>
          </a>
        </Reveal>
      </div>

      {!stats.ok ? (
        <p role="status" className="mt-4 font-mono text-[12px] text-ink-muted">
          {c.github.fallbackNote}
        </p>
      ) : null}
    </Block>
  );
}
