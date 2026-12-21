import type { SiteContent } from "@/content/types";
import { withBase } from "@/lib/site";
import { Plate00Schematic } from "./Plate00Schematic";

export function Hero({ c }: { c: SiteContent }) {
  return (
    <section
      id="introduction"
      aria-label={c.chapters[0]?.folio}
      className="border-b border-rule-strong bg-paper pt-28 sm:pt-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 pb-14 sm:px-8 lg:px-12 lg:pb-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="tag tag--live">
                <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                {c.hero.availability}
              </span>
            </div>

            <p className="label mt-6">{c.hero.eyebrow}</p>

            <h1 className="mt-4 max-w-3xl text-balance font-medium text-step-4 text-ink">
              {c.hero.headline}{" "}
              <span className="text-accent">{c.hero.headlineAccent}</span>
            </h1>

            <p className="mt-6 max-w-2xl border-s-2 border-accent ps-4 text-step-1b font-normal text-ink">
              {c.hero.statement}
            </p>

            <p className="mt-5 max-w-2xl text-step-0 text-ink-soft">
              {c.hero.lede}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={c.hero.ctaPrimary.href} className="btn btn-primary">
                {c.hero.ctaPrimary.label}
                <span aria-hidden="true">↓</span>
              </a>
              <a href={c.hero.ctaSecondary.href} className="btn btn-secondary">
                {c.hero.ctaSecondary.label}
                <span aria-hidden="true">→</span>
              </a>
              <a href={withBase(c.hero.ctaResume.href)} className="btn btn-ghost">
                {c.hero.ctaResume.label}
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            {/* Verified Colophon Proof Strip */}
            <dl className="ledger mt-10">
              {c.hero.stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block font-mono text-step-2 font-medium text-ink">
                      {s.value}
                    </span>
                    <span className="mt-1.5 block font-mono text-[11.5px] leading-snug text-ink-soft">
                      {s.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right signature visual element — Plate 00 Interactive Systems Schematic */}
          <div className="min-w-0 lg:col-span-5">
            <Plate00Schematic c={c} />
          </div>
        </div>
      </div>

      {/* Live & Source Verification Bar */}
      <div className="border-t border-rule bg-paper-deep">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-4 sm:px-8 lg:px-12">
          <span className="label shrink-0 text-accent!">{c.live.label}</span>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
            {c.live.items.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-baseline gap-1.5 text-[13.5px] text-ink-soft transition-colors hover:text-accent"
                >
                  <span className="font-medium text-ink group-hover:text-accent">
                    {item.name}
                  </span>
                  <span className="font-mono text-[11.5px] text-ink-muted">{item.meta}</span>
                  <span aria-hidden="true" className="text-[11px]">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
