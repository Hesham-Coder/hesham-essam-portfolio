import type { SiteContent } from "@/content/types";
import { person } from "@/lib/site";

export function Footer({ c }: { c: SiteContent }) {
  return (
    <footer className="border-t border-rule-dark bg-ink text-on-dark">
      <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <p className="font-display text-step-1b font-medium text-on-dark">
              {c.lang === "ar" ? person.nameAr : person.name}
              <span className="text-accent-ink">.</span>
            </p>
            <p className="mt-1 text-[14px] text-on-dark-muted">{c.footer.tagline}</p>
            <p className="mt-3 font-mono text-[11.5px] uppercase tracking-[0.1em] text-on-dark-muted">
              {c.footer.builtWith}
            </p>
          </div>

          <nav aria-label={c.lang === "en" ? "Footer" : "التذييل"}>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
              {c.contact.channels.map((ch) => (
                <li key={ch.label}>
                  <a
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    className="text-on-dark-muted transition-colors hover:text-accent-ink"
                  >
                    {ch.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href="#top"
            className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-on-dark-muted transition-colors hover:text-on-dark"
          >
            <span aria-hidden="true">↑</span>
            {c.footer.backToTop}
          </a>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-rule-dark pt-6 font-mono text-[12px] text-on-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{c.footer.copyright}</p>
          <p>{c.footer.colophon}</p>
        </div>
      </div>
    </footer>
  );
}
