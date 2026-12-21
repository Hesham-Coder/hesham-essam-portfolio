"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { planRoam } from "./pixel-roam";
import styles from "./PixelFlight.module.css";

export type PixelTrip = {
  kind: "point" | "tour" | "chase" | "drop" | "roam";
  impulse?: Point;
  turn?: number;
  target?: HTMLElement;
  x?: number;
  y?: number;
};

export type Point = { x: number; y: number };
export type Step = {
  catchable?: boolean;
  duration: number;
  pose: Pose;
  to: () => Point | undefined;
  arc?: number;
  size?: number;
  look?: () => number;
  easing?: "fall" | "linear" | "arrive";
  follow?: boolean;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;
const easing = (progress: number, mode?: Step["easing"]) => {
  if (mode === "fall") return progress * progress;
  if (mode === "linear") return progress;
  if (mode === "arrive") return 1 - (1 - progress) ** 3;
  return progress * progress * (3 - 2 * progress);
};

function visibleRect(element?: HTMLElement | null) {
  if (!element?.isConnected) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth) return;
  return rect;
}

export function PixelFlight({ trip, costume, onEnd, onCatch }: { onCatch: () => void; trip: PixelTrip; costume: boolean; onEnd: () => void }) {
  const layer = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>("fly");
  const finish = useEffectEvent(onEnd);

  useEffect(() => {
    const overlay = layer.current;
    const sprite = actor.current;
    if (!overlay || !sprite) return;
    const desktop = overlay.closest("main") ?? document;
    const dock = desktop.querySelector<HTMLElement>("[data-pixel-dock]");
    const dockRect = visibleRect(dock);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!dockRect || motion.matches) {
      const frame = requestAnimationFrame(() => finish());
      return () => cancelAnimationFrame(frame);
    }

    const fullWidth = sprite.offsetWidth || 76;
    const compact = window.innerWidth <= 820 || window.innerHeight < 440;
    const travelSize = compact ? 0.67 : 1;
    const radius = fullWidth * travelSize / 2;
    const foot = radius * 0.72;
    const taskbar = dock?.closest("footer");
    const floor = () => (taskbar?.getBoundingClientRect().top ?? dockRect.top - 6) - foot;
    const inside = ({ x, y }: Point): Point => ({
      x: clamp(x, radius + 3, window.innerWidth - radius - 3),
      y: clamp(y, radius + 3, window.innerHeight - radius - 3),
    });
    const dockPoint = (): Point => {
      const rect = visibleRect(dock) ?? dockRect;
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };
    const lip = () => inside({ x: dockPoint().x, y: floor() });
    const centerward = dockPoint().x < window.innerWidth / 2 ? 1 : -1;
    let point = dockPoint();
    let scale = 0.39;
    let cursor = inside({ x: trip.x ?? point.x + centerward * 190, y: trip.y ?? point.y - 170 });
    let steps: Step[] = [];
    let hideBehind: (() => string) | undefined;

    // Cache visible controls once per excursion. Navigation, scrolling, window
    // movement and viewport changes cancel the trip before these bounds go stale.
    let controls: DOMRect[] = [];
    let home: Point | undefined;
    let homeSize = .36;
    if (trip.kind === "roam") {
      const active = desktop.querySelector<HTMLElement>('[data-window][data-active="true"]');
      const scene = active?.querySelector<HTMLElement>("[data-pixel-scene]");
      const character = scene?.querySelector<HTMLElement>('[data-size="scene"]');
      const rect = visibleRect(character);
      const viewport = visibleRect(active?.querySelector<HTMLElement>("[data-window-body]"));
      const top = desktop.querySelector("header")?.getBoundingClientRect().bottom ?? 62;
      const bottom = floor() + foot;
      const atHome = rect && rect.top >= Math.max(top, viewport?.top ?? 0)
        && rect.bottom <= Math.min(bottom, viewport?.bottom ?? bottom);
      controls = Array.from(desktop.querySelectorAll<HTMLElement>(
        'button:not([data-pixel-scene]), [data-pixel-label], a, input, select, textarea, summary, [role="button"], [contenteditable="true"]',
      )).flatMap((control) => visibleRect(control) ?? []);
      const plan = planRoam({
        character: atHome ? rect : undefined, scene: visibleRect(scene), frame: visibleRect(active),
        others: Array.from(desktop.querySelectorAll<HTMLElement>('[data-window][data-active="false"]:not([hidden])'))
          .flatMap((panel) => visibleRect(panel) ?? []),
        top, bottom, dock: point, width: fullWidth, rtl: centerward === 1,
        turn: trip.turn ?? 0, cursor: () => cursor,
      });
      if (plan) {
        steps = plan.route;
        // A seated character rides the same window even while the user drags it.
        const seat = steps.find((step) => step.pose === "sit");
        const initial = visibleRect(active);
        const perch = seat?.to();
        if (seat && initial && perch) {
          seat.follow = true;
          seat.to = () => {
            const bounds = visibleRect(active);
            if (!bounds) return;
            const offsetX = bounds.left - initial.left;
            const offsetY = bounds.top - initial.top;
            if (atHome && rect) home = { x: rect.left + rect.width / 2 + offsetX, y: rect.top + rect.height / 2 + offsetY };
            return { x: perch.x + offsetX, y: perch.y + offsetY };
          };
        }
        home = point = plan.home;
        homeSize = scale = plan.homeSize;
        if (atHome) overlay.dataset.fromScene = "true";
      }
    }

    if (trip.kind === "point") {
      const target = trip.target;
      const scroller = target?.closest<HTMLElement>("[data-window-body]");
      const cue = () => {
        const rect = visibleRect(target);
        const clip = visibleRect(scroller);
        if (!rect || (clip && (rect.bottom <= clip.top || rect.top >= clip.bottom))) return;
        return rect;
      };
      const rect = cue();
      if (rect) {
        const gap = radius + 12;
        const room = [rect.left, window.innerWidth - rect.right, rect.top, floor() + foot - rect.bottom];
        const side = room.indexOf(Math.max(...room));
        const nearTarget = () => {
          const current = cue();
          if (!current) return;
          const x = (current.left + current.right) / 2;
          const y = (current.top + current.bottom) / 2;
          const candidates = [
            { x: current.left - gap, y },
            { x: current.right + gap, y },
            { x, y: current.top - gap },
            { x, y: current.bottom + gap },
          ];
          return inside(candidates[side]);
        };
        steps = [
          { duration: 780, pose: "fly", to: nearTarget, arc: 54, easing: "arrive" },
          { duration: 860, pose: side < 2 ? "point" : "peek", to: nearTarget, look: () => side === 0 ? 1 : -1, follow: true },
        ];
      }
    }

    if (trip.kind === "tour") {
      const activeWindow = desktop.querySelector<HTMLElement>('[data-window][data-active="true"]');
      const windowRect = () => activeWindow?.dataset.active === "true" ? visibleRect(activeWindow) : undefined;
      const rect = windowRect();
      const leftRoom = rect?.left ?? 0;
      const rightRoom = rect ? window.innerWidth - rect.right : 0;
      const edge = rightRoom >= leftRoom ? 1 : -1;
      const space = Math.max(leftRoom, rightRoom);
      const sideOf = (bounds: DOMRect) => edge === 1 ? bounds.right : bounds.left;

      if (!compact && rect && space >= radius * 2 + 7 && rect.top >= foot + radius + 4) {
        const atWindow = (place: "foot" | "seat") => () => {
          const current = windowRect();
          if (!current || current.top < radius + foot) return;
          const boundary = sideOf(current);
          const x = boundary + edge * (place === "seat" ? -radius * 0.86 : radius * 0.66);
          const y = place === "foot" ? floor() : current.top - foot + (place === "seat" ? 7 : 0);
          return inside({ x, y });
        };
        hideBehind = () => {
          const bounds = windowRect();
          if (!bounds) return "";
          return edge === 1 ? `inset(0 0 0 ${bounds.right}px)` : `inset(0 ${window.innerWidth - bounds.left}px 0 0)`;
        };
        const peek = () => {
          const bounds = windowRect();
          if (!bounds) return;
          return inside({ x: sideOf(bounds) + edge * radius * .35, y: bounds.top + radius * 1.4 });
        };
        const walkTime = clamp(Math.abs(sideOf(rect) - point.x) * 3.8, 360, 1050);
        const climbTime = clamp(Math.abs(floor() - rect.top) * 2.1, 660, 1320);
        steps = [
          { duration: 185, pose: "land", to: lip, arc: 13 },
          { duration: walkTime, pose: "walk", to: atWindow("foot"), easing: "linear" },
          { duration: 1090, pose: "push", to: atWindow("foot"), look: () => -edge },
          { duration: 470, pose: "ladder", to: atWindow("foot"), look: () => -edge },
          { duration: climbTime, pose: "scramble", to: peek, look: () => -edge },
          { duration: 630, pose: "edge", to: peek, look: () => -edge },
          { duration: 325, pose: "fly", to: atWindow("seat"), look: () => -edge, arc: 12 },
          { duration: 1675, pose: "sit", to: atWindow("seat"), look: () => -edge, follow: true },
        ];
      } else {
        const stroll = () => inside({ x: dockPoint().x + centerward * (compact ? 74 : 112), y: floor() });
        steps = [
          { duration: 185, pose: "land", to: lip, arc: 13 },
          { duration: 480, pose: "walk", to: stroll, easing: "linear" },
          { duration: 510, pose: "wink", to: stroll, look: () => centerward },
          { duration: 420, pose: "walk", to: lip, easing: "linear" },
        ];
      }
    }

    if (trip.kind === "chase") {
      const behindCursor = () => {
        const offset = cursor.x < window.innerWidth / 2 ? radius + 15 : -radius - 15;
        return inside({ x: cursor.x + offset, y: cursor.y - radius * 0.6 });
      };
      steps = [{ duration: 2600, pose: "net", to: behindCursor, size: travelSize * 1.36, look: () => cursor.x - point.x, follow: true }];
    }

    if (trip.kind === "drop") {
      point = inside({ x: trip.x ?? point.x, y: trip.y ?? point.y });
      scale = travelSize;
      const vx = clamp(trip.impulse?.x ?? 0, -1400, 1400);
      const vy = clamp(trip.impulse?.y ?? 0, -750, 750);
      const ground = Math.max(point.y, floor());
      const gravity = 1900;
      const fall = (Math.sqrt(vy * vy + 2 * gravity * (ground - point.y)) - vy) / gravity;
      const drift = vx * Math.min(.23, fall * .52);
      const landing = inside({ x: point.x + drift, y: ground });
      const landAt = () => landing;
      const dropTime = clamp(fall * 1000, 140, 1050);
      steps = [
        { duration: dropTime, pose: dropTime > 525 ? "parachute" : "hang", to: landAt, easing: "fall", arc: vy < 0 ? (vy * vy) / (2 * gravity) : 0 },
        { duration: 155, pose: "land", to: landAt },
        { duration: 370, pose: "dust", to: landAt },
        { duration: 155, pose: "wink", to: landAt },
      ];
    }

    if (!steps.length) {
      const frame = requestAnimationFrame(() => finish());
      return () => cancelAnimationFrame(frame);
    }

    const returnHome: Step = { duration: 610, pose: "fly", to: () => home ?? dockPoint(), arc: home ? 26 : 62, size: homeSize };
    steps.push(returnHome);

    let frame = 0;
    let start = -1;
    let last = 0;
    let index = 0;
    let from = point;
    let fromScale = scale;
    let currentPose: Pose | undefined;
    let facing = centerward;
    let velocity: Point = { x: 0, y: 0 };
    let stopped = false;
    let hopStart = -Infinity;
    let dodged = false;
    let balanceUntil = 0;
    let grabbed = false;
    function catchStart() { grabbed = true; }
    function catchEnd() { grabbed = false; }

    function paint(lean = 0, hop = 0) {
      if (!overlay || !sprite) return;
      sprite.style.transform = `translate3d(${point.x}px, ${point.y - hop}px, 0) translate(-50%, -50%) rotate(${lean}deg) scale(${scale})`;
      if (trip.kind === "roam") {
        const range = fullWidth * scale * .42;
        const available = !!steps[index].catchable && !controls.some((box) =>
          point.x + range >= box.left && point.x - range <= box.right &&
          point.y - hop + range >= box.top && point.y - hop - range <= box.bottom);
        if (available !== sprite.hasAttribute("data-catchable")) sprite.toggleAttribute("data-catchable", available);
      }
      if (sprite.dataset.facing !== String(facing)) sprite.dataset.facing = String(facing);
      if (hideBehind) overlay.style.clipPath = currentPose === "edge" ? hideBehind() : "";
      if (!overlay.dataset.visible) overlay.dataset.visible = "true";
    }

    function end() {
      if (stopped) return;
      stopped = true;
      if (overlay) delete overlay.dataset.visible;
      cancelAnimationFrame(frame);
      finish();
    }

    function tick(now: number) {
      if (stopped) return;
      if (grabbed) {
        if (last) start += now - last;
        last = now;
        frame = requestAnimationFrame(tick);
        return;
      }
      if (start < 0) start = now;
      let step = steps[index];
      let destination = step.to();
      if (!destination && step.pose === "sit") {
        const landing = inside({ x: point.x, y: floor() });
        home = undefined;
        returnHome.size = .36;
        steps.splice(index, steps.length - index,
          { duration: 640, pose: "parachute", to: () => landing, easing: "fall", size: scale },
          { duration: 260, pose: "land", to: () => landing, size: scale }, returnHome);
        step = steps[index];
        destination = landing;
        start = now;
        from = point;
        fromScale = scale;
      }
      if (!destination) {
        index = steps.length - 1;
        step = returnHome;
        destination = dockPoint();
        start = now;
        from = point;
        fromScale = scale;
      }

      const progress = Math.min(1, (now - start) / step.duration);
      const eased = easing(progress, step.easing);
      const previousX = point.x;

      // A damped spring keeps the perched character attached when a window moves.
      if (step.follow) {
        const dt = Math.min((now - (last || now)) / 1000, 0.025);
        const damping = 1 + 23 * dt;
        velocity = {
          x: (velocity.x + (destination.x - point.x) * 182 * dt) / damping,
          y: (velocity.y + (destination.y - point.y) * 182 * dt) / damping,
        };
        const leash = step.pose === "sit" ? radius * 0.42 : Infinity;
        point = inside({
          x: clamp(point.x + velocity.x * dt, destination.x - leash, destination.x + leash),
          y: clamp(point.y + velocity.y * dt, destination.y - leash, destination.y + leash),
        });
      } else {
        point = {
          x: lerp(from.x, destination.x, trip.kind === "drop" && index === 0 ? 1 - (1 - progress) ** 2 : eased),
          y: Math.max(radius, lerp(from.y, destination.y, eased) - Math.sin(Math.PI * eased) * (step.arc ?? 0)),
        };
      }

      const perched = step.pose === "sit";
      if (perched && Math.hypot(velocity.x, velocity.y) > 95) balanceUntil = now + 380;
      const drawing = perched && now < balanceUntil ? "balance" : step.pose;
      if (drawing !== currentPose) {
        currentPose = drawing;
        sprite?.toggleAttribute("data-perched", perched);
        setPose(drawing);
      }

      const look = step.look?.() ?? point.x - previousX;
      if (Math.abs(look) > 0.28) facing = Math.sign(look);
      scale = lerp(fromScale, step.size ?? travelSize, step.follow ? easing(Math.min(1, progress * 6)) : eased);
      const hop = now - hopStart < 390 ? Math.sin((now - hopStart) / 390 * Math.PI) : 0;
      paint(step.follow && step.pose === "sit" ? clamp(velocity.x * 0.035, -13, 13) : hop * 11, hop * Math.min(22, Math.max(0, point.y - scale * fullWidth * .46 - 62)));
      last = now;

      if (progress === 1) {
        if (index === steps.length - 1) {
          end();
          return;
        }
        index += 1;
        start = now;
        from = point;
        fromScale = scale;
        velocity = { x: 0, y: 0 };
      }
      frame = requestAnimationFrame(tick);
    }

    function followPointer(event: PointerEvent) {
      if (!event.isPrimary) return;
      cursor = { x: event.clientX, y: event.clientY };
      if (!sprite?.hasAttribute("data-catchable") || grabbed || event.pointerType !== "mouse") return;
      const proximity = Math.hypot(cursor.x - point.x, cursor.y - point.y) / (fullWidth * scale);
      if (proximity < .77 && last - hopStart > 2200) hopStart = last;
      // Leave direct clicks alone. Only feint once on a near miss.
      if (dodged || proximity < .45 || proximity > 1.06 || currentPose !== "wink") return;
      dodged = true;
      const here = point;
      const side = cursor.x > here.x ? -1 : 1;
      const exitX = here.x + side * Math.min(window.innerWidth * .22, 210);
      const away = inside({ x: exitX < radius || exitX > window.innerWidth - radius ? here.x - side * 120 : exitX, y: here.y });
      steps.splice(index, 1,
        { pose: "suspicious", duration: 365, size: scale, to: () => here, look: () => side, catchable: true },
        { pose: "run", duration: 530, size: scale, to: () => away, catchable: true, easing: "linear" });
      from = here;
      fromScale = scale;
      start = last;
    }

    function stopOnHide() {
      if (document.hidden) end();
    }

    if (trip.kind === "roam") {
      sprite.addEventListener("pointerdown", catchStart);
      window.addEventListener("pointerup", catchEnd, true);
      window.addEventListener("pointercancel", catchEnd, true);
    }
    if (trip.kind === "chase" || trip.kind === "roam") window.addEventListener("pointermove", followPointer, { passive: true, capture: true });
    document.addEventListener("visibilitychange", stopOnHide);
    motion.addEventListener("change", end);
    window.addEventListener("resize", end);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      delete overlay.dataset.visible;
      delete overlay.dataset.fromScene;
      sprite.removeEventListener("pointerdown", catchStart);
      window.removeEventListener("pointerup", catchEnd, true);
      window.removeEventListener("pointercancel", catchEnd, true);
      window.removeEventListener("pointermove", followPointer, true);
      document.removeEventListener("visibilitychange", stopOnHide);
      motion.removeEventListener("change", end);
      window.removeEventListener("resize", end);
    };
  }, [trip]);

  return (
    <div ref={layer} className={styles.overlay} aria-hidden="true" data-pixel-flight="" data-pixel-flight-kind={trip.kind}>
      <div ref={actor} className={styles.actor}>
        {trip.kind === "roam" && <span data-pixel-runner data-pixel-handle className={styles.runner}
          onMouseDown={(event) => event.preventDefault()} onClick={onCatch} />}
        <div className={styles.facing}><PixelCharacter size="roam" pose={pose} costume={costume || pose === "fly"} /></div>
      </div>
    </div>
  );
}
