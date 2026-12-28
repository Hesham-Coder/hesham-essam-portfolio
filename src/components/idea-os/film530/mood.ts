// What a pose does not say: how he feels, the light he stands in, and what his shadow falls on.
import { doorTurn, inhale, looseFrom, looseSlip, pixelPose, speech } from "./acting";
import { body, clamp, faces, follow, mixFace, rot, smoother, tight, type Beat, type Drawn, type Face, type FaceName, type Loose, type Room } from "./body";
import type { RigPose } from "./rig";
import { choiceTake530, take530, type Film530Format, type Film530Motion, type Film530Shot } from "./timeline";
import { bump, mix, sweep } from "./timing";

type Feeling = readonly [at: number, name: FaceName, seconds?: number];
// A face changes because something happened, and on the same beat as his eyes.
const feelings: Partial<Record<Film530Shot, readonly Feeling[]>> = {
  "02": [[0, "seek"], [8.5, "hurt", .2], [8.88, "read", .2], [10.32, "watch", .14], [10.5, "found", .2], [10.96, "fond", .22]],
  "03": [[0, "fond"], [9.02, "strain", .1], [9.44, "found", .14], [9.66, "fond", .2], [10.49, "gasp", .08]],
  "08a": [[0, "seek"], [14.02, "found", .18], [14.58, "fond", .21]],
  "08b": [[0, "watch"], [15.66, "gasp", .11], [16.24, "worry", .18], [17.54, "kind", .28], [19, "warm", .37], [20.07, "sad", .32], [21.07, "fond", .32]],
  "08c": [[0, "read"], [.63, "sad", .32], [1.89, "rueful", .22]],
  "08d": [[0, "hurt"], [.97, "rueful", .32]],
  "09": [[0, "fond"], [43.12, "sad", .3], [43.9, "worry", .3], [45.08, "sad", .26], [46.9, "warm", .34], [47.6, "fond", .3]],
  "10a": [[0, "fond"], [21.44, "gasp", .1], [22.08, "worry", .24], [22.5, "rueful", .28], [23.5, "kind", .3]],
  "10b": [[0, "fond"], [25, "strain", .24]],
  "11a": [[0, "strain"], [26.12, "found", .26], [27.5, "fond", .24]],
  "11c": [[0, "found"], [3.46, "fond", .3]],
  "12b": [[0, "watch"], [64.6, "fond", .24], [65.44, "found", .24], [67.5, "fond", .3]],
  "13": [[0, "strain"], [69.54, "dazzled", .34], [70.08, "proud", .18]],
  "14": [[0, "found"], [74.94, "kind", .28], [77, "watch", .3], [choiceTake530 + .02, "found", .2], [79.54, "proud", .26], [81.14, "joy", .2], [82.5, "fond", .4]],
};
/** While he waits his face goes with his eyes: the viewer, the paper, the list, and back. */
const waiting: readonly Feeling[] = [[0, "watch"], [.9, "fond", .5], [2.1, "read", .26], [3.7, "seek", .3], [5.6, "kind", .3]];

function feel(list: readonly Feeling[], time: number): Face {
  let now = faces[list[0][1]] as Face;
  for (const [at, name, seconds = .22] of list.slice(1)) {
    if (time <= at) break;
    // The brows change first, and the mouth comes a moment after them.
    const next = faces[name] as Face, brows = mixFace(now, next, smoother(at, at + seconds, time)), mouth = mixFace(now, next, smoother(at + .035, at + seconds + .06, time));
    now = { ...brows, w: mouth.w, c: mouth.c, v: mouth.v, wave: mouth.wave, open: mouth.open };
  }
  return now;
}

type Way = readonly [x: number, y: number, z: number];
export type Light = {
  key: readonly number[]; warm: readonly number[]; white: readonly number[]; shade: readonly number[]; pale: readonly number[]; skin: readonly number[]; eye: readonly number[]; glow: readonly number[];
  /** A colour and how much of it comes back from below and from above. */ floor: readonly number[]; sky: readonly number[];
  edge: readonly number[]; power: number; shinek: number; sheen: readonly number[];
  /** A direction, a colour, and how strong it is. */ rims: readonly (readonly number[])[]; fills: readonly (readonly number[])[];
};
const unit = ([x, y, z]: Way) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const beam = (way: Way, colour: readonly number[], strength: number) => [...unit(way), ...colour, strength];
const day: Light = {
  key: unit([-.56, -.62, .55]), warm: [1.07, 1.02, .93], white: [1.03, 1, .955], shade: [.6, .455, .66], pale: [.74, .665, .83], skin: [.8, .605, .64], eye: [.91, .87, .95], glow: [.3, .035, -.02],
  floor: [1, .86, .8, .2], sky: [.8, .78, 1, .1], edge: [.1, .5], power: 1, shinek: 1, sheen: [1, 1, 1, .55], rims: [beam([.8624, -.2808, -.4212], [.9, .82, 1], .62)], fills: [],
};
const lamp = (change: Partial<Light>): Light => ({ ...day, ...change });

// The evening sun comes in through the window on the left, and dies before it gets to the files.
const evening = lamp({
  key: unit([-.64, -.42, .64]), warm: [1.2, 1.05, .86], shade: [.64, .49, .68], pale: [.8, .7, .84], skin: [.86, .64, .66], edge: [0, .52], floor: [.86, .96, .84, .26], sky: [.95, .84, .9, .14],
  rims: [beam([.88, -.22, -.42], [.86, .8, 1.1], .6)], fills: [beam([-.7, .1, .7], [1.2, .92, .66], .2)],
});
// Against the clock his edges are lit by its face.
const clock = lamp({
  key: unit([-.5, -.6, .62]), warm: [1.16, 1.04, .88], shade: [.68, .53, .66], pale: [.84, .75, .84], skin: [.88, .67, .66], edge: [0, .52], floor: [1.1, 1, .84, .24],
  rims: [beam([.86, -.2, -.44], [1.12, 1, .84], .6)], fills: [beam([.5, .5, .7], [1.1, 1, .84], .16)],
});
// Under the desk the only light is what the lost slip throws back.
const under = lamp({
  key: unit([-.66, .56, .5]), warm: [1.22, 1.03, .84], shade: [.5, .4, .72], pale: [.62, .55, .88], skin: [.6, .43, .62], eye: [.84, .8, .98], edge: [-.02, .62], glow: [.26, .05, 0], floor: [1, .82, .55, .34], sky: [.55, .5, 1, .14],
  rims: [beam([.82, -.42, -.4], [.66, .6, 1.05], .6)], fills: [beam([-.5, .8, .34], [1.2, .86, .56], .42)], sheen: [1, .95, .8, .75], shinek: .7,
});
const side = lamp({
  key: unit([.44, -.62, .65]), warm: [1.1, 1.03, .9], shade: [.6, .45, .6], pale: [.74, .64, .78], skin: [.8, .59, .6], edge: [.02, .5], floor: [1, .74, .6, .24], sky: [.85, .82, .95, .12],
  rims: [beam([-.86, -.2, -.44], [.86, .74, .92], .5)], fills: [beam([-.72, .2, .6], [1, .86, .62], .16)],
});
// The result is a sheet of cold light.
const cold = lamp({
  key: unit([.82, -.16, .54]), warm: [.93, 1.04, 1.22], white: [.94, 1.03, 1.1], shade: [.5, .42, .66], pale: [.62, .6, .86], skin: [.66, .5, .62], eye: [.84, .86, 1], edge: [-.02, .6], glow: [.16, .06, .05], floor: [.9, .7, .9, .2], sky: [.7, .7, 1, .12],
  rims: [beam([-.84, -.32, -.42], [1.02, .78, .66], .4), beam([.9, -.1, -.42], [.78, 1.06, 1.25], .8)], fills: [beam([.9, .16, .4], [.42, .84, 1.25], .6)], sheen: [.8, .95, 1, .85], shinek: .8,
});
const table = lamp({
  key: unit([-.52, -.6, .61]), warm: [1.12, 1.02, .86], shade: [.6, .44, .55], pale: [.76, .64, .72], skin: [.8, .58, .56], edge: [.04, .5], floor: [1.1, .84, .6, .34], sky: [.9, .8, .95, .1],
  rims: [beam([.86, -.24, -.44], [1.05, .82, .66], .5)], fills: [beam([-.6, .62, .5], [1.1, .98, .8], .22)],
});
// Nine in the morning on a wooden desk, with the paper or the screen beside him.
const morning = lamp({
  key: unit([-.5, -.64, .58]), warm: [1.1, 1.03, .9], shade: [.62, .47, .6], pale: [.78, .67, .76], skin: [.82, .61, .6], edge: [.04, .5], floor: [1.12, .84, .58, .34], sky: [.92, .84, .95, .12],
  rims: [beam([.86, -.24, -.44], [1.08, .98, .86], .7)], fills: [beam([.82, .1, .56], [1.1, 1, .84], .2)],
});
const screen = lamp({
  ...morning, rims: [beam([.88, -.16, -.44], [.98, .98, 1.16], .85)], fills: [beam([.86, 0, .5], [.92, .94, 1.12], .28)],
});
const together = lamp({
  key: unit([-.46, -.62, .64]), warm: [1.07, 1.03, .94], shade: [.62, .5, .64], pale: [.78, .71, .82], skin: [.82, .63, .64], edge: [.04, .5], floor: [1, .92, .78, .28], sky: [.84, .94, .9, .14],
  rims: [beam([.88, -.16, -.44], [1, 1.04, 1.06], .8)], fills: [beam([.86, 0, .5], [.98, 1.02, 1], .22)],
});
// At the door the light is behind him: a crack of it, and then all of it.
const shut = lamp({
  key: unit([.34, -.52, .78]), warm: [1.02, 1, 1], power: .8, shade: [.58, .48, .72], pale: [.74, .68, .9], skin: [.76, .57, .7], edge: [0, .6], floor: [1, .82, .8, .2], sky: [.86, .84, 1.05, .16],
  rims: [beam([.9, -.22, -.38], [1.15, 1.06, .84], .55), beam([-.86, -.3, -.4], [.88, .8, 1.05], .3)], fills: [beam([.8, 0, .6], [1.1, 1, .78], .1)],
});
const open = lamp({
  ...shut, key: unit([.1, -.7, .7]), warm: [1.05, 1.02, .97], power: .74, shade: [.64, .53, .72], pale: [.8, .73, .9], skin: [.84, .63, .7], floor: [1.12, 1, .82, .38],
  rims: [beam([.88, -.26, -.4], [1.22, 1.14, .92], 1), beam([-.88, -.26, -.4], [1.22, 1.14, .92], 1)], fills: [beam([0, .72, .68], [1.12, 1.02, .82], .16)],
});
const paper = lamp({
  key: unit([-.5, -.62, .6]), warm: [1.09, 1.03, .92], shade: [.63, .48, .6], pale: [.79, .69, .77], skin: [.83, .62, .61], edge: [.05, .5], floor: [1.12, .88, .64, .32], sky: [.92, .86, .95, .12],
  rims: [beam([.87, -.2, -.44], [1.12, 1.02, .86], .75)], fills: [beam([.84, .04, .54], [1.14, 1.06, .88], .22)],
});
const lights: Partial<Record<Film530Shot, Light>> = { "02": evening, "03": clock, "08a": under, "08b": side, "08c": cold, "08d": table, "09": side, "10a": side, "10b": morning, "11a": screen, "11c": together, "12b": evening, "14": paper };

function between(a: Light, b: Light, t: number): Light {
  if (t <= 0 || t >= 1) return t <= 0 ? a : b;
  const row = (p: readonly number[], q: readonly number[]) => p.map((value, i) => mix(value, q[i], t));
  const out = { ...a, power: mix(a.power, b.power, t), shinek: mix(a.shinek, b.shinek, t), rims: a.rims.map((rim, i) => row(rim, b.rims[i])), fills: a.fills.map((fill, i) => row(fill, b.fills[i])) };
  for (const key of ["key", "warm", "white", "shade", "pale", "skin", "eye", "glow", "floor", "sky", "edge", "sheen"] as const) out[key] = row(a[key], b[key]);
  return out;
}
// The light belongs to the room: when he turns round it stays where it is.
const mirrored = new Map<Light, Light>();
function facing(light: Light, face: 1 | -1): Light {
  if (face > 0) return light;
  const known = mirrored.get(light);
  if (known) return known;
  const over = ([x, ...others]: readonly number[]) => [-x, ...others], turned = { ...light, key: over(light.key), rims: light.rims.map(over), fills: light.fills.map(over) };
  if (Object.values(lights).includes(light) || light === open || light === shut) mirrored.set(light, turned);
  return turned;
}

const ajar = (time: number) => clamp((doorTurn(time) - .05) / 1.3, 0, 1);
/** Where his shadow falls. The offsets are in the room: to the right of it, and down. */
function place(shot: Film530Shot, { time, reduced }: Film530Motion, pose: RigPose, face: 1 | -1): Room {
  const on = (wall: readonly [x: number, y: number, soft: number, strength: number], floor: readonly [x: number, y: number, depth: number, strength: number], more: Room = {}): Room =>
    ({ kind: 5, wall: [wall[0] * face, ...wall.slice(1)], floor: [floor[0] * face, ...floor.slice(1)], stand: clamp(pose.shadow * 1.25, 0, 1), ...more });
  switch (shot) {
    case "02":
    case "12b": return on([26, 12, 9, .2], [70, 60, 26, .3]);
    case "03": return on([18, 24, 5, .34 * sweep(time, 9.3, 9.44) * (1 - sweep(time, 10.5, 10.75))], [0, 0, 1, 0], { stand: 0 });
    case "08a": return { kind: 1, touch: [sweep(time, 14.18, 14.32), 9, -4] };
    case "08b": return { kind: 0, touch: [sweep(time, 20.4, 20.58), 7, 9] };
    case "08c": return { kind: 2, touch: [sweep(time, .28, .4), -8, 6] };
    case "08d": return { kind: 3 };
    case "09": return { kind: 0, touch: [1 - sweep(time, 43.24, 43.4) + sweep(time, 47.5, 47.68), 7, 9] };
    // Off the floor his shadow stays on the wall, and slips away from him as he rises.
    case "10a": { const lift = reduced ? 1 - pose.shadow : sweep(time, 21.44, 21.84); return lift > 0 ? on([52 + 14 * lift, 15 + 20 * lift, 5 + 3 * lift, .24 - .05 * lift], [0, 0, 1, 0], { stand: 1 - lift }) : { kind: 0, touch: [1, 7, 9] }; }
    case "10b":
    case "11a": return on([0, 0, 1, 0], [84, 130, 44, .26]);
    case "11c": return on([20, 10, 7, .16], [64, 90, 30, .22]);
    case "13": return { kind: 4, open: reduced ? 1 : ajar(time), through: reduced ? 1 : ajar(time + .25) };
    default: return on([0, 0, 1, 0], [84, 130, 46, .24]);
  }
}

// The second at which he comes into each shot. Before it there is nothing to follow, unless the take began in the shot before.
const enters: Partial<Record<Film530Shot, number>> = { "02": 7.7, "03": 6.8, "08a": 13.5, "08b": 14.8, "08c": 0, "08d": 0, "09": 43, "10a": 21, "10b": 23.9, "11a": 23.9, "11c": 0, "12b": 63, "13": 68, "14": 74 };
type Moment = { x: number; y: number; lean: number; tilt: number };
const recent = new Map<number, Moment>();
const last = { of: "", time: 0, idle: 0 };

/** Where the root of his body is in the room, whatever it hangs from. */
function moment(pose: RigPose): Moment {
  const face = pose.face < 0 ? -1 : 1, [px, py] = pose.pivot, [dx, dy] = rot(pose.hip[0] - px, -98.6 + pose.hip[1] - py, pose.spin);
  return { x: pose.x + (px + dx) * pose.s * face, y: pose.y + (py + dy) * pose.s, lean: (pose.lean + pose.spin) * face, tilt: (pose.lean * .35 + pose.tilt + pose.spin) * face };
}

function loose(shot: Film530Shot, format: Film530Format, motion: Film530Motion, pose: RigPose, heard: number): Loose {
  const { time, film, idle, answered, watched } = motion, life = time + idle, start = enters[shot] ?? 0, face = pose.face < 0 ? -1 : 1;
  // What was just on the screen is remembered, so that waiting for the viewer costs one pose a frame and not fifty. A jump starts afresh.
  const of = shot + format, goesOn = of === last.of && Math.abs(time - last.time) < .1 && idle >= last.idle && idle - last.idle < .1;
  if (!goesOn) recent.clear();
  else if (recent.size > 400) for (const tick of recent.keys()) if (tick < life * 60 - 90) recent.delete(tick);
  Object.assign(last, { of, time, idle });
  const at = (tick: number): Beat => {
    let known = recent.get(tick);
    if (!known) {
      const then = Math.max(start, tick / 60 - idle);
      // The leap to the clock and the first look at the screen carry on from the shot before.
      const [name, take] = shot === "03" && then < 9 ? ["02", then + 2.2] as const : shot === "11a" && then < 26 ? ["10b", then] as const : [shot, then] as const;
      known = moment(pixelPose(name, format, { ...take530(name, take, film + then - time), idle, answered, watched }, heard) ?? pose);
      recent.set(tick, known);
    }
    return { x: known.x / pose.s * face, y: known.y / pose.s, lean: known.lean * face, tilt: known.tilt * face };
  };
  // He breathes, and takes a breath before he speaks. A shock lifts his chest and a disappointment drops it.
  const heavy = shot === "08b" ? 5 * bump(time, 16.5, 16.86, 17.6) - 3.5 * bump(time, 15.66, 15.8, 16.1) - 4.4 * bump(time, 18.99, 19.19, 19.57) + 2.4 * bump(time, 19.45, 19.9, 20.45)
    : shot === "08c" ? 3 * bump(time, .98, 1.25, 1.9) : shot === "08d" ? 4 * bump(time, .95, 1.25, 2) : shot === "10a" ? -3.5 * bump(time, 21.46, 21.62, 22)
      : shot === "13" ? 4 * (1 - sweep(time, 69.4, 70)) - 3.5 * bump(time, 69.8, 70.08, 70.5) : 0;
  const fall = shot === "08b" ? 2.4 * bump(time, 16.6, 16.9, 17.5) - 1.4 * bump(time, 18.99, 19.19, 19.55) : 0;
  return { ...follow(at, life), up: 1.15 * Math.sin(life * Math.PI * 2 / 3.1) - 2.6 * inhale(motion) + heavy, fall };
}

/** His teeth show while he is proud and has nothing to say. */
function grins(motion: Film530Motion) {
  let loud = 0;
  for (let i = -4; i <= 4; i++) loud = Math.max(loud, speech({ ...motion, film: motion.film + i * .035 }));
  return sweep(motion.time, 70.14, 70.34) * (1 - clamp(loud * 5, 0, 1));
}

/** In the last moments on his head the slip opens out, so that the one that flies away is the same one. */
function opening(format: Film530Format, time: number, pose: RigPose) {
  const { x, y, angle, size } = looseSlip(format, time), across = size / pose.s / pose.face, down = size / pose.s, c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180);
  return [[c * across, s * down, -s * across, c * down, (x - pose.x) / pose.s / pose.face, (y - pose.y) / pose.s], smoother(looseFrom - .42, looseFrom - .02, time)] as const;
}

export type PixelFrame = Drawn & { L: Light; tall?: boolean; flat?: ReturnType<typeof opening> };
/** Everything the picture of him needs at one moment of the film. */
export function pixelFrame(shot: Film530Shot, format: Film530Format, motion: Film530Motion, pose: RigPose, heard = Infinity): PixelFrame {
  const { time, idle, reduced } = motion, face = pose.face < 0 ? -1 : 1;
  const waits = shot === "14" && !reduced ? sweep(time, 77.7, 78.2) * (1 - sweep(time, choiceTake530, choiceTake530 + .12)) : 0, since = motion.film + idle - heard;
  let mood = feel(feelings[shot] ?? [[0, "found"]], reduced && shot === "14" ? time > choiceTake530 ? 80 : 76 : time);
  if (waits > 0 && idle > 0) mood = mixFace(mood, feel(waiting, idle % 8.2), waits);
  // Their word makes him happy as soon as he has read it.
  if (waits > .5 && since > 0) mood = mixFace(mood, since < 1.1 ? faces.read : faces.fond, sweep(since, .04, .24) * (1 - sweep(since, 1.8, 2.6)));
  if (waits > .5 && since > .5) mood = mixFace(mood, faces.proud, sweep(since, .55, .75) * (1 - sweep(since, 1.8, 2.6)));
  const drawn = body(pose, reduced ? tight : loose(shot, format, motion, pose, heard), mood, place(shot, motion, pose, face), shot === "13" ? reduced ? 1 : grins(motion) : 0);
  const light = shot === "13" ? between(shut, open, reduced ? 1 : ajar(time)) : lights[shot] ?? day;
  return { ...drawn, stain: shot === "08d" || shot === "09" || shot === "10a" || (shot === "08b" && time >= 19), tall: shot === "12b" || shot === "13",
    flat: shot === "13" && drawn.slip !== null && time > looseFrom - .42 ? opening(format, time, pose) : undefined, L: facing(light, face) };
}
