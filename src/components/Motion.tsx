"use client";

import { useEffect, useRef, type ReactNode, type ElementType } from "react";

// Lightweight WAAPI + IntersectionObserver motion system.
// Content always renders at opacity: 1 in HTML/SSR so nothing can ever
// remain invisible if JS fails or before scroll triggers fire.
// Animations only enhance elements that enter from below the fold.

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Reveal({
  children,
  delay = 0,
  y = 12,
  x = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

    const rect = el.getBoundingClientRect();
    // Already visible above or near the fold: keep instant, never flicker.
    if (rect.top < window.innerHeight * 0.94) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.disconnect();
          el.animate(
            [
              { opacity: 0.25, transform: `translate3d(${x}px, ${y}px, 0)` },
              { opacity: 1, transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: 360,
              delay: delay * 1000,
              easing: EASE,
              fill: "backwards",
            },
          );
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.04 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [delay, x, y]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

export function Stagger({
  children,
  className,
  delay = 0,
  stagger = 0.045,
  y = 10,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  y?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.disconnect();
          const kids = Array.from(el.children) as HTMLElement[];
          kids.slice(0, 8).forEach((kid, idx) => {
            kid.animate(
              [
                { opacity: 0.3, transform: `translate3d(0, ${y}px, 0)` },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
              ],
              {
                duration: 340,
                delay: delay * 1000 + idx * stagger * 1000,
                easing: EASE,
                fill: "backwards",
              },
            );
          });
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.04 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [delay, stagger, y]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

export function Item({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
}) {
  return <Tag className={className}>{children}</Tag>;
}

export function ChapterOpener({
  folio,
  note,
}: {
  folio: string;
  note: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;
    const rule = el.querySelector<HTMLElement>("[data-rule]");
    if (!rule) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.disconnect();
          const origin = document.dir === "rtl" ? "right" : "left";
          rule.animate(
            [{ transform: "scaleX(0.15)", transformOrigin: origin }, { transform: "scaleX(1)", transformOrigin: origin }],
            { duration: 480, easing: EASE, fill: "backwards" },
          );
        }
      },
      { threshold: 0.05 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="opener">
      <span
        data-rule
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-current opacity-85"
        style={{ pointerEvents: "none", transformOrigin: "left" }}
      />
      <span className="opener__folio">{folio}</span>
      <span className="opener__note">{note}</span>
    </div>
  );
}

export function ProgressHairline() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="progress" />;
}
