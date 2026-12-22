import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import type { Pose } from "./PixelCharacter";
import type { PixelTrip } from "./PixelFlight";
import { advise, hushed, reactTo, sneakLines, tease, type Happening, type Reply, type Situation, type Thought } from "./pixel-brain";

type Options = Situation & {
  enabled: boolean;
  reduced: boolean;
  /** Something else is on top of him, or he is on his way somewhere. */
  covered: boolean;
  /** He is in the middle of a gesture. */
  busy: boolean;
  mischief: boolean;
  active?: string;
  onTrip: (trip: PixelTrip) => void;
};
type Shown = Thought & { active?: string };

const typing = () => !!document.activeElement?.closest('input:not([type="radio"], [type="checkbox"]), textarea, select');
const pressable = "a, button, input, textarea, select, summary, label, iframe, [role=button], [data-window-heading], [data-pixel-handle]";
// Pages that take longer to read get more patience.
const patience: Record<string, number> = { welcome: 9000, work: 9000, pop: 9000, contact: 15000 };

/** Notices what the visitor is doing and decides when Pixel should speak, help or tease. */
export function usePixelBrain(options: Options) {
  const { enabled, active, context } = options;
  const [shown, setShown] = useState<Shown>();
  const [held, setHeld] = useState(false);
  const [noticed, setNoticed] = useState<Pose>();
  const memory = useRef({
    input: 0, spoke: -Infinity, teased: 0, until: 0, nudges: 0, dismissed: 0, quiet: false,
    steps: new Map<string, number>(), turns: new Map<string, number>(), met: false, opened: { id: "", at: 0 }, finished: new Set<string>(),
    pointer: undefined as { x: number; y: number } | undefined, event: undefined as { name: Happening; at: number } | undefined, ready: false,
  });

  const speak = useCallback((thought: Thought, where?: string) => {
    const now = performance.now();
    memory.current.spoke = now;
    memory.current.until = now + (thought.replies ? 13000 : 3200 + thought.text.length * 55);
    setHeld(false);
    setShown({ ...thought, active: where });
  }, []);

  const turn = (key: string) => {
    const count = memory.current.turns.get(key) ?? 0;
    memory.current.turns.set(key, count + 1);
    return count;
  };

  /** Goes to a control that is on screen and points at it. */
  function visit(point: string, text: string) {
    if (options.reduced) return false;
    const target = document.querySelector<HTMLElement>(`[data-window][data-active="true"] [data-pixel-target="${point}"]:not(:disabled)`);
    const clip = target?.closest("[data-window-body]")?.getBoundingClientRect();
    const box = target?.getBoundingClientRect();
    if (!target || !clip || !box?.width || box.top < clip.top || Math.min(box.bottom, box.top + 60) > Math.min(clip.bottom, window.innerHeight)) return false;
    memory.current.spoke = performance.now();
    options.onTrip({ kind: "point", target, say: [text] });
    return true;
  }

  function help() {
    const state = memory.current;
    const step = state.steps.get(context) ?? 0;
    const situation = { ...options, metContact: state.met };
    const next = advise(situation, step) ?? advise(situation, 0);
    state.steps.set(context, step + 1);
    if (!next) return;
    if (!("point" in next)) return speak(next, active);
    if (!visit(next.point, next.text)) speak({ kind: "tip", pose: "point", text: next.text }, active);
  }

  const think = useEffectEvent(() => {
    const state = memory.current;
    const now = performance.now();
    if (document.hidden || !enabled) return;
    if (options.covered || (options.busy && !shown)) { state.spoke = Math.max(state.spoke, now - 5000); return; }
    if (shown?.active === active && shown) {
      const using = held && !!document.querySelector("[data-pixel-bubble]:is(:hover, :focus-within)");
      if (!using && now > state.until) setShown(undefined);
      return;
    }
    const idle = now - state.input;
    const rested = now - state.spoke;
    const ready = !!document.querySelector('[data-window="contact"][data-active="true"] [data-message-ready]');
    if (ready && !state.ready) state.event = { name: "ready", at: now };
    state.ready = ready;

    const { event } = state;
    if (event) {
      const important = event.name === "afterShow" || event.name === "ready" || event.name === "lost";
      if (now - event.at > (important ? 8000 : 2500)) state.event = undefined;
      else if (rested > (important ? 600 : 11000) && (!state.quiet || (important && event.name !== "lost"))) {
        state.event = undefined;
        return speak(reactTo(event.name, options, turn(event.name)), active);
      }
    }
    if (state.quiet) return;
    // On a phone the keyboard is open while typing, so there is no room to talk.
    if (typing() && (context !== "contact" || matchMedia("(pointer: coarse)").matches)) return;

    if (idle > (patience[context] ?? 15000) + state.nudges * 19000 && rested > 7000) {
      state.nudges += 1;
      const step = state.steps.get(context) ?? 0;
      const next = advise({ ...options, metContact: state.met }, step);
      if (!next) return;
      state.steps.set(context, step + 1);
      if ("point" in next) { if (!visit(next.point, next.text)) speak({ kind: "tip", pose: "point", text: next.text }, active); }
      else speak(next, active);
      return;
    }

    if (options.mischief && idle < 5000 && context !== "contact" && context !== "settings" && !typing()
      && rested > 13000 && now - state.teased > 34000) {
      state.teased = now;
      const count = turn("tease");
      const point = state.pointer;
      if (count % 2 && point && !options.reduced && matchMedia("(hover: hover) and (pointer: fine) and (min-width: 821px)").matches) {
        state.spoke = now;
        options.onTrip({ kind: "sneak", x: point.x, y: point.y, say: sneakLines(options.lang, turn("sneak")) });
      } else speak(tease(options, turn("line")), active);
    }
  });

  useEffect(() => {
    if (!enabled) return;
    const state = memory.current;
    state.input ||= performance.now();
    state.teased ||= performance.now() - 20000;
    const timer = window.setInterval(think, 400);
    const listeners = new AbortController();
    const options = { capture: true, passive: true, signal: listeners.signal };
    let hidden = 0;
    let scroll = { at: 0, distance: 0, top: 0, node: undefined as EventTarget | undefined };
    let clicks: number[] = [];
    let grabbed: { x: number; y: number } | undefined;

    const note = (name: Happening) => { state.event = { name, at: performance.now() }; };
    const awake = () => { state.input = performance.now(); state.nudges = 0; };
    document.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse") state.pointer = { x: event.clientX, y: event.clientY };
      awake();
    }, options);
    document.addEventListener("keydown", awake, options);
    // On the home page he responds to what the visitor is about to press.
    let glance = 0;
    const consider = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element) || (event instanceof PointerEvent && event.pointerType !== "mouse")) return;
      const choice = target.closest("[data-pixel-target], [data-start-show]");
      const pose = !choice?.closest('[data-window="welcome"][data-active="true"]') ? undefined
        : choice.matches("[data-start-show]") ? "cool" : choice.matches('[data-pixel-target="collaborate"]') ? "tea" : "point";
      clearTimeout(glance);
      glance = window.setTimeout(() => setNoticed(pose), pose ? 140 : 420);
    };
    document.addEventListener("pointerover", consider, options);
    document.addEventListener("focusin", consider, options);
    document.addEventListener("pointerdown", (event) => {
      awake();
      const target = event.target as Element;
      grabbed = target.closest("[data-window-heading]") && !target.closest("button") ? { x: event.clientX, y: event.clientY } : undefined;
      if (target.closest(pressable) || !target.closest("[data-window]")) { clicks = []; return; }
      const now = performance.now();
      clicks = [...clicks.filter((at) => now - at < 1300), now];
      if (clicks.length >= 4) { clicks = []; note("lost"); }
    }, options);
    document.addEventListener("pointerup", (event) => {
      if (grabbed && Math.hypot(event.clientX - grabbed.x, event.clientY - grabbed.y) > 110) note("moved");
      grabbed = undefined;
    }, options);
    document.addEventListener("scroll", (event) => {
      const node = event.target;
      if (!(node instanceof HTMLElement)) return;
      awake();
      const now = performance.now();
      if (scroll.node !== node || now - scroll.at > 260) scroll = { at: now, distance: 0, top: node.scrollTop, node };
      scroll.distance += Math.abs(node.scrollTop - scroll.top);
      scroll.top = node.scrollTop;
      scroll.at = now;
      if (scroll.distance > 2600) { scroll.distance = -6000; note("rushing"); }
      const project = node.closest<HTMLElement>('[data-window^="project-"][data-active="true"]')?.dataset.window;
      if (project && !state.finished.has(project) && node.scrollHeight - node.clientHeight > 300 && node.scrollTop + node.clientHeight > node.scrollHeight - 40) {
        state.finished.add(project);
        note("finished");
      }
    }, options);
    document.addEventListener("copy", (event) => {
      if (!(event.target as Element).closest?.("input, textarea")) note("copied");
    }, options);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { hidden = performance.now(); return; }
      if (hidden && performance.now() - hidden > 8000) note("back");
      awake();
    }, options);
    return () => { clearInterval(timer); clearTimeout(glance); listeners.abort(); };
  }, [enabled]);

  // Opening a project and leaving at once deserves a comment.
  useEffect(() => {
    const state = memory.current;
    const now = performance.now();
    if (state.opened.id.startsWith("project-") && now - state.opened.at < 3500) state.event = { name: "glanced", at: now };
    state.opened = { id: active ?? "", at: now };
    state.nudges = 0;
    state.input = now;
    if (active === "contact") state.met = true;
  }, [active]);

  return {
    thought: enabled && !options.covered && shown?.active === active ? shown : undefined,
    noticed,
    help,
    hold: setHeld,
    /** Whether a remark of his own would be welcome right now. */
    mayTalk: () => enabled && !options.covered && !shown && !memory.current.quiet && !typing() && performance.now() - memory.current.spoke > 8000,
    isQuiet: () => memory.current.quiet,
    spoke: () => { memory.current.spoke = performance.now(); },
    notice: (name: Happening) => { memory.current.event = { name, at: performance.now() }; },
    listenAgain: () => { memory.current.quiet = false; memory.current.dismissed = 0; setShown(undefined); },
    /** Returns the action the visitor agreed to, after any spoken answer. */
    reply: ({ answer, action }: Reply) => {
      setShown(undefined);
      memory.current.spoke = performance.now();
      if (answer) speak({ kind: "react", pose: "wink", text: answer }, active);
      return action;
    },
    dismiss: () => {
      const state = memory.current;
      state.dismissed += 1;
      state.spoke = performance.now() + 25000;
      if (state.dismissed < 2) return setShown(undefined);
      state.quiet = true;
      speak(hushed(options.lang), active);
    },
  };
}
