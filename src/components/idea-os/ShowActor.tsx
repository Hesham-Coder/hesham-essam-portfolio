"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { actAt, voiceLevel, type Hold } from "./show-script";
import { beats, clamp, measureStage, mix, place, type Placement, type Point, type Stage } from "./show-choreography";
import styles from "./ShowActor.module.css";

const reducedPoses: readonly Pose[] = ["watch", "wave", "point", "book", "watch", "think", "sit"];
const interactive = "a, button, input, select, textarea, summary, label, [role=button], [role=link], [contenteditable], [data-window-heading], [data-adjusting]";
const showWindow = '[data-window][data-active="true"]:not([hidden]):has([data-show-stage])';
// What the visitor is about to press while the show waits for them.
const considered = ":is([data-show-stage] :is([data-file], [data-show-hotspot]), [data-show-choice]):is(:hover, :focus-visible)";
const offered = "[data-show-stage] :is([data-show-hotspot], [data-file='0']), [data-show-choice='0']";
const stageSelector = "[data-show-stage]";

const sweepDistance = (offset: number, reach: number) => offset / (reach + Math.abs(offset));

export default function ShowActor({ time, paused, reduced, lang, onTap, speaking, hold, prompt, resting, boxed = false }: {
  time: RefObject<number>;
  paused: boolean;
  reduced: boolean;
  lang: "ar" | "en";
  onTap: () => void;
  speaking: boolean;
  hold?: Hold;
  /** Strength of the line he speaks during a stop, or undefined once it is over. */
  prompt: () => number | undefined;
  /** The visitor is taking their time. */
  resting: boolean;
  boxed?: boolean;
}) {
  const actor = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>(reduced ? "watch" : "edge");
  const settings = useEffectEvent(() => ({ paused, reduced, speaking, boxed, hold, resting, voice: hold ? prompt() : undefined }));

  useEffect(() => {
    const node = actor.current;
    if (!node) return;
    const element = node;

    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    const direction = lang === "ar" ? 1 : -1;
    const desktop = element.closest("main");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const written = new Map<string, string>();
    let panel: HTMLElement | null = null;
    let content: HTMLElement | null = null;
    let stage: Stage | undefined;
    let staleGeometry = true;
    let frame = 0;
    let scene = -1;
    let lastPosition: Placement | undefined;
    let handoff: { at: number; position: Placement } | undefined;
    let lastPose: Pose | undefined;
    let lastTime = -1;
    let lastFrame = 0;
    let pointer: (Point & { now: number; blocked: boolean }) | undefined;
    let sweep: { from: Point; to: Point; speed: number } | undefined;
    let lean = { x: 0, y: 0 };
    let reaction = "idle";
    let reactUntil = 0;
    let lastReaction = -Infinity;
    let boxStart = -Infinity;
    let wasBoxed = false;
    let waiting: Hold | undefined;
    let waitingSince = 0;

    function markGeometry() { staleGeometry = true; }
    const resize = new ResizeObserver(markGeometry);
    const layout = new MutationObserver(markGeometry);

    function settled(event: Event) {
      const target = event.target;
      if (target instanceof Element && content?.contains(target) &&
        (target.hasAttribute("data-show-target") || target.querySelector("[data-show-perch], [data-show-target]"))) {
        markGeometry();
      }
    }

    function write(name: string, value: string) {
      if (written.get(name) === value) return;
      written.set(name, value);
      element.style.setProperty(name, value);
    }

    function mark(name: string, value: string) {
      if (element.getAttribute(name) !== value) element.setAttribute(name, value);
    }

    function lookAway() {
      pointer = undefined;
      sweep = undefined;
    }

    function move(event: PointerEvent) {
      if (event.isPrimary === false) return;
      if (event.pointerType === "touch" || preference.matches) {
        lookAway();
        return;
      }
      const now = performance.now();
      const target = event.target instanceof Element ? event.target : null;
      const blocked = !target?.closest("[data-show-tap]") &&
        !!target?.closest(`${interactive}, p, h1, h2, h3, h4, li, blockquote, figcaption`);
      if (event.buttons || target?.closest("[data-adjusting]")) {
        lookAway();
        return;
      }
      const next = { x: event.clientX, y: event.clientY, now, blocked };
      if (pointer && now - pointer.now < 135 && !blocked && !pointer.blocked) {
        const speed = Math.hypot(next.x - pointer.x, next.y - pointer.y) / Math.max(12, now - pointer.now);
        if (!sweep || speed > sweep.speed) sweep = { from: pointer, to: next, speed };
      }
      pointer = next;
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) lookAway();
    }

    function repaint(now: number) {
      frame = 0;
      const state = settings();
      const reducedMotion = state.reduced || preference.matches;
      const seconds = time.current;
      const index = actAt(seconds);
      const beat = beats[Math.max(0, beats.findLastIndex(({ at }) => seconds >= at))];
      const movedScene = index !== scene;
      const replayed = seconds + .15 < lastTime;
      if (movedScene || replayed) {
        reactUntil = 0;
        boxStart = -Infinity;
        staleGeometry = true;
        handoff = !reducedMotion && beat.handoff && lastPosition ? { at: seconds, position: lastPosition } : undefined;
      }
      const sceneId = String(index);
      if (movedScene || !panel?.isConnected || panel.hidden || panel.dataset.active !== "true" ||
        !content?.isConnected || content.dataset.showScene !== sceneId) {
        const active = desktop?.querySelector<HTMLElement>(showWindow) ?? null;
        const nextContent = active?.querySelector<HTMLElement>(stageSelector) ?? null;
        if (panel !== active || content !== nextContent) {
          resize.disconnect();
          layout.disconnect();
          panel = active;
          content = nextContent;
          stage = undefined;
          staleGeometry = true;
          if (panel && content) {
            resize.observe(panel);
            resize.observe(content);
            layout.observe(panel, { attributes: true, attributeFilter: ["style", "hidden", "data-adjusting", "data-placement"] });
            layout.observe(content, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-show-target"] });
          }
        }
      }
      const stageReady = Boolean(panel && content?.dataset.showScene === sceneId);
      if (staleGeometry && panel && content && stageReady) {
        stage = measureStage(panel, content, direction);
        staleGeometry = false;
      }
      scene = index;
      lastTime = seconds;

      if (stageReady && stage) {
        const active = !state.paused && !reducedMotion;
        if (state.hold !== waiting) { waiting = state.hold; waitingSince = now; }
        const speakingNow = waiting ? state.voice !== undefined : state.speaking;
        const picked = waiting ? desktop?.querySelector(considered) : undefined;
        const offer = waiting ? (picked ?? desktop?.querySelector(offered))?.getBoundingClientRect() : undefined;
        const { position, facing: heading } = place(beat, stage, direction, seconds, reducedMotion, handoff);
        lastPosition = position;
        const { x, y, width, scale, angle, mask } = position;
        const height = width * 201 / 240;
        const aim = { x, y: y - height * scale * .67 };
        const subject = offer?.width ? { x: offer.left + offer.width / 2, y: offer.top + offer.height / 2 } : stage.aim;
        const facing = waiting && Math.abs(subject.x - x) > width * .35 ? Math.sign(subject.x - x) : heading;
        // During a stop he greets the visitor, shows them where to press, then
        // follows whatever they look at. He never freezes and never wanders off.
        const waitingPose: Pose = picked || (speakingNow && now - waitingSince > 750) ? "point"
          : speakingNow || now - waitingSince < 750 ? "watch" : state.resting ? "tea" : "point";
        const stance = waiting ? waitingPose : beat.pose;
        const pointing = stance === "point";
        const adjusting = panel?.hasAttribute("data-adjusting");
        const restrained = (beat.locked && !waiting) || pointer?.blocked;
        const livePointer = active && !adjusting && pointer && now - pointer.now < (restrained ? 550 : speakingNow ? 800 : 1750) ? pointer : undefined;
        const dt = Math.min(32, lastFrame ? now - lastFrame : 16);
        if (!livePointer || restrained || state.boxed) reactUntil = 0;
        if (livePointer && !restrained && !state.boxed && sweep && now - lastReaction > 5000) {
          const { from: start, to: end, speed } = sweep;
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const progress = clamp(((aim.x - start.x) * dx + (aim.y - start.y) * dy) / Math.max(1, dx * dx + dy * dy));
          const distance = Math.hypot(aim.x - mix(start.x, end.x, progress), aim.y - mix(start.y, end.y, progress));
          const near = distance < width * scale * .52 && speed > .70;
          if (near || speed > 2.35) {
            reaction = near ? "flinch" : "double-take";
            reactUntil = now + 410;
            lastReaction = now;
          }
        }
        sweep = undefined;
        if (state.boxed && !wasBoxed) boxStart = seconds;
        wasBoxed = state.boxed;
        const boxing = !reducedMotion && state.boxed ? seconds - boxStart : Infinity;
        const target = picked || (pointing && active && !(waiting && livePointer)) ? subject : livePointer ?? aim;
        const sensitivity = beat.locked && !waiting ? .24 : restrained || speakingNow ? .62 : 1;
        const trackX = sweepDistance(target.x - aim.x, width * .64) * sensitivity;
        const trackY = sweepDistance(target.y - aim.y, width * .61) * sensitivity;
        const follows = 1 - Math.exp(-dt / (livePointer ? 65 : 145));
        lean = reducedMotion ? { x: 0, y: 0 } : state.paused ? lean
          : { x: mix(lean.x, trackX, follows), y: mix(lean.y, trackY, follows) };
        lastFrame = now;
        const gesture = reactUntil > now ? reaction : "idle";
        const nextPose = reducedMotion ? reducedPoses[index] : state.paused && lastPose ? lastPose
          : !beat.locked && boxing < 1.06 ? boxing < .51 ? "net" : "wink"
          : speakingNow && (stance === "watch" || stance === "wave") ? "talk" : stance;

        if (lastPose !== nextPose) {
          lastPose = nextPose;
          setPose(nextPose);
        }
        const atPerch = Math.abs(x - stage.anchors.perch.x) < width * .12 && Math.abs(y - stage.anchors.perch.y) < height * .15;
        const effect = !reducedMotion && !waiting && seconds < beat.at + .95
          ? beat.effect ?? "" : "";
        mark("data-effect", effect);
        const level = !active ? 0 : waiting ? state.voice ?? 0 : state.speaking ? voiceLevel(seconds, lang) : 0;
        mark("data-speaking", String(level > 0));
        write("--voice", level.toFixed(2));
        mark("data-show-reduced", String(reducedMotion));
        mark("data-reaction", boxing < 1.06 && !beat.locked ? "box" : gesture);
        mark("data-show-tappable", String(stage.reserved && atPerch && !adjusting && !state.boxed && !state.paused));
        const gazeX = lean.x * facing;
        const gazeY = lean.y;
        const bodyMotion = beat.locked ? .22 : 1;
        write("--actor-width", `${width.toFixed(2)}px`);
        write("transform", `translate3d(${(x - width / 2).toFixed(2)}px, ${(y - height).toFixed(2)}px, 0)`);
        write("--body-scale", scale.toFixed(3));
        write("--body-angle", `${angle.toFixed(2)}deg`);
        write("--body-clip", mask > 0 ? `inset(-15% -15% ${mask.toFixed(2)}% -15%)` : "none");
        write("--actor-facing", String(facing));
        write("--lean-x", `${(lean.x * 7 * bodyMotion).toFixed(2)}px`);
        // Louder syllables lift him a little.
        write("--lean-y", `${(lean.y * 4 * bodyMotion - (reducedMotion ? 0 : level * 2.6)).toFixed(2)}px`);
        write("--lean-angle", `${(lean.x * 3.7 * bodyMotion).toFixed(2)}deg`);
        write("--look-x", `${(gazeX * 11).toFixed(2)}px`);
        write("--look-y", `${(gazeY * 7).toFixed(2)}px`);
        write("--look-active", clamp(Math.hypot(gazeX, gazeY) * 6).toFixed(2));
        write("visibility", "visible");
      } else {
        // Window and portal commit independently. Keep the takeoff frame until the landing geometry exists.
        mark("data-show-tappable", "false");
        if (!lastPosition || stageReady) write("visibility", "hidden");
        if (handoff && !stageReady) handoff.at = seconds;
      }

      frame = requestAnimationFrame(repaint);
    }

    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        lookAway();
        reactUntil = 0;
      } else if (!frame) {
        markGeometry();
        frame = requestAnimationFrame(repaint);
      }
    }

    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", lookAway, options);
    window.addEventListener("pointerout", leave, options);
    window.addEventListener("pointercancel", lookAway, options);
    window.addEventListener("blur", lookAway, options);
    window.addEventListener("scroll", markGeometry, options);
    window.addEventListener("resize", markGeometry, options);
    desktop?.addEventListener("animationend", settled, options);
    desktop?.addEventListener("transitionend", settled, options);
    document.addEventListener("visibilitychange", visibility, options);
    visibility();
    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      layout.disconnect();
    };
  }, [lang, time]);

  return (
    <div ref={actor} className={styles.actor} data-show-actor data-show-paused={paused || undefined}>
      <div className={styles.body} aria-hidden="true">
        <div className={styles.lean}>
          <div className={styles.flourish}>
            <PixelCharacter size="show" pose={pose} />
          </div>
        </div>
      </div>
      <span className={styles.effect} aria-hidden="true" />
      <button type="button" className={styles.tap} data-show-tap onClick={onTap} aria-label={lang === "ar" ? "كلّم بيكسل" : "Talk to Pixel"} />
    </div>
  );
}
