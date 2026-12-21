import { useEffect, useRef, useEffectEvent } from "react";
import type { PixelTrip } from "./PixelFlight";

type RoamOptions = {
  active?: string;
  paused: boolean;
  playful: boolean;
  trip?: PixelTrip;
  onTrip: (trip?: PixelTrip) => void;
};

export function usePixelRoam({ active, paused, playful, trip, onTrip }: RoamOptions) {
  const turn = useRef(0);
  const next = useRef(0);
  const unanswered = useRef(0);
  const away = useRef(false);
  const abortRoam = useEffectEvent(() => {
    if (trip?.kind === "roam") onTrip(undefined);
  });
  const begin = useEffectEvent((x?: number, y?: number) => {
    if (trip || paused || document.hidden) return;
    // Slow down after unacknowledged trips, up to one every 54 seconds.
    const delay = playful ? 11000 : Math.min(54000, 18000 + unanswered.current * 9000);
    next.current = Date.now() + delay;
    unanswered.current += 1;
    onTrip({ kind: "roam", turn: turn.current++, x, y });
  });

  useEffect(() => {
    const abort = new AbortController();
    window.addEventListener("blur", () => { away.current = true; abortRoam(); }, { signal: abort.signal });
    window.addEventListener("focus", () => { away.current = false; }, { signal: abort.signal });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    if (paused || (trip && trip.kind !== "roam") || active === "settings" || active === "contact") return;
    const listeners = new AbortController();
    const options = { passive: true, capture: true, signal: listeners.signal };
    let pointer: { x: number; y: number } | undefined;
    let held = false;
    let timer = 0;
    const schedule = () => {
      clearTimeout(timer);
      if (trip || held || away.current || document.hidden) return;
      const wait = Math.max(next.current - Date.now(), playful ? 2300 : 3300);
      timer = window.setTimeout(() => {
        if (document.activeElement?.matches("input, select, textarea, [contenteditable=true]")) return;
        begin(pointer?.x, pointer?.y);
      }, wait);
    };
    function interrupt() {
      abortRoam();
      schedule();
    }
    function ridingWindow(target: EventTarget | null) {
      return target instanceof Element && target.closest("[data-window-heading]") && document.querySelector("[data-pixel-flight] [data-perched]");
    }
    function press(e: PointerEvent) {
      if ((e.target as Element).closest("[data-pixel-handle], [data-pixel-dock], [data-pixel-scene]")) {
        unanswered.current = 0;
        next.current = Math.min(next.current, Date.now() + 11000);
      }
      if (ridingWindow(e.target) || (e.target as Element).closest("[data-pixel-runner]")) return;
      held = true;
      interrupt();
    }
    function release() {
      held = false;
      schedule();
    }
    document.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse") pointer = { x: event.clientX, y: event.clientY };
    }, options);
    document.addEventListener("pointerdown", press, options);
    document.addEventListener("pointerup", release, options);
    document.addEventListener("pointercancel", release, options);
    document.addEventListener("keydown", interrupt, options);
    document.addEventListener("scroll", interrupt, options);
    document.addEventListener("focusin", () => { if (!document.querySelector("[data-pixel-flight] [data-perched]")) interrupt(); }, options);
    document.addEventListener("visibilitychange", interrupt, options);
    window.addEventListener("focus", release, { signal: listeners.signal });
    window.addEventListener("blur", () => clearTimeout(timer), { signal: listeners.signal });
    schedule();
    return () => {
      clearTimeout(timer);
      listeners.abort();
    };
  }, [paused, active, playful, trip]);
}
