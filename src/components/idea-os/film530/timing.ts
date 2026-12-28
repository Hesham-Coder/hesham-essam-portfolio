// How things with weight move in time. Every function is pure: the same second always gives the same drawing,
// so the film can be scrubbed, run backwards, or wait at a question.
import { clamp, rot, type Vec } from "./body";
import type { RigFoot, RigHand, RigPose } from "./rig";

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => { const u = clamp(t, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };

/** 0 to 1 as something with weight does it: off at once, a little past its mark, and back. Under .001 it is there. */
export function arrive(since: number, seconds: number, over = .06) {
  if (since <= 0) return 0;
  if (over < .002) { const w = 5.2 / seconds; return 1 - Math.exp(-w * since) * (1 + w * since); }
  const k = -Math.log(over) / Math.PI, damp = k * Math.PI / seconds, turn = Math.PI / seconds;
  return 1 - Math.exp(-damp * since) * (Math.cos(turn * since) + k * Math.sin(turn * since));
}

/** When it starts, where it goes, how long until it gets there, and how far past it swings. */
export type Go = readonly [at: number, to: number, seconds?: number, over?: number];
/** A value on its way through several places. A new move takes over while the last one is still settling. */
export function go(time: number, from: number, moves: readonly Go[]) {
  let value = from, last = from;
  for (const [at, to, seconds = .32, over = .06] of moves) {
    if (time <= at) break;
    value += (to - last) * arrive(time - at, seconds, over);
    last = to;
  }
  return value;
}

/** A smooth way through points that are all touched, without stopping between them. */
export function curve(time: number, keys: ReadonlyArray<readonly [time: number, value: number]>, into = 0, out = 0) {
  const n = keys.length;
  if (time <= keys[0][0]) return keys[0][1];
  if (time >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (time >= keys[i + 1][0]) i++;
  const gap = (k: number) => keys[k + 1][0] - keys[k][0], slope = (k: number) => (keys[k + 1][1] - keys[k][1]) / gap(k);
  // Never runs past a key: at a turning point it rests for a moment.
  const speed = (k: number) => {
    if (k === 0) return into;
    if (k === n - 1) return out;
    const a = slope(k - 1), b = slope(k), g = gap(k - 1), h = gap(k);
    return a * b <= 0 ? 0 : 3 * (g + h) / ((2 * h + g) / a + (h + 2 * g) / b);
  };
  const h = gap(i), u = (time - keys[i][0]) / h, v = 1 - u;
  return keys[i][1] * (1 + 2 * u) * v * v + speed(i) * h * u * v * v + keys[i + 1][1] * u * u * (3 - 2 * u) - speed(i + 1) * h * u * u * v;
}
/** Up and down again once. */
export const bump = (time: number, from: number, top: number, to: number) => time < top ? soft((time - from) / (top - from)) : 1 - soft((time - top) / (to - top));
export const sweep = (time: number, from: number, to: number) => soft((time - from) / (to - from));

/** Eyes do not glide. They jump, land, and stay, with the tiny restlessness of a living look. */
export function eyes(time: number, life: number, looks: ReadonlyArray<readonly [at: number, x: number, y: number]>): Vec {
  let [, x, y] = looks[0];
  for (const [at, toX, toY] of looks) {
    if (time <= at) break;
    const far = Math.hypot(toX - x, toY - y), t = soft((time - at) / (.035 + .035 * Math.min(1, far)));
    x = mix(x, toX, t); y = mix(y, toY, t);
  }
  const beat = Math.floor(life / .83), dart = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return (v - Math.floor(v) - .5) * .07; };
  const t = soft((life / .83 - beat) / .05);
  return [x + mix(dart(beat - 1), dart(beat), t), y + mix(dart(beat + 40), dart(beat + 41), t) * .7];
}
/** A lid falls in three frames, rests for one, and takes twice as long to come up. */
export const blink = (time: number, moments: readonly number[]) => Math.max(0, ...moments.map((at) => {
  const t = time - at;
  return t < 0 || t > .2 ? 0 : t < .05 ? soft(t / .05) : t < .07 ? 1 : 1 - soft((t - .07) / .13);
}));

/** What a body does while nothing happens: it breathes, sways a little, its weight goes from leg to leg, and it blinks. */
export function alive(life: number) {
  const sway = Math.sin(life * 1.31 + .8) * .7 + Math.sin(life * 2.17) * .3, breath = Math.sin(life * 2.03) * .5 + Math.sin(life * 2.03 * 2 - .9) * .12, cycle = life / 5.6, n = Math.floor(cycle), u = (cycle - n) * 5.6;
  const side = n % 2 ? 1 : -1, shift = side * (2 * arrive(u, .75, .1) - 1);
  return { breath, sway, shift, blink: blink(u, [1.7, 4.3]) };
}

/** Where a shoulder is, for this body. */
export function shoulder({ hip, lean, stretch }: Pick<RigPose, "hip" | "lean" | "stretch">, side: "near" | "far"): Vec {
  const [x, y] = rot((side === "near" ? -35.5 : 34) / Math.sqrt(stretch), -78 * stretch, lean);
  return [hip[0] + x, hip[1] - 98.6 + y];
}
/** An arm swung from its shoulder. 90 hangs, 0 points forwards, 180 backwards, -90 up. 63 is a loose reach, 71 a long one. */
export function arm(body: Pick<RigPose, "hip" | "lean" | "stretch">, side: "near" | "far", angle: number, reach: number, kind: RigHand["kind"], more: Partial<RigHand> = {}): RigHand {
  const [x, y] = shoulder(body, side), [dx, dy] = rot(reach, 0, angle);
  return { x: x + dx, y: y + dy, kind, swung: true, ...more };
}
/** From one hand to the next around the shoulder, so the way is always round. At 1 it is exactly there. */
export function swingTo(body: Pick<RigPose, "hip" | "lean" | "stretch">, side: "near" | "far", a: RigHand, b: RigHand, t: number, kind = t < .5 ? a.kind : b.kind): RigHand {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const [sx, sy] = shoulder(body, side), polar = (h: RigHand) => [Math.atan2(h.y - sy, h.x - sx) * 180 / Math.PI, Math.hypot(h.x - sx, h.y - sy)] as const;
  const [from, near] = polar(a), [to, far] = polar(b), way = ((to - from + 540) % 360) - 180, [dx, dy] = rot(mix(near, far, t), 0, from + way * t);
  const own = side === "near" ? 1 : -1, palm = a.a !== undefined && b.a !== undefined ? { a: a.a + (((b.a - a.a + 540) % 360) - 180) * t } : t < .5 ? { a: a.a } : { a: b.a };
  return { ...(t < .5 ? a : b), ...palm, kind, x: sx + dx, y: sy + dy, swung: true, bend: mix(a.bend ?? own, b.bend ?? own, t) };
}

/** A planted foot whose heel comes up, or below 0 its toes. It turns on the part that stays down, so it never slides. */
export function roll(x: number, lift: number, dir: 1 | -1 = 1): RigFoot {
  const r = lift * Math.PI / 180, on = lift > 0 ? 29.6 : -17.4;
  return { x: x + dir * (on * (1 - Math.cos(r)) + 38.3 * Math.sin(r)), y: 0, a: lift * dir, dir };
}

/** When a foot leaves the floor and lands again, and where, in the scene. */
export type Tread = readonly [off: number, down: number, to: number];
/** Feet that carry someone. The heel peels off first, the foot swings under him, and the heel lands before the toes. */
export function tread(time: number, first: number, steps: readonly Tread[], rig: (x: number) => number, dir: 1 | -1, { lift = 16, heel = 32, toe = 13 } = {}): RigFoot {
  let at = first, landed = 0, since = -Infinity;
  const flat = (within: number) => landed * (1 - clamp((time - since) / within, 0, 1)) ** 2;
  for (const [off, down, to] of steps) {
    const forward = (rig(to) - rig(at)) * dir >= 0, leave = forward ? heel : heel * .5, land = forward ? -toe : toe * .7, early = Math.min(.13, off - since);
    if (time < off) return roll(rig(at), flat(Math.min(.1, off - since)) + leave * clamp((time - off + early) / early, 0, 1) ** 2, dir);
    if (time < down) {
      const u = (time - off) / (down - off), a = roll(rig(at), leave, dir), b = roll(rig(to), land, dir);
      return { x: mix(a.x, b.x, mix(u, soft(u), .7)), y: -.02 - lift * Math.sin(Math.PI * u ** .8) ** 1.2, a: mix(a.a, b.a, soft(u * 1.05)), dir };
    }
    at = to; landed = land; since = down;
  }
  return roll(rig(at), flat(.1), dir);
}
