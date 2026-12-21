import type { ReactNode } from "react";
import type { SiteContent } from "@/content/types";
import { ChapterOpener, Reveal } from "./Motion";

export function Chapter({
  c,
  id,
  dark = false,
  children,
}: {
  c: SiteContent;
  id: string;
  dark?: boolean;
  children: ReactNode;
}) {
  const ch = c.chapters.find((x) => x.id === id);
  if (!ch) return null;

  const marginLang = c.lang === "en" ? "ar" : "en";
  const marginDir = c.lang === "en" ? "rtl" : "ltr";

  return (
    <section
      id={ch.id}
      aria-label={ch.folio}
      className={dark ? "band-dark" : undefined}
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <ChapterOpener folio={ch.folio} note={ch.note} />
        <div className="spread mt-10">
          {ch.margin ? (
            <Reveal
              delay={0.08}
              x={c.dir === "rtl" ? -10 : 10}
              className="margin-note"
            >
              <span lang={marginLang} dir={marginDir}>
                {ch.margin}
              </span>
            </Reveal>
          ) : null}
          <div className="spread__main min-w-0">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function Block({
  label,
  title,
  note,
  id,
  children,
}: {
  label?: string;
  title: ReactNode;
  note?: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div id={id} className="mt-16 first:mt-0 scroll-mt-24">
      <Reveal>
        {label ? <p className="label label-accent mb-3">{label}</p> : null}
        <h2 className="max-w-3xl text-balance font-medium text-step-3">{title}</h2>
        {note ? <p className="note">{note}</p> : null}
      </Reveal>
      {children ? <div className="mt-10">{children}</div> : null}
    </div>
  );
}
