import type { SiteContent } from "@/content/types";
import { person } from "@/lib/site";

export function Footer({ c }: { c: SiteContent }) {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <p className="text-lg font-semibold text-ink">
              {c.lang === "ar" ? person.nameAr : person.name}
              <span className="text-ember">.</span>
            </p>
            <p className="mt-1 text-[14px] text-muted">{c.footer.tagline}</p>
          </div>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
              {c.contact.channels.map((ch) => (
                <li key={ch.label}>
                  <a
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    className="text-ink-soft transition-colors hover:text-accent"
                  >
                    {ch.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href="#top"
            className="inline-flex items-center gap-2 font-mono text-[13px] text-muted transition-colors hover:text-ink"
          >
            <span aria-hidden>↑</span>
            {c.footer.backToTop}
          </a>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 font-mono text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{c.footer.copyright}</p>
          <p>{c.footer.colophon}</p>
        </div>
      </div>
    </footer>
  );
}
