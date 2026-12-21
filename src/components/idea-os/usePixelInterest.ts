import { useEffect, useRef, useState } from "react";

// Only a returning-visitor flag persists beyond this tab. Navigation and
// service interest are transient and never include contact form contents.
export function usePixelInterest(enabled: boolean, active?: string) {
  const [welcomeBack, setWelcomeBack] = useState(false);
  const [section, onServices] = useState<HTMLElement | null>(null);
  const [services, setServices] = useState(false);
  const [hesitant, setHesitant] = useState(false);
  const checked = useRef(false);
  const path = useRef<{ id: string; time: number }[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const frame = requestAnimationFrame(() => {
      if (checked.current) return;
      checked.current = true;
      try {
        const key = "idea-os:pixel-visited";
        setWelcomeBack(localStorage.getItem(key) === "yes");
        localStorage.setItem(key, "yes");
      } catch { /* The guide works with storage blocked. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, [enabled]);

  useEffect(() => {
    const now = Date.now();
    const list = path.current.filter((item) => now - item.time < 24000);
    if (!enabled || !active || active.startsWith("project-") || active === "contact" || active === "settings") {
      path.current = [];
    } else if (list.at(-1)?.id !== active) {
      path.current = [...list.slice(-3), { id: active, time: now }];
    }
    const turns = path.current;
    const backtracking = turns.length >= 3 && turns.at(-3)?.id === active;
    const frame = requestAnimationFrame(() => setHesitant(backtracking));
    const expiry = window.setTimeout(() => setHesitant(false), 18000);
    return () => { cancelAnimationFrame(frame); clearTimeout(expiry); };
  }, [active, enabled]);

  useEffect(() => {
    if (!enabled || active !== "about" || services) return;
    if (!section) return;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.intersectionRatio >= .32) timer = window.setTimeout(() => {
        if (!document.hidden) setServices(true);
      }, 3600);
    }, { threshold: .32 });
    observer.observe(section);
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [enabled, active, services, section]);
  return { welcomeBack, services, hesitant, onServices };
}
