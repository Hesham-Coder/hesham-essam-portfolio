import type { SiteContent } from "@/content/types";
import { contactMessage, whatsappLink } from "@/lib/contact";
import { person } from "@/lib/site";

export function Footer({ c, projectTitle }: { c: SiteContent; projectTitle?: string }) {
  const caseStudy = projectTitle !== undefined;
  const channels = caseStudy
    ? c.contact.channels.flatMap((channel) => channel.href === `tel:${person.telephone}` ? [
      { ...channel, label: c.lang === "ar" ? "واتساب" : "WhatsApp", href: whatsappLink(contactMessage(c.lang, projectTitle)), external: true },
      { ...channel, label: c.lang === "ar" ? "اتصال" : "Call" },
    ] : [channel])
    : c.contact.channels;

  return (
    <footer className="border-t border-rule-dark bg-ink text-on-dark" style={caseStudy ? { paddingBlockEnd: "var(--contact-dock-height)" } : undefined}>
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

          <nav aria-label={c.lang === "en" ? "Footer" : "التذييل"} data-case-contact={caseStudy ? "" : undefined}>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
              {channels.map((ch) => (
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
