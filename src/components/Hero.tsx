"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { SiteContent } from "@/content/types";
import { withBase } from "@/lib/site";

const EXP = [0.16, 1, 0.3, 1] as const;

// Hero = the recruiter's first 5 seconds: who, what, where, available,
// proof numbers, two actions. The bilingual ghost watermark is the
// signature move — the other language sits behind the headline at 5%
// opacity, announcing both editions at once.

export function Hero({ c }: { c: SiteContent }) {
  const reduce = useReducedMotion();

  const rise = (delay: number) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EXP },
  });

  return (
    <section className="relative overflow-hidden border-b border-line pt-28 sm:pt-32">
      {/* Ghosted dual-script watermark */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-16 select-none overflow-hidden text-center font-bold leading-none text-ink opacity-[0.045] ${
          c.hero.watermarkLang === "ar" ? "text-[19vw]" : "text-[13vw] tracking-tight"
        }`}
        style={{ whiteSpace: "nowrap" }}
      >
        {c.hero.watermark}
      </span>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <motion.p {...rise(0)} className="label">
              {c.hero.eyebrow}
            </motion.p>

            <motion.h1
              {...rise(0.08)}
              className="mt-5 max-w-4xl text-balance font-semibold text-display"
            >
              {c.hero.headline}{" "}
              <span className="text-accent">{c.hero.headlineAccent}</span>
            </motion.h1>

            <motion.p {...rise(0.16)} className="mt-6 max-w-2xl text-lede text-ink-soft">
              {c.hero.lede}
            </motion.p>

            <motion.div {...rise(0.24)} className="mt-7 flex flex-wrap items-center gap-3">
              <span className="chip border-ember/40 text-accent">
                <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-ember" aria-hidden />
                {c.hero.availability}
              </span>
            </motion.div>

            <motion.div {...rise(0.32)} className="mt-8 flex flex-wrap gap-3">
              <Link href={c.hero.ctaPrimary.href} className="btn btn-primary">
                {c.hero.ctaPrimary.label}
                <span aria-hidden>↓</span>
              </Link>
              {/* Asset, not a route — plain anchor to skip RSC prefetch. */}
              <a href={withBase(c.hero.ctaSecondary.href)} className="btn btn-ghost">
                {c.hero.ctaSecondary.label}
                <span aria-hidden>↓</span>
              </a>
            </motion.div>
          </div>

          {/* Portrait — real photo, square, hairline framed */}
          <motion.figure
            {...rise(0.4)}
            className="hidden w-56 shrink-0 lg:block"
          >
            <div className="overflow-hidden rounded-2xl border border-line bg-surface-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBase("/portrait.jpg")}
                alt={c.hero.portraitCaption}
                width={400}
                height={400}
                className="aspect-square w-full object-cover grayscale-[35%] transition-all duration-500 hover:grayscale-0"
                loading="eager"
              />
            </div>
            <figcaption className="mt-3 text-center font-mono text-[11px] text-muted">
              {c.hero.portraitCaption}
            </figcaption>
          </motion.figure>
        </div>

        {/* Hero stats — the permitted numerics, verbatim */}
        <motion.dl
          {...rise(0.5)}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4"
        >
          {c.hero.stats.map((s) => (
            <div key={s.label} className="bg-canvas px-5 py-6">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block font-mono text-3xl font-semibold text-ink">{s.value}</span>
                <span className="mt-1.5 block text-[13px] leading-snug text-muted">{s.label}</span>
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>

      {/* Live production strip */}
      <motion.div {...rise(0.6)} className="relative mt-14 border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 sm:px-8">
          <span className="label shrink-0">{c.live.label}</span>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {c.live.items.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-baseline gap-1.5 text-[13.5px] text-ink-soft transition-colors hover:text-accent"
                >
                  <span className="font-medium text-ink group-hover:text-accent">{item.name}</span>
                  <span className="font-mono text-[11.5px] text-muted">{item.meta}</span>
                  <span aria-hidden className="text-[10px] text-muted">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}
