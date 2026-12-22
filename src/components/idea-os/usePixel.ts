import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import type { Language } from "./copy";
import type { Pose } from "./PixelCharacter";
import type { PixelTrip } from "./PixelFlight";
import type { PixelContext } from "./pixel-guide";
import type { Project } from "@/content/types";
import { usePixelBrain } from "./usePixelBrain";
import { usePixelInterest } from "./usePixelInterest";
import { usePixelRoam } from "./usePixelRoam";
import { usePixelSound } from "./pixel-sound";

export const personalities = ["friendly", "mischievous", "quiet", "offline"] as const;
export type Personality = typeof personalities[number];
export type Prize = "cap" | "magic";
type Visit = { mischief?: boolean; cap?: boolean; magic?: boolean; seen: string[]; returning?: string; costume: boolean; lang?: Language };
const initial: Visit = { seen: [], costume: false };
const storageKey = "idea-os:pixel-visit";
const roomyQuery = "(hover: hover) and (pointer: fine) and (min-width: 821px) and (min-height: 560px)";
function subscribeRoom(update: () => void) {
  const query = matchMedia(roomyQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(update: () => void) {
  const query = matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const reactions = {
  magic: ["لقِيت سرّ الشعار! نجمة ليك.", "You found the logo trick! A star for you."],
  dance: ["تاني مشروع! فتحت كاب الأبطال في اللعب.", "Two projects! You unlocked my cape in Play."],
  surrender: ["مسكتني! خلاص هبطّل شقاوة… شوية.", "I give up! You’re too quick for me."],
  polish: ["التفاصيل دي عايزة نضارة نضيفة!", "One second, I need spotless glasses for these details!"],
  oneEye: ["أنا صاحي أهو!", "I’m awake, promise!"],
  heart: ["إنت كده بقيت صاحبي!", "Okay, we’re friends now!"],
  five: ["قفشتني! كفّك يا بطل!", "You got me! High five!"],
  dizzy: ["دقيقة… الدنيا بتلف!", "Hang on… the room is spinning!"],
  shy: ["بالراحة على النضارة!", "Easy on the glasses!"],
  wink: ["النضارة دي لسه جديدة!", "These glasses are brand new!"],
  wake: ["كنت بفكّر وعيني مقفولة.", "Just thinking with my eyes closed."],
  tea: ["هات فكرتك والشاي عليّا.", "Bring your idea. Tea’s on me."],
  tune: ["كده إحنا على نفس الموجة!", "Now we’re on the same wavelength!"],
  cool: ["اللون ده لايق على البدلة!", "Goes perfectly with my suit!"],
  photo: ["رجعنا للمشروع ده تاني؟ ذوقك حلو!", "Caught your eye, huh?"],
  cheer: ["فتحت لبس الأبطال! جرّبه في اللعب.", "Cape unlocked! Try it in Play."],
} as const;
type Reaction = keyof typeof reactions | "sleep" | "wave" | "breakfast" | "lunch" | "book" | "night" | "stretch" | "snooze";
type Options = { launcher: boolean; lang: Language; project?: string; active?: string; mode: Personality; essential: boolean; sound: boolean; open: boolean; context: PixelContext; projects: readonly Project[] };

export function usePixel({ lang, launcher, project, active, mode, essential, sound, open, context, projects }: Options) {
  const osReduced = useSyncExternalStore(subscribeMotion, () => matchMedia(motionQuery).matches, () => false);
  const reduced = essential || osReduced;
  const enabled = mode !== "offline";
  const social = enabled && mode !== "quiet";
  // With a mouse and some room he leaves his frame and lives on the taskbar.
  const roomy = useSyncExternalStore(subscribeRoom, () => matchMedia(roomyQuery).matches, () => false);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 2300);
    return () => clearTimeout(timer);
  }, []);
  const resident = settled && roomy && social && !reduced;
  const interest = usePixelInterest(enabled, active);
  const [visit, setVisit] = useState<Visit>(initial);
  const [trip, setTrip] = useState<PixelTrip>();
  const [dragging, setDragging] = useState<{ x: number; y: number }>();
  const [playful, setPlayful] = useState(false);
  const morePlay = mode === "mischievous" || (mode === "friendly" && playful);
  const suppressClick = useRef(-Infinity);
  const [reaction, setReaction] = useState<Reaction>();
  const [line, setLine] = useState("");
  const soundFx = usePixelSound(sound && enabled);
  const journey = useRef(initial);
  const expires = useRef<number>(0);
  const played = useRef(new Set<Reaction>());
  const lastLine = useRef(-Infinity);
  const catches = useRef(0);
  const taps = useRef({ time: 0, count: 0 });
  const lastProject = useRef<string | undefined>(undefined);
  const unlocked = visit.seen.length >= 2;
  const costume = unlocked && visit.costume;

  const paused = !social || reduced || open || launcher || !!dragging || !!reaction;
  const brain = usePixelBrain({
    lang, context, projects, active, project: projects.find(({ slug }) => slug === project), seen: visit.seen, metContact: false,
    enabled: social, reduced, mischief: !!visit.mischief || mode === "mischievous",
    covered: open || launcher || !!dragging || !!trip, busy: !!reaction, onTrip: setTrip,
  });
  usePixelRoam({ paused: paused || !!brain.thought || active === "contact" || active === "settings", playful: mode === "mischievous" && !resident, trip, onTrip: setTrip });

  const remember = useCallback((value: Visit) => {
    journey.current = value;
    setVisit(value);
    try { sessionStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Memory only. */ }
  }, []);

  const react = useCallback((pose: Reaction, speak = true) => {
    if (!social || document.hidden) return;
    clearTimeout(expires.current);
    setReaction(pose);
    const now = Date.now();
    const show = speak && pose in reactions && !played.current.has(pose)
      && (pose === "tea" || now - lastLine.current > (morePlay ? 6500 : 18000));
    if (show) {
      lastLine.current = now;
      played.current.add(pose);
    }
    setLine(show && pose in reactions ? reactions[pose as keyof typeof reactions][lang === "ar" ? 0 : 1] : "");
    if (pose !== "sleep") expires.current = window.setTimeout(() => {
      setReaction(undefined);
      setLine("");
    }, show ? 2800 : pose === "magic" || pose === "dance" ? 2100 : 1650);
  }, [social, morePlay, lang]);

  useEffect(() => () => clearTimeout(expires.current), []);

  // Only project IDs, language and outfit survive navigation in this tab.
  const enter = useEffectEvent(() => {
    if (!enabled) return;
    let current = journey.current;
    if (!current.lang) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
        if (Array.isArray(saved?.seen) && saved.seen.every((id: unknown) => typeof id === "string")) {
          current = { mischief: saved.mischief === true, cap: saved.cap === true, magic: saved.magic === true, seen: [...new Set<string>(saved.seen)], costume: saved.costume === true, lang: saved.lang, returning: saved.returning };
        }
      } catch { /* Ignore stale values. */ }
    }
    const switched = current.lang && current.lang !== lang;
    if (switched) react("tune");
    if (project && lastProject.current !== project) {
      const again = current.seen.includes(project);
      current = { ...current, seen: again ? current.seen : [...current.seen, project], returning: again ? project : undefined };
      if (!switched && again) react("photo");
      else if (!again && current.seen.length === 2) react("dance");
    }
    lastProject.current = project;
    remember({ ...current, lang });
  });
  useEffect(() => {
    const frame = requestAnimationFrame(enter);
    return () => cancelAnimationFrame(frame);
  }, [project, enabled, lang]);

  const polish = useEffectEvent(() => {
    if (!paused && !brain.thought && !trip && !document.hidden) react("polish");
  });
  useEffect(() => {
    if (!project || !social || reduced || resident || open || played.current.has("polish")) return;
    const timer = window.setTimeout(polish, 12000);
    return () => clearTimeout(timer);
  }, [project, social, reduced, resident, open]);

  const daily = useEffectEvent(() => {
    if (paused || brain.thought || trip || document.hidden) return;
    const hour = new Date().getHours();
    react(hour < 6 || hour >= 22 ? "night" : hour < 12 ? "breakfast" : hour < 16 ? "lunch" : "book", false);
  });
  useEffect(() => {
    if (active !== "welcome" || !social || reduced) return;
    const timer = window.setTimeout(daily, morePlay ? 10900 : 14500);
    return () => clearTimeout(timer);
  }, [active, social, reduced, morePlay]);

  const idleReaction = useEffectEvent((sleep: boolean, silent = false) => {
    if (open || trip || dragging || brain.thought || active === "contact" || active === "settings" || document.hidden) return false;
    if (sleep) {
      react("sleep");
      if (!silent) soundFx("snore");
    } else react(silent ? "stretch" : "wake", !silent);
    return true;
  });
  useEffect(() => {
    if (!social || reduced || open || active === "contact" || active === "settings") return;
    let asleep = false;
    let napped = false;
    let lastInput = Date.now();
    // He helps first. Only a visitor who has clearly walked away sees him doze off.
    const delay = morePlay ? 95000 : 120000;
    let timer = 0;
    function checkActivity() {
      const left = delay - (Date.now() - lastInput);
      if (left > 0) timer = window.setTimeout(checkActivity, left);
      else {
        if (!idleReaction(true, napped)) {
          timer = window.setTimeout(checkActivity, 900);
          return;
        }
        asleep = true;
        napped = true;
        timer = window.setTimeout(() => {
          asleep = false;
          if (!idleReaction(false, true)) setReaction((pose) => pose === "sleep" ? undefined : pose);
          lastInput = Date.now();
          timer = window.setTimeout(checkActivity, delay);
        }, morePlay ? 6300 : 10500);
      }
    }
    let wakeTimer = 0;
    function activity(event: Event) {
      lastInput = Date.now();
      if (!asleep) return;
      asleep = false;
      clearTimeout(timer);
      if (event.type === "pointermove" && (event.target as Element)?.closest?.("[data-pixel-track]")) {
        react("oneEye", false);
        wakeTimer = window.setTimeout(() => idleReaction(false), 850);
      } else idleReaction(false);
      timer = window.setTimeout(checkActivity, delay);
    }
    timer = window.setTimeout(checkActivity, delay);
    const abort = new AbortController();
    for (const name of ["pointermove", "pointerdown", "keydown", "scroll", "visibilitychange"]) {
      document.addEventListener(name, activity, { passive: true, capture: true, signal: abort.signal });
    }
    return () => { abort.abort(); clearTimeout(timer); clearTimeout(wakeTimer); };
  }, [morePlay, reduced, social, open, active, react]);

  const travel = useCallback((next: PixelTrip) => {
    if (reduced || !enabled || (!social && next.kind === "point")) return;
    setTrip(next);
    setLine("");
    setReaction(undefined);
    if (next.kind === "tour" || next.kind === "chase") soundFx("step");
    if (next.kind === "drop") soundFx("drop");
  }, [reduced, enabled, social, soundFx]);

  // Only the character can be dragged. Normal taps still operate the guide.
  useEffect(() => {
    if (!social || reduced || open) return;
    const abort = new AbortController();
    const options = { signal: abort.signal, capture: true };
    let hold: { node: HTMLElement; id: number; x: number; y: number; moving: boolean; time: number; vx: number; vy: number } | undefined;
    let sample = { x: 0, y: 0, time: 0, distance: 0 };
    let nextReaction = 0;
    function start(e: PointerEvent) {
      const node = (e.target as Element).closest<HTMLElement>("[data-pixel-handle]");
      if (!node || e.button !== 0 || !e.isPrimary) return;
      // A roaming sprite is replaced by the drag ghost. Capture on a stable ancestor.
      const capture = node.hasAttribute("data-pixel-runner") ? node.closest("main") ?? node : node;
      hold = { node: capture, id: e.pointerId, x: e.clientX, y: e.clientY, moving: false, time: e.timeStamp, vx: 0, vy: 0 };
    }
    function move(e: PointerEvent) {
      const x = e.clientX, y = e.clientY;
      if (hold && hold.id === e.pointerId) {
        if (!hold.moving && Math.hypot(x - hold.x, y - hold.y) > 7) {
          hold.node.setPointerCapture(e.pointerId);
          hold.moving = true;
          setTrip(undefined);
          setDragging({ x, y });
        }
        if (hold.moving) {
          // Velocity in CSS pixels per second, smoothed across pointer samples.
          const dt = Math.max(8, e.timeStamp - hold.time);
          hold.vx = .45 * hold.vx + 550 * (x - hold.x) / dt;
          hold.vy = .45 * hold.vy + 550 * (y - hold.y) / dt;
          hold.x = x;
          hold.y = y;
          hold.time = e.timeStamp;
          const tilt = Math.max(-24, Math.min(24, hold.vx * .018));
          const ghost = document.querySelector<HTMLElement>("[data-pixel-drag]");
          if (ghost) ghost.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-12%) rotate(${tilt}deg)`;
        }
        return;
      }
      if (e.pointerType !== "mouse" || e.timeStamp < nextReaction) return;
      const scene = (e.target as Element).closest("[data-pixel-track]");
      if (!scene || document.querySelector("[data-pixel-flight]")) return;
      const elapsed = e.timeStamp - sample.time;
      const distance = elapsed > 190 ? 0 : sample.distance * Math.exp(-elapsed / 310) + Math.hypot(x - sample.x, y - sample.y);
      sample = { x, y, distance, time: e.timeStamp };
      if (distance > (morePlay ? 450 : 760)) {
        nextReaction = e.timeStamp + 4000;
        react("dizzy");
      } else if ((e.target as Element).closest("[data-pixel-handle]")) {
        const box = scene.querySelector("[data-size=scene]")?.getBoundingClientRect();
        if (box && Math.abs(x - box.left - box.width / 2) < box.width * .19 && y < box.top + box.height * .4) {
          nextReaction = e.timeStamp + 1250;
          react("shy", morePlay);
        }
      }
    }
    function finish(e: PointerEvent) {
      if (hold?.id !== e.pointerId) return;
      if (hold.moving) {
        suppressClick.current = e.timeStamp;
        setPlayful(true);
        setDragging(undefined);
        if (e.type === "pointerup") {
          const decay = Math.exp(-(e.timeStamp - hold.time) / 85);
          travel({ kind: "drop", x: e.clientX, y: e.clientY, impulse: { x: hold.vx * decay, y: hold.vy * decay } });
        }
      }
      hold = undefined;
    }
    window.addEventListener("blur", () => {
      if (hold?.moving) setDragging(undefined);
      hold = undefined;
    }, { signal: abort.signal });
    document.addEventListener("pointerdown", start, options);
    document.addEventListener("pointermove", move, options);
    document.addEventListener("pointerup", finish, options);
    document.addEventListener("pointercancel", finish, options);
    document.addEventListener("click", (e) => {
      if (e.detail && e.timeStamp - suppressClick.current < 250 && (e.target as Element).closest("[data-pixel-handle]")) {
        suppressClick.current = -Infinity;
        e.preventDefault();
        e.stopPropagation();
      }
    }, options);
    return () => { abort.abort(); if (hold?.moving) setDragging(undefined); };
  }, [social, reduced, open, react, travel, morePlay]);

  function tap() {
    const now = Date.now();
    const count = now - taps.current.time < 1000 ? taps.current.count + 1 : 1;
    taps.current = { time: now, count };
    setTrip(undefined);
    setLine("");
    setReaction(undefined);
    if (count >= 3) { setPlayful(true); react("wink"); }
    else react("wave", false);
    if (!open) soundFx("talk");
  }

  useEffect(() => {
    if (!trip) return;
    function cancel() { setTrip(undefined); }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape" || trip?.kind === "point" || trip?.kind === "sneak") cancel(); }
    const abort = new AbortController();
    const options = { capture: true, signal: abort.signal };
    document.addEventListener("keydown", onKey, options);
    if (trip.kind !== "tour" && trip.kind !== "roam") document.addEventListener("pointerdown", cancel, options);
    if (trip.kind === "point" || trip.kind === "sneak") document.addEventListener("wheel", cancel, options);
    if (reduced || (trip.kind === "roam" && (paused || active === "contact" || active === "settings"))) {
      const frame = requestAnimationFrame(cancel);
      abort.signal.addEventListener("abort", () => cancelAnimationFrame(frame));
    }
    return () => abort.abort();
  }, [trip, reduced, paused, active]);

  const pose: Pose | undefined = social && !reduced && !(reaction === "sleep" && (open || active === "contact")) ? reaction : undefined;
  return {
    prizes: { cap: !!visit.cap, magic: !!visit.magic },
    award: (prize: Prize) => remember({ ...journey.current, [prize]: true }),
    ...interest, seen: visit.seen, unlocked, costume, reduced, soundFx, react, tap, travel, pose, social,
    resident, playful: mode === "mischievous",
    endTrip: useCallback((done: PixelTrip) => setTrip((current) => current === done ? undefined : current), []),
    startPlay: () => setPlayful(true),
    returning: visit.returning === project && !!project,
    brain,
    afterShow: () => { remember({ ...journey.current, mischief: true }); brain.notice("afterShow"); },
    explored: visit.seen.length, dragging: !reduced && social ? dragging : undefined,
    trip: !reduced && enabled && !(trip?.kind === "roam" && paused) ? trip : undefined,
    catchRunner: () => {
      setTrip(undefined);
      setPlayful(true);
      const count = ++catches.current;
      react(count % 3 === 0 ? "surrender" : count % 2 ? "five" : "heart");
      soundFx("cheer");
    },
    line: social && !open && !dragging && !trip && (active !== "contact" || reaction === "tea") ? line : "",
    toggleCostume: () => remember({ ...visit, costume: !costume }),
    finishTrip: () => setTrip(undefined),
    stop: () => { setTrip(undefined); setReaction(undefined); setLine(""); },
  };
}

export type PixelBuddy = ReturnType<typeof usePixel>;
