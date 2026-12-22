"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import type { Language } from "./copy";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { CursorArrow, type CursorPoint } from "./stolen-cursor";
import { lastSeen } from "./pixel-resident";
import styles from "./PixelHeist.module.css";

const grabAt = 720;
const runAt = 1650;
const doneAt = 2650;
const width = 150;
const height = width * 201 / 240;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

// Pixel leaves his spot, wrestles the arrow away and runs off with it. The page
// underneath keeps receiving clicks, and any click or key gives the arrow back.
export default function PixelHeist({ lang, start, onDone, onCancel }: {
  lang: Language;
  start: CursorPoint;
  onDone: () => void;
  onCancel: () => void;
}) {
  const ar = lang === "ar";
  const layer = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>("run");
  const [quip, setQuip] = useState("");
  const finish = useEffectEvent(onDone);
  const cancel = useEffectEvent(onCancel);

  useEffect(() => {
    const thief = layer.current?.querySelector<HTMLElement>("[data-thief]");
    const arrow = layer.current?.querySelector<SVGSVGElement>(":scope > svg");
    const bubble = layer.current?.querySelector<HTMLElement>("[data-heist-quip]");
    if (!thief || !arrow || !bubble) return;
    const exit = ar ? -1 : 1;
    const pointer = { ...start };
    const scene = document.querySelector('[data-window][data-active="true"] [data-pixel-scene] [data-size="scene"]')?.getBoundingClientRect();
    const from = performance.now() - lastSeen.at < 700 ? { x: lastSeen.x, y: lastSeen.y, scale: lastSeen.width / width }
      : scene?.width && scene.bottom > 0 && scene.top < window.innerHeight
      ? { x: scene.left + scene.width / 2, y: scene.top + scene.height / 2, scale: scene.width / width }
      : { x: exit < 0 ? -width : window.innerWidth + width, y: window.innerHeight - height, scale: 1 };
    const side = from.x < start.x ? -1 : 1;
    let grabbed: CursorPoint | undefined;
    let shown = "";
    let last = from.x;
    let began = 0;
    let frame = 0;

    const listeners = new AbortController();
    const options = { capture: true, passive: true, signal: listeners.signal };
    const stop = () => { cancelAnimationFrame(frame); listeners.abort(); };
    const abandon = () => { stop(); cancel(); };
    window.addEventListener("pointermove", (event) => { pointer.x = event.clientX; pointer.y = event.clientY; }, options);
    window.addEventListener("pointerdown", abandon, options);
    window.addEventListener("keydown", abandon, options);
    window.addEventListener("blur", abandon, options);
    document.addEventListener("visibilitychange", () => { if (document.hidden) abandon(); }, options);

    const show = (next: Pose, text: string) => {
      if (shown === next + text) return;
      shown = next + text;
      setPose(next);
      setQuip(text);
    };
    const beside = (point: CursorPoint) => ({
      x: clamp(point.x + side * width * .42, width / 2, window.innerWidth - width / 2),
      y: clamp(point.y + height * .2, height / 2, window.innerHeight - height / 2),
    });

    function tick(now: number) {
      began ||= now;
      const time = now - began;
      if (time >= doneAt) { stop(); finish(); return; }
      let x: number, y: number, scale = 1, facing = -side;
      const tip = { ...pointer, scale: .6, angle: 0 };

      if (time < grabAt) {
        const progress = time / grabAt;
        const eased = progress * progress * (3 - 2 * progress);
        const to = beside(pointer);
        x = mix(from.x, to.x, eased);
        y = mix(from.y, to.y, eased) - Math.sin(Math.PI * progress) * 46;
        scale = mix(from.scale, 1, eased);
        show("run", "");
      } else {
        grabbed ??= { ...pointer };
        const spot = beside(grabbed);
        if (time < runAt) {
          // A tug of war: the arrow strains toward wherever the visitor pulls it.
          const strain = Math.sin((time - grabAt) / 48) * 4;
          const dx = pointer.x - grabbed.x, dy = pointer.y - grabbed.y;
          const pull = Math.min(34, Math.hypot(dx, dy)) / Math.max(1, Math.hypot(dx, dy));
          x = spot.x + dx * pull * .45 + strain;
          y = spot.y + dy * pull * .3;
          tip.x = grabbed.x + dx * pull + strain;
          tip.y = grabbed.y + dy * pull;
          tip.scale = mix(.6, 1.1, clamp((time - grabAt) / 260, 0, 1));
          tip.angle = strain * 3;
          show(time < grabAt + 480 ? "net" : "wink", time < grabAt + 480
            ? ar ? "هات الماوس ده!" : "I’ll take that!"
            : ar ? "دوّر عليه بقى!" : "Come and find it!");
        } else {
          const progress = (time - runAt) / (doneAt - runAt);
          const eased = progress * progress;
          const out = exit < 0 ? -width : window.innerWidth + width;
          x = mix(spot.x, out, eased);
          y = mix(spot.y, window.innerHeight - height * .9, Math.min(1, progress * 1.5)) - Math.abs(Math.sin(progress * 11)) * 13;
          facing = exit;
          const carry = clamp(progress * 5, 0, 1);
          tip.x = mix(grabbed.x, x - 14, carry);
          tip.y = mix(grabbed.y, y - height * .8, carry);
          tip.scale = 1.1;
          tip.angle = Math.sin(progress * 22) * 13;
          show("run", ar ? "دوّر عليه بقى!" : "Come and find it!");
        }
      }
      if (time < grabAt && Math.abs(x - last) > .3) facing = Math.sign(x - last);
      last = x;
      thief!.dataset.facing = String(facing);
      thief!.style.visibility = "visible";
      thief!.style.transform = `translate3d(${x - width / 2}px,${y - height / 2}px,0) scale(${scale})`;
      arrow!.style.transform = `translate3d(${tip.x}px,${tip.y}px,0) rotate(${tip.angle}deg) scale(${tip.scale})`;
      const half = bubble!.offsetWidth / 2 + 8;
      bubble!.style.transform = `translate3d(${clamp(x, half, window.innerWidth - half)}px,${Math.max(8, y - height * .5 - 92)}px,0) translateX(-50%)`;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return stop;
  }, [start, ar]);

  return <div ref={layer} className={styles.layer} dir="ltr" data-pixel-heist aria-hidden="true">
    <div data-thief className={styles.thief} style={{ "--pixel-width": `${width}px` } as CSSProperties}>
      <div className={styles.facing}><PixelCharacter size="roam" pose={pose} /></div>
    </div>
    <CursorArrow className={styles.arrow} />
    <span className={styles.quip} data-heist-quip dir={ar ? "rtl" : "ltr"}>{quip}</span>
  </div>;
}
