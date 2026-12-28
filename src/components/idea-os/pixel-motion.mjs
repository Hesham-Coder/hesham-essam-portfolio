import { drive, isAlive, quickest, strides } from "./pixel60/drive.mjs";

// Shared by the offline exporter and the character. The longer jump strip
// covers the resident's longest (820 ms) jump without repeating drawings.
export const motionFps = 60;
export const columns = 20;
// Distances in the same rig units as the exported shoes and gloves.
export const strideDistance = { walk: 176, run: 220 };
export const palmReach = 114;
export const strikeContact = { frame: 8, x: 100, y: -43 };
export function windowGive(t) {
  const u = Math.max(0, Math.min(1, (t-.49)/.11, (.76-t)/.16));
  return 8*u*u*(3-2*u);
}
export const sheetRows = { v5: 11, actions: 11, sports: 12, emotes: 11, props: 11 };
/** @satisfies {Record<string, [number, number, keyof typeof sheetRows, (number | "infinite")?]>} */
export const motionClips = {
  // First cel, exposures, sheet, optional iteration count.
  still: [0, 60, "v5", "infinite"], watch: [0, 60, "v5", "infinite"],
  talk: [0, 60, "v5", "infinite"],
  walk: [60, 32, "v5", "infinite"], run: [92, 20, "v5", "infinite"],
  leap: [112, 50, "v5"], land: [162, 28, "v5"], wave: [190, 30, "v5", 4],
  dance: [0, 44, "actions", 4], climb: [44, 28, "actions", 4],
  scramble: [72, 32, "actions", "infinite"], balance: [104, 38, "actions", "infinite"],
  dust: [142, 28, "actions", 2], five: [170, 50, "actions"],
  exercise: [0, 40, "sports", 3], football: [40, 40, "sports", 3],
  kick: [80, 36, "sports"], knee: [116, 36, "sports"],
  header: [152, 36, "sports"], save: [188, 32, "sports"],
  strike: [220, 20, "sports"],
  push: [0, 60, "emotes"], cheer: [60, 32, "emotes"], hang: [92, 48, "emotes", "infinite"],
  up: [140, 28, "emotes"], wake: [168, 24, "emotes"], wink: [192, 28, "emotes"],
  cap: [0, 72, "props"], magic: [72, 72, "props"], polish: [144, 76, "props"],
};

export function clipStyle(name) {
  const [first, count, sheet, repeat = 1] = motionClips[name];
  const rows = sheetRows[sheet];
  return {
    "--pixel-v5-rows": rows,
    "--pixel-v5-repeat": repeat,
    "--pixel-v5-first": first,
    "--pixel-v5-last": first + count - 1,
    "--pixel-v5-count": name === "leap" ? "var(--pixel-leap-frames, 34)"
      : name === "land" ? "var(--pixel-land-frames, 24)" : count,
    "--pixel-v5-start-x": `${(first % columns) * 100 / (columns-1)}%`,
    "--pixel-v5-start-y": `${Math.floor(first / columns) * 100 / (rows-1)}%`,
  };
}

// Resample the complete pose sequence over the time available. Only the
// number of drawings changes, never the host's position or physics clock.
export function timeMotion(element, name, ms) {
  if (isAlive()) {
    // The push off, the flight and the reach for the floor last as long as the jump. A short landing bends his knees sooner.
    drive(element, name === "leap" ? { name, from: 17, to: 57, since: performance.now(), ms } : { name, rate: Math.max(1, Math.min(2.2, 407 / ms)) });
    return;
  }
  const count = Math.max(2, Math.min(motionClips[name][1], Math.round(ms * motionFps / 1000)));
  element.style.setProperty(`--pixel-${name}-frames`, String(count));
}

// Collect every sub-frame of travel, including on 120/144 Hz screens.
// Repaint the limbs at 60 Hz without throttling movement or pointer events.
/** @param {HTMLElement} element */
export function createStride(element) {
  let phase = 0, start = 0, tick = -1, previous = -1, lastTime = 0, rounds = 0, before = 0;
  return {
    /** @param {keyof typeof strides} gait */
    step(gait, dx, scale, now) {
      if (isAlive()) {
        // Distance alone moves his legs, up to the quickest pace that still looks like steps.
        rounds += Math.min(Math.abs(dx) / (scale * strides[gait]), Math.max(0, Math.min(50, now - before)) * quickest[gait] / 800);
        before = now;
        drive(element, { name: gait, phase: rounds });
        return;
      }
      const distance = Math.abs(dx) / (scale * strideDistance[gait]);
      phase = (phase + distance) % 1;
      if (tick < 0) start = now;
      const elapsed = (now - start) * motionFps / 1000;
      const next = Math.floor(elapsed + 1e-6);
      const dt = elapsed - lastTime;
      lastTime = elapsed;
      if (next === tick) return;
      tick = next;
      // Interpolate to the tick boundary when it falls between refreshes.
      const overshoot = dt > 0 ? distance * (elapsed - tick) / dt : 0;
      const exposure = phase - overshoot + 1e-8;
      const index = Math.floor((exposure - Math.floor(exposure)) * motionClips[gait][1]);
      if (index === previous) return;
      previous = index;
      element.style.setProperty("--pixel-stride-index", String(index));
    },
    reset() {
      if (tick < 0) return;
      phase = lastTime = 0;
      previous = tick = -1;
      element.style.removeProperty("--pixel-stride-index");
    },
  };
}
