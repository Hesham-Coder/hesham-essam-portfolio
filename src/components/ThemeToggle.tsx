"use client";

import { useSyncExternalStore } from "react";

// Sun / moon toggle. Theme state lives on <html class="dark"> — the
// same store the no-flash script writes — so the icon and the page
// can never disagree. useSyncExternalStore instead of setState-in-
// effect: the DOM class is the source of truth, not component state.

const EVENT = "signal-theme-change";

function subscribe(onStoreChange: () => void) {
  window.addEventListener(EVENT, onStoreChange);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onStoreChange);
  return () => {
    window.removeEventListener(EVENT, onStoreChange);
    mq.removeEventListener("change", onStoreChange);
  };
}

const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => false;

export function ThemeToggle({
  label,
  labelDark,
  labelLight,
}: {
  label: string;
  labelDark: string;
  labelLight: string;
}) {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private mode: class still flips for this page view */
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={dark ? labelLight : labelDark}
      aria-pressed={dark}
      className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
    >
      <span aria-hidden className="text-[15px] leading-none">
        {dark ? "☀" : "☾"}
      </span>
    </button>
  );
}
