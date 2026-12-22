import { useEffect, useRef, useState, type RefObject } from "react";
import { acts, showLength } from "./show-script";

// Only trigger on repeated passes THROUGH Pixel. Fast travel across the desktop,
// reading, text selection and dragging windows must never count as teasing.
type Catch = { act: number; x: number; y: number; at: number };
const busy = "a,button:not([data-show-tap]),input,textarea,select,summary,label,[role=button],[role=link],[data-window-heading],[contenteditable],[data-adjusting],[data-show-controls]";
const protectedBeats = [[0, 9], [13.4, 21.2], [26.4, 28.3], [31, 34.1], [46.1, 54], [57.3, 60], [64, 75]];

export function useCursorBox(time: RefObject<number>, act: number, enabled: boolean) {
  const [caught, setCaught] = useState<Catch>();
  const used = useRef(-1);
  const until = (acts[act + 1]?.at ?? showLength) - 1.35;

  useEffect(() => {
    if (!enabled || used.current === act || act === 0 || act === 6) return;
    let previous: { x: number; y: number; t: number } | undefined;
    let hits: number[] = [];
    let direction = 0;
    let bounds: DOMRect | undefined;
    let measured = -Infinity;
    function reset() {
      previous = undefined;
      direction = 0;
      hits = [];
    }
    function move(e: PointerEvent) {
      if (used.current === act) return;
      const seconds = time.current;
      if (document.hidden || e.pointerType !== "mouse" || !e.isPrimary || e.buttons ||
          seconds >= until || seconds < acts[act].at + .72 ||
          protectedBeats.some(([from, to]) => seconds >= from && seconds < to) ||
          (e.target instanceof Element && e.target.closest(busy))) {
        reset();
        return;
      }
      const now = e.timeStamp;
      if (now - measured > 120 || !bounds) {
        bounds = document.querySelector<HTMLElement>("[data-show-actor]")?.getBoundingClientRect();
        measured = now;
      }
      if (!bounds?.width) return;
      const dx = e.clientX - (bounds.left + bounds.width / 2);
      const dy = e.clientY - (bounds.top + bounds.height / 2);
      const radius = Math.max(115, bounds.width * 1.12);
      if (Math.hypot(dx, dy) > radius) { reset(); return; }
      if (!previous || now - previous.t > 360) {
        previous = { x: dx, y: dy, t: now };
        return;
      }
      const ax = dx - previous.x, ay = dy - previous.y;
      const horizontal = Math.abs(ax) >= Math.abs(ay);
      const from = horizontal ? previous.x : previous.y, to = horizontal ? dx : dy;
      const edge = Math.min(36, bounds.width * .19);
      // A sweep above or beside Pixel must not count. Interpolate the crossing
      // point since a fast mouse can skip the entire drawing between events.
      if (Math.abs(to) < edge) return;
      if (to * from < 0 && Math.abs(from) >= edge &&
          Math.abs(to - from) / Math.max(12, now - previous.t) > .48 &&
          Math.sign(to) !== direction) {
        const fraction = from / (from - to);
        const miss = horizontal ? previous.y + ay * fraction : previous.x + ax * fraction;
        const reach = horizontal ? bounds.height * .48 : bounds.width * .36;
        if (Math.abs(miss) > reach) {
          reset();
          return;
        }
        direction = Math.sign(to);
        hits = hits.filter(t => now - t < 1650);
        hits.push(now);
        if (hits.length >= 4) {
          used.current = act;
          setCaught({ act, x: e.clientX, y: e.clientY, at: seconds });
        }
      }
      previous = { x: dx, y: dy, t: now };
    }
    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", reset, options);
    window.addEventListener("pointercancel", reset, options);
    window.addEventListener("blur", reset, options);
    window.addEventListener("resize", () => { measured = -Infinity; reset(); }, options);
    return () => controller.abort();
  }, [time, act, enabled, until]);

  return { caught: caught?.act === act ? caught : undefined, release: () => setCaught(undefined) };
}
