import type { SiteContent } from "@/content/types";
import { person } from "@/lib/site";
import { Section } from "./Section";
import { Reveal } from "./Motion";

// Honest placeholders by design: no invented testimonials, no fake
// blog posts. Two panels that state exactly what exists and how to
// get it.

export function SocialProof({ c }: { c: SiteContent }) {
  return (
    <Section
      id="references"
      index={c.socialProof.index}
      label={c.socialProof.label}
      title={c.socialProof.title}
      wide
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Reveal>
          <div className="panel flex h-full flex-col p-6 sm:p-7">
            <span className="label">01 · {c.socialProof.label}</span>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              {c.socialProof.testimonialsNote}
            </p>
            <a
              href={`mailto:${person.email}?subject=${encodeURIComponent(
                c.lang === "en" ? "Reference request" : "طلب توصية",
              )}`}
              className="mt-auto inline-flex items-center gap-2 pt-6 text-[14.5px] font-semibold text-accent"
            >
              {c.socialProof.requestReferences}
              <span aria-hidden>→</span>
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="panel flex h-full flex-col p-6 sm:p-7">
            <span className="label">02 · {c.socialProof.writingTitle}</span>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              {c.socialProof.writingNote}
            </p>
            <span
              aria-hidden
              className="mt-auto inline-flex items-center gap-2 pt-6 font-mono text-[13px] text-muted"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
              coming soon
            </span>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
