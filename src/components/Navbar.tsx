"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { withBase } from "@/lib/site";
import { ProgressHairline } from "./Motion";

const RAIL_MIN = 1180;

export function Navbar({ c }: { c: SiteContent }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("introduction");
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = c.chapters
      .map((ch) => document.getElementById(ch.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveId(visible.target.id);
      },
      { rootMargin: "-22% 0px -60% 0px", threshold: [0.05, 0.25] },
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [c.chapters]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= RAIL_MIN) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    const focusables = () =>
      Array.from(
        sheet.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    sheet.addEventListener("keydown", onKey);
    return () => sheet.removeEventListener("keydown", onKey);
  }, [open]);

  const homePrefix = c.lang === "ar" ? "/" : "/en/";

  return (
    <header className="masthead">
      <nav
        className="mx-auto flex h-full max-w-[1360px] items-center gap-4 px-5 sm:px-8 lg:px-12"
        aria-label={c.lang === "en" ? "Primary" : "التنقّل الرئيسي"}
      >
        <Link
          href={homePrefix}
          className="wordmark shrink-0 font-mono text-[13px] font-medium tracking-[0.14em]"
          aria-label={c.hero.portraitCaption}
        >
          {c.lang === "ar" ? "هشام عصام" : "HESHAM ESSAM"}
          <span className="text-accent">.</span>
        </Link>

        <ul className="hidden min-[1180px]:flex min-w-0 flex-1 items-center gap-3.5 xl:gap-5">
          {c.chapters.map((ch) => {
            const active = activeId === ch.id;
            return (
              <li key={ch.id}>
                <a
                  href={withBase(`${homePrefix}#${ch.id}`)}
                  aria-current={active ? "location" : undefined}
                  className={`label whitespace-nowrap transition-colors hover:text-ink ${
                    active ? "text-accent!" : ""
                  }`}
                >
                  <span aria-hidden="true" className={active ? "text-accent" : "text-rule-strong"}>
                    {ch.index}
                  </span>{" "}
                  {ch.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
          <a
            href={withBase(c.lang === "ar" ? "/resume-ar.pdf" : "/resume.pdf")}
            className="btn btn-ghost hidden px-3 py-1.5 text-[11px] sm:inline-flex"
          >
            {c.nav.resume}
          </a>
          <Link
            href={c.nav.langSwitch.href}
            hrefLang={c.lang === "en" ? "ar" : "en"}
            aria-label={c.nav.langSwitch.ariaLabel}
            className="btn btn-ghost px-3 py-1.5 text-[11px]"
          >
            {c.nav.langSwitch.label}
          </Link>
          <a
            href={withBase(`${homePrefix}#next`)}
            className="btn btn-primary px-3.5 py-1.5 text-[11px]"
          >
            {c.nav.hireMe}
          </a>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="chapter-sheet"
            aria-label={open ? c.nav.menuClose : c.nav.menuOpen}
            className="grid h-9 w-9 place-items-center border border-ink bg-paper-elevated text-[15px] text-ink min-[1180px]:hidden"
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </nav>

      <div
        id="chapter-sheet"
        ref={sheetRef}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-b border-ink bg-paper px-5 pb-6 pt-3 sm:px-8 min-[1180px]:hidden"
      >
        <ul>
          {c.chapters.map((ch) => (
            <li key={ch.id} className="border-b border-rule">
              <a
                href={withBase(`${homePrefix}#${ch.id}`)}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 py-3.5 text-[15.5px] font-medium text-ink"
              >
                <span className="font-mono text-[12px] text-accent">{ch.index}</span>
                {ch.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={withBase(c.lang === "ar" ? "/resume-ar.pdf" : "/resume.pdf")}
            onClick={() => setOpen(false)}
            className="btn btn-secondary"
          >
            {c.nav.resume}
          </a>
          <Link
            href={c.nav.langSwitch.href}
            hrefLang={c.lang === "en" ? "ar" : "en"}
            onClick={() => setOpen(false)}
            className="btn btn-ghost"
          >
            {c.nav.langSwitch.label}
          </Link>
        </div>
      </div>

      <ProgressHairline />
    </header>
  );
}
