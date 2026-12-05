"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteContent } from "@/content/types";
import { withBase } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

// Sticky top bar: section links (recruiter scan path), resume, locale
// switch, theme. Collapses to a sheet on mobile. The progress hairline
// at the bottom doubles as scroll position feedback.

export function Navbar({ c }: { c: SiteContent }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? h.scrollTop / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the sheet on Escape and when the viewport can show the bar.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "border-b border-line bg-canvas/85 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Primary">
        <Link
          href="/"
          className="font-mono text-[13px] font-semibold tracking-tight text-ink"
          aria-label={c.hero.portraitCaption}
        >
          {c.lang === "ar" ? "هشام عصام" : "HESHAM ESSAM"}
          <span className="text-ember">.</span>
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {c.nav.links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="text-[13.5px] font-medium text-ink-soft transition-colors hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {/* Plain anchor: the PDF is an asset, not a route — Link would
              prefetch an RSC tree for it and 404. */}
          <a
            href={withBase("/resume.pdf")}
            className="hidden rounded-full border border-line px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-line-strong sm:inline-flex"
          >
            {c.nav.resume}
          </a>
          <Link
            href={c.nav.langSwitch.href}
            hrefLang={c.lang === "en" ? "ar" : "en"}
            aria-label={c.nav.langSwitch.ariaLabel}
            className="rounded-full border border-line px-3 py-2 font-mono text-[13px] font-semibold text-ink transition-colors hover:border-line-strong"
          >
            {c.nav.langSwitch.label}
          </Link>
          <ThemeToggle
            label={c.lang === "en" ? "Toggle color theme" : "تبديل المظهر"}
            labelDark={c.lang === "en" ? "Switch to dark" : "حوّل إلى الداكن"}
            labelLight={c.lang === "en" ? "Switch to light" : "حوّل إلى الفاتح"}
          />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? c.nav.menuClose : c.nav.menuOpen}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink lg:hidden"
          >
            <span aria-hidden className="font-mono text-sm">
              {open ? "✕" : "☰"}
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile sheet */}
      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-line bg-canvas px-5 pb-6 pt-4 lg:hidden"
      >
        <ul className="flex flex-col gap-1">
          {c.nav.links.map((l, i) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-3 rounded-lg px-2 py-2.5 text-base font-medium text-ink hover:bg-surface-2"
              >
                <span className="font-mono text-[11px] text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={withBase("/resume.pdf")}
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center rounded-full bg-ember px-4 py-3 text-sm font-semibold text-on-ember"
            >
              {c.nav.resume}
            </a>
          </li>
        </ul>
      </div>

      {/* Scroll progress hairline */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-[left] bg-ember rtl:origin-[right]"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  );
}
