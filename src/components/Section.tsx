import type { ReactNode } from "react";
import { Reveal } from "./Motion";

// Shared section chrome: mono index + label rule, editorial headline,
// optional note. The hairline top border keeps the "control room"
// structural rhythm down the page.

export function Section({
  id,
  index,
  label,
  title,
  note,
  children,
  wide = false,
  alt = false,
}: {
  id: string;
  index: string;
  label: string;
  title: ReactNode;
  note?: string;
  children: ReactNode;
  wide?: boolean;
  alt?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`border-t border-line ${alt ? "bg-surface/50" : ""}`}
    >
      <div className={`mx-auto px-5 py-20 sm:px-8 sm:py-24 ${wide ? "max-w-6xl" : "max-w-5xl"}`}>
        <Reveal>
          <p className="label flex items-center gap-3">
            <span className="text-accent">{index}</span>
            <span className="h-px w-6 bg-line-strong" aria-hidden />
            {label}
          </p>
          <h2 id={`${id}-title`} className="mt-4 max-w-3xl text-balance font-semibold text-h2">
            {title}
          </h2>
          {note && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">{note}</p>}
        </Reveal>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
