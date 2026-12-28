import { doorEdge, doorway, lastPaper } from "./board-rooms.mjs";
import { NINE } from "./board-shots.mjs";
import { clamp, rot, type Vec } from "./body";
import { rest, toRig, type RigFoot, type RigHand, type RigPose } from "./rig";
import { between530, choiceTake530, columns530, ease530, morningSlip530, rows530, sidePaper530, storyMinutes530, take530, unit530, type Film530Format, type Film530Motion, type Film530Shot, type Film530Voice } from "./timeline";
import { alive, arm, arrive, blink, bump, curve, eyes, go, mix, roll, sweep, swingTo, tread } from "./timing";
import { voiceMarks530 } from "./voice-marks";

// How he acts. His eyes go first, his head follows them, the hip leads the body, and the hands come last.
// Weight is on a foot before the other one leaves the floor. Nothing stops dead, and nothing starts together.

// A mouth moves on its own lines only, and rests between them.
const cast: Record<string, Film530Voice | undefined> = { reception: "الاستقبال", patient: "المريض", manager: "المدير", nurse: "الممرضة", caller: "متصلة" };
const spoken = Object.entries(voiceMarks530).map(([name, [from, levels]]) => {
  const [shot, voice] = name.split("-");
  return { shot, voice, who: cast[voice] ?? "بيكسل", from, to: from + levels.length / 25, levels };
});

/** How open a mouth is: as loud as the recorded line is at this moment. */
export function speech({ film, answered, watched }: Pick<Film530Motion, "film" | "answered" | "watched">, who: Film530Voice = "بيكسل") {
  const line = spoken.find((each) => each.who === who && film >= each.from && film < each.to
    && each.voice !== (answered ? "unanswered" : "answered") && (watched || each.shot !== "14b"));
  if (!line) return 0;
  const at = (film - line.from) * 25, level = (i: number) => Number(line.levels[i] ?? 0) / 9;
  return mix(level(Math.floor(at)), level(Math.floor(at) + 1), at % 1);
}
/** He fills his chest just before he starts to speak. */
export function inhale({ film, answered }: Film530Motion) {
  let chest = 0;
  for (const { who, voice, from } of spoken) if (who === "بيكسل" && voice !== (answered ? "unanswered" : "answered")) chest = Math.max(chest, bump(film, from - .34, from - .05, from + .5));
  return chest;
}
/** The words he leans on. A stressed syllable takes his head, and a little of his hands, with it. */
function stress(motion: Film530Motion) {
  if (motion.reduced) return 0;
  const loud = (after: number) => speech({ ...motion, film: motion.film + after });
  let near = 0, wide = 0;
  for (const [i, weight] of [1, 2, 3, 2, 1].entries()) near += loud(.03 + (i - 2) * .04) * weight / 9;
  for (let i = -4; i <= 4; i++) wide += loud(i * .1) / 9;
  return clamp((near - wide * .9) * 1.8, -.2, 1);
}

type Place = Pick<RigPose, "x" | "y" | "s" | "face">;
type Trunk = Pick<RigPose, "hip" | "lean" | "stretch">;
/** A hand on something real: it is exactly there, whatever his body does. */
function hold(place: Place, x: number, y: number, hand: Omit<RigHand, "x" | "y">): RigHand {
  const [hx, hy] = toRig(place, x, y);
  return { ...hand, x: hx, y: hy, swung: true };
}
const walker = (place: Place) => (x: number) => toRig(place, x, 0)[0];
/** A hand that goes for something: off fast, it lands softly, and at the end it is exactly there. */
function grasp(time: number, from: number, to: number) {
  const u = unit530((time - from) / (to - from));
  return 1 - (1 - u) ** 4 * (1 + 4 * u);
}
const hang = (trunk: Trunk, side: "near" | "far", sway = 0, more: Partial<RigHand> = {}) =>
  arm(trunk, side, (side === "near" ? 108 : 72) + sway, 63, "relax", side === "far" ? { mirror: true, ...more } : more);

// Under the desk: he follows his eyes to it, and his hand is there before his body has stopped.
function underDesk({ time, idle }: Film530Motion, word: number): RigPose {
  const place: Place = { x: curve(time, [[13.4, 1038], [13.72, 1022], [13.95, 960], [14.2, 907], [14.36, 896], [14.66, 902]]), y: 718, s: 1.02, face: -1 };
  const { breath } = alive(time + idle), rig = walker(place), step = bump(time, 13.86, 13.95, 14.07) + bump(time, 14.1, 14.2, 14.34);
  const trunk: Trunk = {
    hip: [go(time, 0, [[13.7, 7, .2], [14.12, 9, .2], [14.4, 1, .34, .1]]), go(time, 20, [[14.08, 14, .2], [14.32, 5, .24, .2]]) + 5 * step - 4 * bump(time, 13.7, 13.82, 13.92) + breath * .5],
    lean: go(time, 23, [[13.66, 29, .2], [14.04, 22, .24], [14.42, 11, .26, .14]]) + 2 * step, stretch: 1 - .02 * step,
  };
  const reach = grasp(time, 14.02, 14.3);
  return {
    ...rest, ...place, ...trunk, brow: sweep(time, 13.9, 14.1) * .8, frown: .35 * (1 - sweep(time, 13.86, 14)),
    tilt: go(time, -7, [[13.94, 1, .2, .1], [14.48, 7, .2, .2]]) + word * 2, nod: [go(time, 6, [[13.92, 3, .2], [14.46, 0, .24, .16]]), go(time, 3, [[13.95, 0, .2], [14.46, -2, .18, .3]]) + word * 4],
    gaze: eyes(time, time + idle, [[0, .5, .85], [13.58, .85, .7], [13.86, .82, .32], [14.42, -.1, .04]]),
    lids: Math.max(.12 * (1 - sweep(time, 13.84, 13.9)), blink(time, [13.56, 14.4])),
    far: swingTo(trunk, "far", arm(trunk, "far", go(time, 74, [[13.72, 100, .2], [13.94, 60, .16]]), 58, "reach"), hold(place, 797, 566, { kind: "reach", a: 28, front: true }), reach),
    near: arm(trunk, "near", go(time, 100, [[13.72, 66, .22], [13.96, 128, .22, .1], [14.4, 112, .34, .12]]), 60, "relax"),
    front: tread(time, 1000, [[13.7, 13.91, 868]], rig, 1, { lift: 18 }), back: tread(time, 1074, [[13.93, 14.15, 946]], rig, 1, { lift: 16 }),
  };
}

// Shot 8 and the wait that follows it: he sees it fall, misses it by a hair, and blames nobody.
function truth({ time, idle }: Film530Motion, word = 0): RigPose {
  const life = time + idle, place: Place = { x: go(time, 1212, [[15.72, 1216, .1, 0], [15.85, 1166, .23, .1], [16.58, 1204, .46, .05]]), y: 706, s: .8, face: -1 };
  const { breath, shift } = alive(life), rig = walker(place), calm = 1 - bump(time, 15.6, 16.2, 17.4);
  const kneel = sweep(time, 20.06, 20.6), shake = Math.sin((time - 19.27) * 18.2) * bump(time, 19.25, 19.46, 20.05);
  // The first shrug is his, the second is on the word.
  const shrug = go(time, 0, [[17.56, 1, .26, .16], [18.12, .55, .4], [18.46, .95, .24, .12], [18.78, 0, .5, .04]]);
  const trunk: Trunk = {
    hip: [go(time, 0, [[15.72, -5, .1], [15.86, 12, .22, .14], [16.56, 0, .5, .08], [20.02, 5, .5, .04]]) + 2.2 * shift * calm * (1 - kneel),
      go(time, -9, [[15.71, -20, .11, .02], [15.83, 17, .25, .14], [16.54, -9, .44, .1], [19.98, -12, .1, 0], [20.08, 15, .48, .06]]) - shrug * 2.5 + breath * .4],
    lean: go(time, 1.5, [[15.71, -13, .12, .06], [15.85, 32, .25, .13], [16.5, 25, .2], [16.62, .5, .46, .1], [17.6, -3, .32, .1], [19.2, 0, .5], [20.04, 19, .5, .06]]) - shift * calm * (1 - kneel),
    stretch: go(time, 1, [[15.71, 1.055, .11, .02], [15.88, .97, .2, .2], [16.6, 1, .4]]),
  };
  const kind = time < 15.76 ? "relax" : time < 16.1 ? "open" : time < 16.45 ? "fist" : "open";
  const nearAngle = go(time, 108, [[15.73, 192, .13, .08], [15.88, 34, .22, .07], [16.62, 108, .42, .14], [17.68, 150, .34, .1], [18.2, 142, .4], [18.5, 152, .24], [18.74, 108, .46, .1], [20.14, 78, .44, .05]]);
  const nearReach = go(time, 63, [[15.73, 67, .13], [15.9, 74, .2, .02], [16.44, 62, .3], [16.7, 63, .3], [17.68, 61, .3], [18.74, 63, .4], [20.14, 50, .44]]);
  const farAngle = go(time, 72, [[15.75, -18, .13, .08], [15.86, 22, .22, .07], [16.5, 38, .24], [16.76, -20, .34, .12], [17.5, 40, .34, .12], [18.1, 47, .4], [18.44, 36, .24], [18.92, 72, .5, .1]]);
  const farReach = go(time, 63, [[15.75, 68, .13], [15.88, 74, .2, .02], [16.46, 60, .3], [16.78, 69, .32], [17.5, 60, .3], [18.92, 63, .4]]);
  const nearKind = time < 16.86 ? kind : time < 17.78 || time > 18.86 ? "relax" : "open", farKind = time < 19.05 ? kind : "relax";
  const shocked = time > 15.7 && time < 16.42;
  const far = arm(trunk, "far", farAngle, farReach - shrug * 2 + word * 3, farKind, { bend: clamp((farAngle - 6) / -22, -1, 1), ...(farKind === "relax" ? { mirror: true } : {}) });
  return {
    ...rest, ...place, ...trunk, head: shocked ? "gasp" : "worry",
    nod: [shake * 4.5 + kneel * 5 + go(time, 1, [[15.74, -3, .12], [15.92, 6, .24, .1], [16.6, 0, .4]]),
      shrug * -2 + go(time, 1, [[15.74, -4, .12], [15.94, 5, .24, .16], [16.44, 7, .2], [16.74, -2, .3, .14], [17.46, 0, .24], [20.1, 5, .4], [21.14, 0, .24, .14]]) + word * 5],
    tilt: shake * 2 + word * 2 + go(time, -7, [[15.73, -3, .12], [15.94, 5, .24], [16.46, 10, .22, .1], [16.78, -10, .28, .12], [17.45, -3, .24, .14], [17.62, 6, .3, .12], [18.72, 1, .5], [20.06, 8, .42], [21.13, -3, .24, .16]]),
    gaze: eyes(time, life, [[0, .82, -.66], [15.67, .8, .5], [15.86, .9, .8], [16.2, .7, .95], [16.43, .4, .62], [16.7, .85, -.85], [17.41, -.05, 0], [18.62, .3, .3], [18.92, -.05, 0], [19.97, .75, .8], [21.08, -.08, .02]]),
    lids: Math.max(.08 + kneel * .1 + .25 * bump(time, 19.24, 19.5, 19.9), blink(time, [16.41, 17.39, 18.6, 19.95, 21.06]), idle > .3 ? blink(idle % 2.9, [1.1]) : 0),
    near: arm(trunk, "near", nearAngle, nearReach - shrug * 2, nearKind, { bend: clamp((200 - nearAngle) / 22, -1, 1) }),
    far: swingTo(trunk, "far", far, hold(place, 1120, 560, { kind: "reach", a: 34, front: true }), grasp(time, 20.12, 20.56)),
    front: tread(time, 1184, [[15.86, 16.07, 1118], [16.66, 16.95, 1180]], rig, 1),
    back: time < 16.98 ? roll(rig(1246), 34 * bump(time, 15.84, 16.1, 16.9), 1) : tread(time, 1246, [[17, 17.18, 1242]], rig, 1, { lift: 6, heel: 14, toe: 4 }),
  };
}

// The body follows the paper as a real pendulum, worked out once from the path of the slip.
const swingRate = 240;
function pendulum(from: number, to: number, hand: (time: number) => number, { start = 0, long = 190, fall = 40, air = 2.3, most = .75 } = {}) {
  const out: number[] = [], step = 1 / swingRate;
  let angle = 0, speed = start;
  for (let i = 0; i <= (to - from) * swingRate; i++) {
    const time = from + i * step, pull = (hand(time + .02) - 2 * hand(time) + hand(time - .02)) / .0004;
    speed += (pull / long - fall * Math.sin(angle) - air * speed) * step;
    angle = clamp(angle + speed * step, -most, most);
    out.push(angle * 180 / Math.PI);
  }
  return (time: number) => out[clamp(Math.round((time - from) * swingRate), 0, out.length - 1)];
}
const swingAt = pendulum(21.4, 26, (time) => sidePaper530(take530("10a", clamp(time, 21.62, 23.89)), true).x);

function carried(motion: Film530Motion, word: number): RigPose {
  const { time, reduced } = motion, stand = truth({ ...motion, time: Math.min(time, 21.4) });
  if (time <= 21.4 || (reduced && time < 22.2)) return { ...stand, far: { ...stand.far, kind: "reach" } };
  const paper = sidePaper530(motion, true);
  const angle = paper.angle * Math.PI / 180;
  const on = (x: number, y: number) => ({
    x: paper.x + paper.size * (x * Math.cos(angle) - y * Math.sin(angle)),
    y: paper.y + paper.size * (x * Math.sin(angle) + y * Math.cos(angle)),
  });
  const lift = reduced ? 1 : sweep(time, 21.44, 21.84);
  const second = reduced ? 1 : grasp(time, 21.56, 21.9);
  const s = mix(.8, .7, lift);
  // The hand slides down to the edge first, then along it, clear of the written time.
  const along = reduced ? 1 : sweep(time, 21.66, 22.16), down = reduced ? 1 : sweep(time, 21.46, 21.76);
  const first = on(mix(110.7, -24, along), mix(-29.3, 66, down)), other = on(66, 64);
  const x = mix(stand.x, (first.x + other.x) / 2, lift), y = mix(stand.y, (first.y + other.y) / 2 + 292 * s, lift);
  const place: Place = { x, y, s, face: -1 };
  const spin = reduced ? 0 : -swingAt(time) * lift;
  const pivot = toRig(place, (first.x + other.x) / 2, (first.y + other.y) / 2);
  const grab = (point: { x: number; y: number }, front = true): RigHand => {
    // Hands stay on the paper while the body swings under them.
    const [px, py] = toRig(place, point.x, point.y);
    const c = Math.cos(spin * Math.PI / 180), n = Math.sin(spin * Math.PI / 180), dx = px - pivot[0], dy = py - pivot[1];
    return { x: pivot[0] + dx * c + dy * n, y: pivot[1] - dx * n + dy * c, kind: "fist", a: -90, front, swung: true };
  };
  // His legs are the end of the whip, one a little later than the other, and at first they look for the floor.
  const trail = (late: number) => reduced ? 0 : clamp((swingAt(time) - swingAt(time - late)) * 1.5, -26, 26) * lift;
  const search = reduced || time < 21.8 ? 0 : 15 * Math.exp((21.8 - time) * 2.4) * Math.sin((time - 21.8) * 17);
  const surprised = !reduced && time > 21.5 && time < 22.12;
  const trunk: Trunk = { hip: [mix(stand.hip[0], 0, lift) + trail(.05) * .25, mix(stand.hip[1], 4, lift)], lean: mix(stand.lean, 0, lift) + trail(.07) * .3, stretch: 1 + .055 * lift - .03 * (reduced ? 0 : bump(time, 21.9, 22.1, 22.5)) };
  return {
    ...rest, ...place, ...trunk, spin, pivot, head: surprised ? "gasp" : "worry",
    tilt: mix(stand.tilt, -4, lift) - spin * .3 + word * 3, nod: [mix(stand.nod[0], 0, lift), 24 * lift + word * 4],
    gaze: eyes(time, time + motion.idle, [[0, -.08, .02], [21.44, .5, .7], [21.58, .35, -.75], [21.98, .3, .75], [22.26, -.05, 0], [23.08, .35, .85], [23.56, -.05, 0]]),
    lids: Math.max(.06, reduced ? 0 : blink(time, [22.24, 23.05, 23.54])),
    far: grab(first),
    // This arm passes behind his head, so his face stays clear.
    near: second >= 1 ? grab(other, false) : swingTo(trunk, "near", stand.near, grab(other, false), second, second > .3 ? "fist" : "open"),
    front: { x: mix(stand.front.x, 24, lift) + trail(.13) + search * .7, y: mix(stand.front.y, 4, lift) - Math.abs(trail(.13)) * .35 - Math.abs(search) * .6, a: 30 * lift + trail(.18) + search, dir: 1 },
    back: { x: mix(stand.back.x, -20, lift) + trail(.2) - search * .7, y: mix(stand.back.y, 9, lift) - Math.abs(trail(.2)) * .3 - Math.abs(search) * .4, a: 40 * lift + trail(.24) - search, dir: 1 },
    shadow: 1 - lift,
  };
}

// Nine o'clock: he holds the slip while its ink goes back, then drags it out of the way.
function morning(motion: Film530Motion, format: Film530Format, word = 0): RigPose {
  const { time, reduced, idle } = motion, life = time + idle;
  const slip = morningSlip530(motion, NINE(format), format, true), still = morningSlip530({ ...motion, time: 25, reduced: false }, NINE(format), format, true);
  const at = (from: typeof slip) => (x: number, y: number) => {
    const angle = from.angle * Math.PI / 180;
    return [from.x + from.scale * (x * Math.cos(angle) - y * Math.sin(angle)), from.y + from.scale * (x * Math.sin(angle) + y * Math.cos(angle))] as const;
  };
  const on = at(slip), was = at(still), { breath } = alive(life);
  // He leans in before he pulls, and then his whole weight goes the other way.
  const pull = reduced ? 0 : arrive(time - 25.26, .2, .1), gather = reduced ? 0 : bump(time, 25.04, 25.24, 25.36), walk = reduced || time < 25.34 ? 0 : Math.sin((time - 25.34) * 22);
  const settle = reduced ? 0 : 1 - arrive(time - 23.9, .3, .16);
  const reading = .2 + .7 * motion.ink, look = eyes(time, life, [[0, 0, 0], [24.94, .75 - reading, 0]]);
  const shared = { head: "head" as const, brow: .4 - pull * .4, frown: pull * .7, lids: Math.max(.05 + pull * .2, reduced ? 0 : blink(time, [24.12, 24.92])) };
  if (format === "d") {
    const [ax, ay] = on(-101, 26), [bx, by] = on(-101, 47), [wx] = was(-101, 26);
    const place: Place = { x: ax - 72 + pull * 8 + gather * 5, y: 650, s: .96, face: 1 }, rig = walker(place), first = wx - 72;
    const trunk: Trunk = { hip: [pull * -13 + gather * 5, -7 + breath * .4 + pull * 15 + gather * 5 + settle * 6 - walk * 1.6], lean: 9 - pull * 22 + gather * 6 + settle * 6 + walk * 1.4, stretch: 1 - pull * .02 };
    return {
      ...rest, ...place, ...shared, ...trunk,
      nod: [mix(5, -2, pull) + gather * 3, word * 5 + gather * 2], tilt: 5 - pull * 11 + gather * 3 + word * 3,
      gaze: [reading + look[0], -.25 + look[1]],
      far: hold(place, ax + 2, ay, { kind: "fist", a: -12, front: true }), near: hold(place, bx + 4, by, { kind: "fist", a: -8 }),
      front: tread(time, first + 33, [[25.45, 25.58, first - 14], [25.73, 25.86, first - 68]], rig, 1, { lift: 9, toe: 8 }),
      back: tread(time, first - 29, [[25.31, 25.44, first - 66], [25.59, 25.72, first - 118], [25.87, 26, first - 126]], rig, 1, { lift: 9, toe: 8 }),
    };
  }
  const [ax, ay] = on(-22, 68), [bx, by] = on(-68, 68), [wx] = was(-45, 68);
  const place: Place = { x: (ax + bx) / 2, y: ay + 288 * .8 + pull * 8, s: .8, face: 1 }, rig = walker(place);
  const trunk: Trunk = { hip: [0, breath * .4 + pull * 14 - gather * 5 - walk * 1.4], lean: 2 - pull * 9 + gather * 4 + walk, stretch: 1 + gather * .02 };
  return {
    ...rest, ...place, ...shared, ...trunk, nod: [0, 24 + word * 4], tilt: -7 + pull * 4 + word * 3,
    gaze: [reading * .7, -.8],
    far: hold(place, ax, ay, { kind: "fist", a: -84, front: true }), near: hold(place, bx, by, { kind: "fist", a: -92, front: false }),
    front: tread(time, wx + 24, [[25.46, 25.62, wx - 10], [25.78, 25.94, wx - 38]], rig, 1, { lift: 9, toe: 8 }),
    back: tread(time, wx - 24, [[25.32, 25.46, wx - 48], [25.63, 25.78, wx - 84]], rig, -1, { lift: 9, toe: 8 }),
  };
}

const mixFoot = (a: RigFoot, b: RigFoot, t: number): RigFoot =>
  ({ dir: t < .5 ? a.dir : b.dir, x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) - Math.sin(t * Math.PI) * 12, a: mix(a.a, b.a, t) });

// Carries one drawing into the next when the lens has not moved and a cut would show.
// The hip leaves first, the head and the hands arrive after it, and he blinks on the way.
function blend(a: RigPose, b: RigPose, t: number, hands = t): RigPose {
  if (t >= 1 && hands >= 1) return b;
  const out = { ...(t < .5 ? a : b) }, late = hands;
  for (const key of ["x", "y", "s", "lean", "stretch", "shadow"] as const) out[key] = mix(a[key], b[key], t);
  for (const key of ["tilt", "brow", "frown", "smile"] as const) out[key] = mix(a[key], b[key], late);
  out.hip = [mix(a.hip[0], b.hip[0], t), mix(a.hip[1], b.hip[1], t)];
  for (const key of ["nod", "gaze"] as const) out[key] = [mix(a[key][0], b[key][0], late), mix(a[key][1], b[key][1], late)];
  return { ...out, lids: Math.max(b.lids, Math.sin(unit530(t) * Math.PI) * .9),
    // Never two arms at once: the near one follows.
    near: swingTo(out, "near", a.near, b.near, hands < 1 ? hands ** 1.7 : hands), far: swingTo(out, "far", a.far, b.far, hands), back: mixFoot(a.back, b.back, t), front: mixFoot(a.front, b.front, t) };
}

/** While he waits his eyes leave for a moment and come back. The first number is the eyes, the second his head after them. */
function glance(idle: number, from: number, to: number, every: number) {
  const u = idle % every;
  return [sweep(u, from, from + .06) * (1 - sweep(u, to, to + .06)), sweep(u, from + .05, from + .4) * (1 - sweep(u, to + .05, to + .45))] as const;
}

// The same morning on a screen: he shows where to write, and lets the hand do the work.
function guide(motion: Film530Motion, format: Film530Format, word: number): RigPose {
  const { time, reduced, idle } = motion, d = format === "d", life = time + idle, { breath, shift, blink: lid } = alive(life);
  const place: Place = d ? { x: 188, y: 652, s: .92, face: 1 } : { x: 196, y: 862, s: .78, face: 1 };
  // The hand opens towards the line, and lands on it with the word "here".
  const show = reduced ? Number(time < 27.6) : go(time, 0, [[26.2, .86, .24, .12], [27.06, .72, .14, 0], [27.19, 1.06, .13, .2], [27.48, 0, .28, .03]]);
  const [away, turn] = reduced ? [0, 0] : glance(idle, 2.1, 3.5, 5.6), held = reduced ? 0 : sweep(time, 27.9, 28);
  // All of it is over before the button starts to wait.
  const pleased = reduced ? 1 : go(time, 0, [[27.5, 1, .22, .1]]), nod = reduced ? 0 : bump(time, 27.56, 27.67, 27.86);
  const trunk: Trunk = { hip: [2.4 * shift * pleased + show * 3, -9 + breath * .5 + nod * 1.5 - show], lean: show * 6 - shift * pleased, stretch: 1 };
  const look = reduced ? [time < 27.6 ? .75 : 0, time < 27.6 ? d ? -.35 : -.8 : 0] : eyes(time, life, [[0, .75, d ? -.35 : -.8], [26.8, .84, d ? -.18 : -.66], [27.1, .72, d ? -.32 : -.74], [27.5, 0, 0]]);
  const pose: RigPose = {
    ...rest, ...place, ...trunk, brow: .3 + clamp(show, 0, 1) * .4, smile: pleased * .9,
    tilt: show * 2 + word * 3 + pleased * 3 + turn * held * 3, nod: [show * 4 + turn * held * 2, pleased + word * 5 + nod * 6 + turn * held * 2],
    gaze: [mix(look[0], .62, away * held), mix(look[1], .8, away * held)],
    lids: Math.max(.04, reduced ? 0 : Math.max(blink(time, [26.78, 27.48]), lid * pleased)),
    far: arm(trunk, "far", 72 - (d ? 78 : 128) * show, 63 + word * 3, show > .3 ? "open" : "relax", { bend: clamp(show * 2.4 - 1, -1, 1), ...(show > .3 ? {} : { mirror: true }) }),
    near: arm(trunk, "near", 116 - show * 8, 52, "fist", { a: 100 }),
    back: roll(-30, 0, d ? 1 : -1), front: roll(27, 0, 1),
  };
  return reduced ? pose : blend(morning(take530("10b", 25.999), format), pose, clamp(arrive(time - 26, .3, .04), 0, 1.01), clamp(arrive(time - 26.05, .34, .04), 0, 1.01));
}

// Shot 2: he comes out from behind the files, finds the empty place, and looks at the clock.
function suspect({ time, idle }: Film530Motion, format: Film530Format, word = 0): RigPose {
  const stop = format === "d" ? 1140 : 1134, life = time + idle, { breath, shift } = alive(life);
  const place: Place = { x: curve(time, [[7.7, 1240], [7.96, 1209], [8.2, 1180], [8.42, stop + 15], [8.62, stop + 1.5], [8.84, stop - 2], [9.1, stop]], -112), y: 429, s: .46, face: -1 };
  const rig = walker(place), step = [7.9, 8.15, 8.39, 8.61].reduce((sum, at) => sum + bump(time, at - .04, at + .05, at + .19), 0);
  const ready = sweep(time, 11.04, 11.2);
  const trunk: Trunk = {
    hip: [go(time, 3, [[8.5, 5, .3], [8.88, -3, .34, .1], [10.44, -6, .36, .08]]) + 1.4 * shift * sweep(time, 9.2, 9.6), go(time, 1, [[8.52, 4, .28, .1], [8.8, 6, .12, 0], [8.93, -7, .3, .14], [10.44, -4, .3, .1]]) + step * 5 + ready * 5 + breath * .5],
    lean: go(time, 16, [[8.5, 21, .28, .1], [8.92, 3, .34, .12], [10.42, -4, .32, .14]]) - step * 1.6 + ready * 5 - shift * .6, stretch: 1 - step * .015,
  };
  const tilt = go(time, -2, [[8.54, 7, .26, .1], [8.94, -5, .28, .16], [10.38, -10, .26, .12], [10.94, -5, .3]]) + word * 2.5, nod = [go(time, 4, [[8.52, 7, .24], [8.95, 0, .28, .12], [10.38, 1, .26]]), go(time, 1, [[8.54, 5, .24, .1], [8.93, -1, .28, .14], [10.38, -3, .24, .12]]) + word * 5] as Vec;
  // A fist under the chin goes where the chin goes.
  const [nx, ny] = rot(-3, -80 * trunk.stretch, trunk.lean), chin: RigHand = { x: trunk.hip[0] + nx + nod[0] + 15, y: -98 + trunk.hip[1] + ny + nod[1] + 7, kind: "fist", a: -58, front: true, swung: true, bend: -1 };
  const walk = curve(time, [[7.7, 68], [7.9, 46], [8.15, 100], [8.39, 58], [8.62, 84]]), swing = curve(time, [[7.7, 98], [7.9, 126], [8.15, 78], [8.39, 118], [8.62, 100]]);
  const open = arm(trunk, "far", go(time, 40, [[9, 2, .3, .16], [9.8, 12, .3]]), 64 + word * 4, "open", { bend: 1, front: true });
  const wonder = swingTo(trunk, "far", arm(trunk, "far", walk, 60, "relax", { mirror: true }), chin, grasp(time, 8.58, 8.84), time < 8.7 ? "relax" : "fist");
  const asks = clamp(arrive(time - 8.95, .26, .01), 0, 1), again = clamp(arrive(time - 10.48, .28, .01), 0, 1);
  return {
    ...rest, ...place, ...trunk, tilt, nod,
    frown: go(time, .35, [[8.55, .7, .2], [8.92, .3, .2]]), brow: sweep(time, 10.34, 10.5) * .5,
    gaze: eyes(time, life, [[0, .6, .3], [8.02, .85, .62], [8.44, .8, .92], [8.86, .1, .02], [10.3, .66, -.82], [10.98, .1, -.02], [11.12, .7, -.84]]),
    lids: Math.max(.22 * (1 - sweep(time, 8.84, 8.92)), blink(time, [8.42, 8.84, 9.74, 10.28, 10.96])),
    far: again > 0 ? swingTo(trunk, "far", open, chin, again, again < .5 ? "open" : "fist") : swingTo(trunk, "far", wonder, open, asks, asks < .3 ? "fist" : "open"),
    near: swingTo(trunk, "near", arm(trunk, "near", swing, 61, "relax"), arm(trunk, "near", 122, 50, "fist", { a: 100 }), clamp(arrive(time - 8.68, .3, .01), 0, 1), time < 8.8 ? "relax" : "fist"),
    front: tread(time, 1226, [[7.94, 8.15, 1165], [8.41, 8.61, stop - 13]], rig, 1, { lift: 12, heel: 26, toe: 9 }),
    back: tread(time, 1252, [[7.68, 7.9, 1196], [8.17, 8.39, 1146], [8.64, 8.8, stop + 15]], rig, 1, { lift: 12, heel: 26, toe: 9 }),
    shadow: .8,
  };
}

// Shot 3: his weight on the minute hand is what starts time running back.
export const leap530 = 9.42;
const falls530 = 10.5;
const minuteTip = (at: number) => { const a = (storyMinutes530("03", clamp(at, 9, 11.9)) % 60) * 6 * Math.PI / 180; return [640 + Math.sin(a) * 50, 140 - Math.cos(a) * 50] as const; };
// He arrives from the right, so his feet go on to the left before they come back.
const hangAt = pendulum(leap530, falls530, (at) => minuteTip(clamp(at, leap530 + .03, falls530))[0], { start: 4.4, long: 44, fall: 58, air: 2.6, most: .9 });
function timekeeper(motion: Film530Motion, format: Film530Format, word: number): RigPose | null {
  const { time } = motion;
  if (time > 11.2) return null;
  const s = format === "d" ? .165 : .16;
  if (time < leap530) {
    // One jump off the counter, behind everybody, while the lens is already on its way to the clock.
    const from = suspect({ ...motion, time: 11.2 + (time - 9) * .2 }, format), to = timekeeper({ ...motion, time: leap530 }, format, 0)!, off = 9.09;
    if (time < off) {
      const down = sweep(time, 9, 9.06) * (1 - .9 * sweep(time, 9.05, off + .01)), trunk: Trunk = { hip: [from.hip[0] + 6 * down, from.hip[1] + 17 * down], lean: from.lean + 15 * down, stretch: 1 - .04 * down };
      const back = sweep(time, 9, 9.07);
      return { ...from, ...trunk, nod: [from.nod[0] + 4 * down, from.nod[1] + 5 * down], far: swingTo(trunk, "far", from.far, arm(trunk, "far", 112, 62, "fist"), back), near: swingTo(trunk, "near", from.near, arm(trunk, "near", 150, 62, "fist"), back) };
    }
    const u = (time - off) / (leap530 - off), size = from.s * (to.s / from.s) ** u, along = curve(u, [[0, 0], [1, 1]], 1.7, .2), turn = clamp((u - .34) / .2, 0, 1) * 2 - 1, tuck = Math.sin(Math.PI * clamp(u * 1.15, 0, 1));
    const trunk: Trunk = { hip: [0, mix(-6, 4, u)], lean: mix(12, 0, sweep(u, .2, 1)), stretch: 1 + .07 * Math.sin(Math.PI * Math.min(1, u * 1.5)) };
    const reach = grasp(u, .02, .5), meet = sweep(u, .6, 1);
    return {
      ...to, ...trunk, x: mix(from.x, to.x, along), y: mix(from.y, to.y, along) - 4 * 70 * u * (1 - u), s: size, face: turn < 0 ? Math.min(-.42, turn) : Math.max(.42, turn),
      spin: mix(0, to.spin, sweep(u, .5, 1)), pivot: [0, -180], tilt: mix(-10, to.tilt, u), nod: [mix(0, to.nod[0], u), mix(-2, to.nod[1], sweep(u, .3, 1))], gaze: [.5, -.85], lids: 0,
      far: swingTo(trunk, "far", arm(trunk, "far", 112, 62, "fist"), swingTo(trunk, "far", arm(trunk, "far", -72, 74, "open", { bend: 1, front: true }), to.far, meet, "open"), reach),
      near: swingTo(trunk, "near", arm(trunk, "near", 150, 62, "fist"), swingTo(trunk, "near", arm(trunk, "near", -112, 74, "open", { bend: -1, front: false }), to.near, meet, "open"), reach),
      front: { x: 24 + 16 * tuck, y: -mix(2, -6, u) - 30 * tuck, a: mix(34, 26, u) - 26 * tuck, dir: 1 }, back: { x: -30 + 22 * tuck, y: -mix(2, -8, u) - 14 * tuck, a: mix(44, 34, u), dir: 1 },
      shadow: 0,
    };
  }
  const fall = Math.max(0, time - falls530), [tipX, tipY] = minuteTip(Math.min(time, falls530));
  const swing = hangAt(Math.min(time, falls530)), whirl = (hangAt(falls530) - hangAt(falls530 - .05)) / .05;
  const spin = swing + (whirl * .5 + 95) * fall;
  const x = tipX + fall * 40, y = tipY + 268 * s + fall * fall * 430 - fall * 26;
  const place: Place = { x, y, s, face: 1 }, pivot = toRig(place, x, y - 268 * s);
  const trail = (late: number) => clamp((swing - hangAt(Math.min(time, falls530) - late)) * -1.2, -30, 30);
  // "Come": one hand lets go to call him over. That is why the other one cannot hold on.
  const free = clamp(arrive(time - 9.72, .2, .01), 0, 1) * (1 - clamp(arrive(time - 10.3, .16, .01), 0, 1)), call = time > 9.84 && time < 10.34 ? Math.sin((time - 9.84) * Math.PI * 4) : 0, lost = sweep(fall, 0, .12);
  const jolt = bump(time, leap530 - .01, leap530 + .07, leap530 + .3), trunk: Trunk = { hip: [trail(.05) * .3 - free * 3, 4 + free * 2 + jolt * 9], lean: trail(.06) * .3 + free * 5, stretch: 1.05 - .02 * lost + jolt * .04 };
  const grip = (dx: number): RigHand => ({ x: pivot[0] + dx, y: pivot[1], kind: "fist", a: -90, front: true, swung: true }), wind = Math.sin(fall * 26) * 24 * lost;
  const calling = arm(trunk, "far", -8 - call * 20, 62 - call * 5, "open", { bend: 1, front: true }), far = free > 0 && fall === 0 ? swingTo(trunk, "far", grip(13), calling, free, free > .25 ? "open" : "fist") : grip(13);
  return {
    ...rest, ...place, ...trunk, spin, pivot, head: fall > 0 ? "gasp" : "head",
    nod: [free * 4 + 3, 35 + word * 4 - lost * 20], tilt: -4 - swing * .3 + word * 3 + free * 6,
    gaze: eyes(time, time, [[0, .1, -.8], [9.66, -.05, 0], [10.34, .5, -.8], [10.52, .2, .9]]), lids: blink(time, [9.64, 10.12, 10.33]), brow: .4,
    far: swingTo(trunk, "far", far, arm(trunk, "far", -48 + wind, 70, "open", { bend: 1, front: true }), lost, lost > .4 ? "open" : far.kind),
    // This arm passes behind his head, so his face stays clear.
    near: swingTo(trunk, "near", { ...grip(-13), front: false }, arm(trunk, "near", -128 - wind, 70, "open", { bend: -1, front: false }), lost, lost > .4 ? "open" : "fist"),
    front: { x: 26 + trail(.12) + wind * .4, y: 8 - Math.abs(trail(.12)) * .3 - lost * 16, a: 26 + trail(.16) + wind, dir: 1 },
    back: { x: -20 + trail(.18) - wind * .4, y: 12 - Math.abs(trail(.18)) * .3 - lost * 6, a: 34 + trail(.22) - wind, dir: 1 },
    shadow: 0,
  };
}

// Shot 8, far from the desk: one hand on the result, and his eyes on the file it should not be in.
function finder({ time, idle, reduced }: Film530Motion, word: number): RigPose {
  const life = time + idle, { breath } = alive(life), place: Place = { x: 588, y: 410, s: .42, face: 1 };
  const doubt = reduced ? 0 : Math.sin((time - 1.3) * 15) * bump(time, 1.26, 1.44, 1.84);
  const sigh = bump(time, 1.0, 1.2, 1.7);
  const trunk: Trunk = {
    hip: [go(time, -9, [[.04, 4, .34, .12], [.98, 7, .3, .1], [1.84, -1, .34, .1]]), go(time, 16, [[.02, 20, .08, 0], [.08, -10, .32, .16], [.98, -5, .34, .08], [1.86, -8, .3, .1]]) + breath * .5],
    lean: go(time, 21, [[.05, 5, .34, .14], [.46, 8, .3], [1, 13, .3, .1], [1.86, 2, .32, .14]]), stretch: go(time, .97, [[.08, 1.02, .2], [.3, 1, .3]]),
  };
  const lands = go(time, 0, [[.36, 1, .1, .1], [.48, 0, .2, .2]]);
  return {
    ...rest, ...place, ...trunk, head: "worry",
    tilt: go(time, 9, [[.04, -8, .28, .14], [.5, -3, .3], [1.04, 8, .26, .12], [1.9, -3, .26, .18]]) + doubt * 3 + word * 2, nod: [go(time, 6, [[.04, 0, .28], [1.02, 5, .26, .1], [1.88, 0, .28, .1]]) + doubt * 3.5, go(time, 5, [[.05, -3, .26, .16], [.46, 0, .24], [1.04, 4, .26], [1.88, 0, .28, .12]]) + word * 5],
    gaze: eyes(time, life, [[0, .8, -.5], [.44, .9, -.3], [.7, .75, -.5], [.94, .95, .34], [1.84, -.05, 0]]), lids: Math.max(.08 + sigh * .1, blink(time, [.02, .92, 1.82])),
    far: swingTo(trunk, "far", arm(trunk, "far", go(time, 76, [[0, 92, .1, 0], [.1, 20, .16]]), 60, "reach"), hold(place, 640, 326 - lands * 1.5, { kind: "open", a: -24, front: true, bend: -1 }), grasp(time, .12, .38)),
    near: arm(trunk, "near", go(time, 96, [[.06, 122, .24, .14], [.4, 108, .3], [1.9, 136, .32, .14]]), go(time, 60, [[1.9, 58, .3]]) + word, time > 1.98 ? "open" : "relax"),
    front: { x: 30, y: 2, a: 4, dir: 1 }, back: { x: -30, y: -2, a: -4, dir: -1 }, shadow: .7,
  };
}
// He is far too small to stop it. All he can do is show the empty box.
function guard({ time, idle, reduced }: Film530Motion, word: number): RigPose {
  const life = time + idle, { breath } = alive(life);
  const place: Place = { x: curve(time, [[0, 985], [.3, 985], [.62, 1003], [.9, 1001], [1.3, 1002]]), y: 618, s: .52, face: -1 }, rig = walker(place);
  const brace = 1 - sweep(time, .92, 1.12), shiver = reduced ? 0 : Math.sin(time * 52) * brace * .7, tap = reduced ? 0 : bump(time, 1.5, 1.57, 1.7) + bump(time, 1.7, 1.78, 1.92), sigh = sweep(time, 1.92, 2.3);
  const trunk: Trunk = {
    hip: [go(time, -7, [[.28, -13, .24, .1], [.98, 2, .34, .1], [1.94, -3, .4]]), go(time, -2, [[.3, 4, .2, .1], [.62, -4, .26, .12], [.96, 2, .3, .1], [1.26, -5, .3, .1]]) + breath * .5 + sigh * 3 + shiver * .4],
    lean: go(time, -10, [[.3, -17, .22, .12], [.66, -9, .3], [.96, 6, .34, .12], [1.94, 1, .4]]) + shiver, stretch: 1 - sigh * .012,
  };
  const push = go(time, 0, [[.08, 1, .14, .1], [.24, 0, .2], [.5, 1, .16, .1], [.7, .3, .3]]);
  const stopFar = arm(trunk, "far", -6 - push * 5, 66 + push * 6 + shiver, "wave", { a: -34, front: true, bend: 1 }), box = arm(trunk, "far", 38 + tap * 7, 66 + tap * 5, "reach", { front: true, bend: 1 });
  const stopNear = arm(trunk, "near", -8 + push * 5, 62 + push * 6 + shiver, "wave", { a: -20, front: true, bend: -1 });
  const give = clamp(arrive(time - 1.02, .3, .01), 0, 1), show = clamp(arrive(time - 1.2, .28, .01), 0, 1), dropped = arm(trunk, "far", 58, 60, "relax", { mirror: true });
  return {
    ...rest, ...place, ...trunk, head: "worry",
    tilt: go(time, -6, [[.96, 8, .26, .1], [1.44, -2, .28, .16], [1.96, 4, .4]]) + word * 2, nod: [go(time, -3, [[.3, -5, .2], [.96, 5, .26, .1], [1.44, 0, .28]]), go(time, 1, [[.96, 5, .26, .12], [1.44, 0, .28, .12], [1.98, 3, .4]]) + word * 5],
    gaze: eyes(time, life, [[0, .85, .3], [.46, .7, .5], [.9, .72, .85], [1.38, -.05, 0]]), lids: Math.max(.08 + sigh * .14, blink(time, [.44, .89, 1.36, 2.1])),
    far: show > 0 ? swingTo(trunk, "far", swingTo(trunk, "far", stopFar, dropped, give, "relax"), box, show, show > .35 ? "reach" : "relax") : swingTo(trunk, "far", stopFar, dropped, give, give < .3 ? "wave" : "relax"),
    near: swingTo(trunk, "near", stopNear, arm(trunk, "near", 112 + sigh * 4, 62, "relax"), clamp(arrive(time - .99, .34, .05), 0, 1), time < 1.08 ? "wave" : "relax"),
    front: tread(time, 970, [[.44, .62, 986]], rig, 1, { lift: 9, toe: 8 }), back: tread(time, 1004, [[.24, .42, 1020]], rig, 1, { lift: 9, toe: 8 }), shadow: .8,
  };
}

// Shot 11: he counts on the screen what every line has, from the right, the way it is read.
function teller({ time, idle, reduced }: Film530Motion, format: Film530Format, word: number): RigPose {
  const d = format === "d", life = reduced ? 0 : time + idle, { breath, shift } = reduced ? { breath: 0, shift: 0 } : alive(life);
  const place: Place = d ? { x: 172, y: 694, s: .88, face: 1 } : { x: 158, y: 868, s: .78, face: 1 };
  const [, state, owner] = columns530, viewer = reduced ? 1 : go(time, 0, [[3.5, 1, .28, .12]]);
  // Every line lands with a small weight, and he feels it.
  const landing = reduced ? 0 : rows530.reduce<number>((sum, at) => sum + bump(time, at + .13, at + .21, at + .42), 0);
  const point = [1.44, state - .1, owner - .1], aim = d ? [2, -17, -40] : [-20, -40, -62];
  const angle = reduced ? aim[2] : go(time, 72, [[1.26, 84, .12, 0], [point[0], aim[0], .3, .08], [state - .2, aim[0] + 5, .1, 0], [point[1], aim[1], .13, .18], [owner - .2, aim[1] + 5, .1, 0], [point[2], aim[2], .13, .18], [3.6, aim[2] + 34, .34, .12]]);
  const reach = reduced ? 66 : go(time, 62, [[1.26, 56, .12, 0], [point[0], 68, .28, .05], [state - .2, 61, .1, 0], [point[1], 69, .12, .1], [owner - .2, 61, .1, 0], [point[2], 69, .12, .1], [3.6, 60, .3]]);
  const raise = reduced ? 1 : clamp(arrive(time - 1.4, .3, .01), 0, 1), column = reduced ? 2 : go(time, 0, [[state - .1, 1, .16, .1], [owner - .1, 2, .16, .1]]);
  const trunk: Trunk = { hip: [2 * shift * (1 - raise) + raise * 4 - viewer * 3, -9 + breath * .5 + landing * 3.4 - column * .8], lean: raise * (d ? 5 : 2) - column * 1.4 - viewer * 3 - shift * .6, stretch: 1 + column * .006 };
  const at = (list: readonly number[]) => column < 1 ? mix(list[0], list[1], column) : mix(list[1], list[2], column - 1);
  const col = d ? [[.95, -.2], [.82, -.38], [.55, -.55]] : [[.85, -.7], [.35, -.9], [-.2, -.9]];
  return {
    ...rest, ...place, ...trunk, brow: .35 + landing * .3, smile: .35 + viewer * .5,
    tilt: raise * (d ? -2 : -4) - column * (d ? 2.6 : 2) + viewer * (d ? 8 : 9) + word * 2.6, nod: [raise * 3 - viewer * 2, landing * 3 + word * 5 - column * 1.4 + viewer * 2],
    gaze: reduced ? [0, 0] : eyes(time, life, [[0, .75, -.62], [.44, .78, -.45], [.76, .8, -.28], [1.3, col[0][0], col[0][1]], [state - .2, col[1][0], col[1][1]], [owner - .2, col[2][0], col[2][1]], [3.42, 0, 0]]),
    lids: Math.max(.04, reduced ? 0 : blink(time, [1.28, 2.62, 3.4])),
    far: arm(trunk, "far", angle, reach + word * 2, raise > .25 ? "open" : "relax", { bend: at([.6, 1, 1]) * clamp(raise * 2 - 1, -1, 1), ...(raise > .25 ? {} : { mirror: true }) }), near: arm(trunk, "near", 120 - landing * 5, 51, "fist", { a: 100 }),
    back: roll(-30, 0, -1), front: roll(27, 0, 1),
  };
}

// Shot 9: he gets up, takes in how far it goes, and comes back to the one paper.
function witness(motion: Film530Motion, word: number): RigPose {
  const { time, reduced } = motion, start = truth({ ...motion, time: 21.7, idle: 0 }), { breath } = alive(time + motion.idle);
  const place: Place = { x: start.x, y: start.y, s: start.s, face: -1 };
  const ask = go(time, 0, [[45.24, 1, .32, .14], [46.86, 0, .34, .06]]);
  const trunk: Trunk = { hip: [go(time, 0, [[44, -4, .4, .1], [44.6, 5, .5, .08], [45.2, 0, .4]]), -9 + breath * .5 - ask * 2.5], lean: go(time, 5, [[43.7, -3, .4, .12], [44.02, -9, .4, .1], [45.2, -3, .4, .1], [47, 4, .3]]), stretch: 1 };
  const standing: RigPose = {
    ...rest, ...place, ...trunk, head: "worry",
    tilt: go(time, 2, [[43.98, -12, .34, .1], [44.62, -7, .3, .12], [45.18, 2, .3, .14]]) + word * 2.5, nod: [go(time, 0, [[43.98, -4, .34], [44.6, -7, .34], [45.2, 0, .3]]), go(time, 0, [[43.98, -4, .34, .1], [45.2, 0, .3, .1], [47.02, 5, .26]]) + word * 5],
    near: arm(trunk, "near", 108 + ask * 42, 63 + word * 3, ask > .3 ? "open" : "relax", { bend: clamp(1 - ask * .4, -1, 1) }),
    far: arm(trunk, "far", 72 - ask * 46, 63 + word * 3, ask > .3 ? "open" : "relax", ask > .3 ? { bend: clamp(ask * 2 - 1, -1, 1) } : { mirror: true, bend: clamp(ask * 2 - 1, -1, 1) }),
    front: start.front, back: start.back,
  };
  const up = reduced ? 1 : go(time, 0, [[43.3, 1, .42, .07], [47.14, 0, .44, .04]]), hands = reduced ? 1 : go(time, 0, [[43.24, 1, .46, .05], [47.2, 0, .46, .03]]);
  const pose = blend(start, standing, clamp(up, -.04, 1.06), clamp(hands, 0, 1.05));
  // He leans over his feet before his legs take the weight.
  const over = reduced ? 0 : bump(time, 43.2, 43.42, 43.8) + bump(time, 47.12, 47.36, 47.7);
  return {
    ...pose, lean: pose.lean + over * 9, hip: [pose.hip[0] + over * 6, pose.hip[1]],
    gaze: eyes(time, time + motion.idle, [[0, start.gaze[0], start.gaze[1]], [43.12, .5, .1], [43.92, .7, -.9], [44.52, -.7, -.75], [45.1, -.02, 0], [47, .75, .8], [47.72, start.gaze[0], start.gaze[1]]]),
    lids: Math.max(start.lids * (1 - clamp(up, 0, 1)), blink(time, [43.1, 43.9, 44.5, 45.08, 46.4, 46.98, 47.7])),
  };
}

// Shot 12: the last word, said seriously, with the blank slip on his head and no idea that it is there.
function verdict({ time, idle }: Film530Motion, word: number): RigPose {
  const life = time + idle, { breath, shift } = alive(life);
  const yes = bump(time, 64.62, 64.78, 65.02), last = bump(time, 67.74, 67.86, 68.1), point = go(time, 0, [[65.92, -.12, .16, 0], [66.05, 1, .28, .14], [67.42, 0, .4, .05]]);
  const trunk: Trunk = { hip: [2.2 * shift * (1 - clamp(point, 0, 1)) + point * 3, -9 + breath * .5 + yes * 1.4 + last * 1.6 - point * 1.2], lean: go(time, 2, [[63.72, 5.5, .4, .08], [64.9, 2, .4, .08], [65.52, -1, .34, .1]]) + point * 3 + word * 1.6 - shift, stretch: 1 };
  return {
    ...rest, x: 1078, y: 428, s: .5, face: -1, ...trunk, frown: .3,
    tilt: go(time, 1, [[63.68, 7, .32, .12], [64.22, 3, .3], [65.04, 6, .3, .1], [65.52, -3, .28, .12], [67.7, 1, .3]]) + point * 2 + word * 2, nod: [go(time, 2, [[65.5, 0, .28]]) + point * 2, yes * 6 + last * 6 + word * 5],
    gaze: eyes(time, life, [[0, .78, -.2], [63.62, .85, -.08], [64.16, .45, .12], [64.98, .8, -.12], [65.44, -.05, 0]]), lids: Math.max(.1, blink(time, [63.6, 64.96, 65.42, 66.42, 67.66])),
    near: arm(trunk, "near", 118 - shift * 2, 52, "fist", { a: 100 }),
    far: arm(trunk, "far", go(time, 76, [[65.92, 86, .14, 0], [66.03, 6, .28, .12], [67.44, 74, .42, .05]]), go(time, 55, [[66.03, 65, .26], [67.44, 56, .4]]) + word * 5, point > .3 ? "open" : "fist", { ...(point > .3 ? {} : { a: 80 }), bend: clamp(point * 2.2 - 1, -1, 1) }),
    slip: .12 + .1 * Math.sin(life * 1.7) + .3 * bump(time, 64.74, 64.92, 65.3) + .3 * bump(time, 67.84, 67.96, 68.3) + word * .12,
  };
}

/** How far the door has turned, in radians. It is heavy, gives, and then swings by itself. */
export const doorTurn = (time: number) => curve(time, [[68.3, 0], [68.72, .21], [68.96, .26], [69.75, 1.36], [70.1, 1.46]]);
/** The second at which the door's light takes the slip off his head. */
export const looseFrom = 69.42;
/** Where the slip is after the door's light has taken it off his head. */
export function looseSlip(format: Film530Format, time: number) {
  const d = format === "d", float = ease530((time - looseFrom) / 1.1), near = between530(time, 73.05, 74);
  const [homeX, homeY] = d ? [640, 205] : [98, 610], [fromX, fromY] = d ? [690, 352] : [250, 652];
  const sway = Math.sin((time - looseFrom) * 2.6) * (1 - near);
  const x = mix(fromX, homeX, float) + sway * (d ? 24 : 10), y = mix(fromY, homeY, float) - Math.sin(float * Math.PI) * (d ? 70 : 110) + Math.cos((time - looseFrom) * 3.1) * 9 * (1 - near);
  const [middleX, middleY] = d ? [640, 330] : [360, 480], pull = ease530(near * 1.6);
  const size = (d ? .5 : .48) * 42 ** (near * near * (1.6 - .6 * near));
  return { x: mix(x, middleX, pull), y: mix(y, middleY, pull), angle: mix(sway * 15 + (1 - float) * -30, -1.5, pull), size };
}
// Shot 13: both hands stay on the edge until it is open. Then he stands aside for the real work.
function push({ time, idle, reduced }: Film530Motion, format: Film530Format, word: number): RigPose {
  const d = format === "d", { dir, floor, half, center } = doorway[format], s = d ? .98 : .72, face = dir as 1 | -1, life = time + idle, { breath, shift } = alive(life);
  const edge = doorEdge(format, doorTurn(time)), done = go(time, 0, [[69.86, 1, .42, .06]]), stood = clamp(done, 0, 1);
  // Two heaves. He sinks back into his legs, drives, and the second time the door goes with him.
  const drive = go(time, 0, [[68.04, -1, .22, .05], [68.27, 1, .24, .08], [68.68, -.6, .26, .05], [68.98, 1, .22, .08], [69.42, .2, .34]]) * (1 - stood);
  const x = edge - dir * (92 - drive * 9) * s + dir * (d ? 44 : -30) * done;
  const place: Place = { x, y: floor + (d ? 40 : 52), s, face };
  const strain = reduced ? 0 : curve(time, [[68, .35], [68.2, .3], [68.42, 1], [68.72, .55], [68.9, .5], [69.12, 1], [69.55, .4], [69.9, 0]]), tremble = reduced ? 0 : Math.sin(time * 43) * strain * .7;
  const start = center - dir * 92 * s, far = dir * half * .95, at = (t: number, offset: number) => start + far * t + dir * offset * s, rig = walker(place), settle = edge - dir * 92 * s + dir * (d ? 44 : -30);
  const front = tread(time, at(0, 24), [[68.66, 68.84, at(.12, 36)], [69.14, 69.32, at(.56, 34)], [69.56, 69.74, at(.98, 40)], [70.02, 70.2, settle + dir * 28 * s]], rig, 1, { lift: 14 });
  const back = tread(time, at(0, -62), [[68.88, 69.08, at(.2, -20)], [69.36, 69.54, at(.8, -14)], [69.84, 70.02, settle - dir * 30 * s]], rig, 1, { lift: 14 });
  // The heel of the leg that drives stays up while it pushes.
  const digging = time < 68.88 ? roll(rig(at(0, -62)), mix(24 + 10 * clamp(drive, 0, 1), 32, sweep(time, 68.72, 68.88)), 1) : back;
  const grip = (y: number, dx: number): RigHand => hold(place, edge + dir * dx, floor + y, { kind: "open", a: -58, front: true });
  const first = go(time, 0, [[d ? 70.06 : 70.24, 1, .28, .14], [d ? 70.98 : 71.02, d ? 0 : .55, .3, .05], ...(d ? [] : [[71.14, 1, .24, .16], [72.72, 0, .36, .05]] as [number, number, number, number][])]);
  const second = d ? go(time, 0, [[71.04, 1, .3, .14], [72.72, 0, .38, .05]]) : 0, now = d ? go(time, 0, [[71.96, 1, .26, .12], [72.76, 0, .38, .05]]) : 0;
  const spun = d ? 1 : mix(-1, 1, sweep(time, 70.06, 70.28)), turned = !d && spun > 0, facing = d ? face : (turned ? 1 : -1) * Math.max(.5, Math.abs(spun));
  const trunk: Trunk = {
    hip: [mix(-10 + drive * 7, go(time, 0, [[69.9, 5, .2], [70.1, 0, .3, .1]]) + 2.4 * shift * sweep(time, 72.8, 73.2) + (first - second) * 3, stood), mix(15 + strain * 4 - drive * 4, -9 + breath * .5 - now * 1.5, done) + (1 - Math.abs(spun)) * 8 + tremble * .3],
    lean: mix(25 + drive * 7, 0, done) + tremble + (first - second * 1.2) * 3 + bump(time, 69.62, 69.78, 69.98) * 8, stretch: 1 + bump(time, 69.98, 70.12, 70.4) * .02 - clamp(-drive, 0, 1) * .025,
  };
  const free = grasp(time, 69.86, 70.14), nearFree = grasp(time, 69.82, 70.16);
  const showing = d ? first + now * .8 : first, farAngle = d ? 72 - showing * 92 : 72 - showing * 128;
  return {
    ...rest, ...place, ...trunk, face: facing, frown: strain * .9, brow: stood * .5, smile: sweep(time, 69.95, 70.25) * .9,
    tilt: go(time, -4, [[69.8, -9, .2, .1], [70.1, 0, .3, .1]]) - (d ? first * 3 - second * 5 : first * 5) + word * 2.6, nod: [go(time, 8, [[69.86, -2, .3, .12], [70.2, 0, .3]]) + (d ? first * 2 - second * 3 : 0), strain * 3 + word * 5],
    gaze: eyes(time, life, d ? [[0, .6, -.1], [68.3, .75, .12], [69.7, .7, -.3], [69.98, .85, -.45], [70.62, 0, 0], [70.96, -.8, -.4], [71.6, 0, 0]] : [[0, .6, -.1], [69.7, .7, -.3], [70.12, .75, -.85], [70.7, 0, 0], [70.98, .8, -.2], [71.6, 0, 0]]),
    lids: Math.max(strain * .42, bump(time, 69.72, 69.84, 70) * .5, blink(time, [70.6, 70.94, 71.58, 72.7, 73.5])),
    far: swingTo(trunk, "far", grip(-150 * s, 0), arm(trunk, "far", farAngle, 63 + 3 * clamp(showing, 0, 1) + word * 3 * clamp(showing, 0, 1), showing > .3 ? "open" : "relax", { bend: clamp(showing * 2.4 - 1, -1, 1), ...(showing > .3 ? {} : { mirror: true }) }), free),
    near: swingTo(trunk, "near", grip((d ? -86 : -72) * s, -4), d ? arm(trunk, "near", 108 + second * 84, 63 + 3 * clamp(second, 0, 1) + word * 3 * clamp(second, 0, 1), second > .3 ? "open" : "relax", { bend: clamp(1 - second * 2.2, -1, 1) }) : arm(trunk, "near", 114, 60, "relax"), nearFree),
    front: turned ? roll(28, 0, 1) : front, back: turned ? roll(-30, 0, -1) : digging,
    slip: time < looseFrom ? .15 + sweep(time, 68.7, 69.4) * 1.6 : undefined,
  };
}

// Shot 14: he waits for an answer, helps the paper fold, and waves it on its way.
function host(motion: Film530Motion, format: Film530Format, word: number, heard: number): RigPose {
  const { time, idle, reduced } = motion, d = format === "d", life = time + idle, { breath, shift, blink: lid } = reduced ? { breath: 0, shift: 0, blink: 0 } : alive(life);
  const sent = reduced ? Number(time > choiceTake530) : sweep(time, 79.3, 79.7), waits = reduced ? 0 : sweep(time, 77.7, 78.2) * (1 - sweep(time, choiceTake530, choiceTake530 + .12));
  // While he waits he looks at them, at the paper, at the answers, and at them again.
  const u = idle % 8.2, paper = d ? [.76, -.5] : [.55, .75], list = d ? [.82, .3] : [.42, .95];
  const around: ReadonlyArray<readonly [number, number, number]> = [[0, 0, 0], [2.1, paper[0], paper[1]], [3.7, list[0], list[1]], [4.3, list[0] - .12, list[1] + .1], [5.6, 0, 0]];
  const turnX = go(u, 0, around.slice(1).map(([at, x]) => [at + .06, x, .3, .08] as const)) * waits, turnY = go(u, 0, around.slice(1).map(([at, , y]) => [at + .06, y, .3, .08] as const)) * waits;
  // Their word is written in front of him: he reads it with the pen, and then he nods.
  const since = motion.film + idle - heard, reads = !reduced && since > 0 && since < 1.5 && waits > .5, told = reads ? bump(since, .62, .78, 1.1) : 0, up = reads ? bump(since, .5, .7, 1.4) : 0;

  const stepIn = d && !reduced ? curve(time, [[choiceTake530, 0], [78.65, 1], [78.8, 1], [79.38, 0]]) : 0;
  // On the tall frame he stands on the paper: it folds down under him, and the message lifts him back.
  const ride = reduced ? sent * 56 : curve(time - choiceTake530, [[.12, 0], [.62, 118], [1.12, 118], [1.42, 56]]);
  const drops = d || reduced ? 0 : 1, light = drops * bump(time, 78.55, 78.78, 79), heavy = drops * (bump(time, 78.94, 79.05, 79.34) + .7 * bump(time, 79.5, 79.64, 79.92));
  const place: Place = d ? { x: 330 + 53 * stepIn, y: 668, s: 1.34, face: 1 } : { x: 128, y: 134 + ride, s: .4, face: 1 }, rig = walker(place);
  // He speaks to them, not to the paper.
  const asks = reduced ? 0 : go(time, 0, [[75, 1, .34, .12], [77, 0, .4, .05]]), offers = reduced ? 0 : go(time, 0, [[76, 1, .28, .1], [76.86, 0, .36, .04]]);
  const shows = reduced ? sent : go(time, 0, [[79.46, -.14, .16, 0], [79.62, 1, .32, .14], [82.44, 0, .42, .05]]), stands = d ? reduced ? sent : go(time, 0, [[79.5, 1, .42, .08], [82.9, 0, .5, .05]]) : 0;
  const cheer = reduced ? 0 : bump(time, 81.2, 81.36, 81.6) + bump(time, 81.62, 81.78, 82.04), yes = reduced ? 0 : bump(time, 80.3, 80.44, 80.72) * .8 + bump(time, 84.6, 84.76, 85.04);
  const trunk: Trunk = {
    hip: [-22 * stands + 2.6 * shift * (1 - clamp(stands, 0, 1)) * (1 - Math.abs(stepIn)) + 5 * asks - 6 * light, -9 + breath * .55 + told * 1.2 + yes * 1.6 - asks * 1.2 - cheer * 3 - light * 3 + heavy * 13 + 4 * (bump(time, 78.54, 78.62, 78.76) + bump(time, 79.08, 79.16, 79.32)) * (d && !reduced ? 1 : 0)],
    lean: 4 * asks + 7 * stepIn - 4 * stands - shift * .8 + turnX * 2 + heavy * 5 - light * 6, stretch: 1 + light * .035 - heavy * .03 + cheer * .012,
  };
  const tilt = go(time, 3, [[75.02, -4, .3, .12], [77.06, 3, .34, .1], [78.44, -3, .2], [79.55, 3, .3, .14]]) + turnX * 2 - turnY * 5 + up * -4 + word * 2.6 + cheer * -3;
  const nod: Vec = [3 * asks + turnX * 2.5 + stepIn * 4, turnY * 3 + told * 6 + yes * 6 + word * 5 - light * 3 + heavy * 4 - cheer];

  // A thinking hand stays with his chin.
  const [nx, ny] = rot(-3, -80 * trunk.stretch, trunk.lean), tapping = reduced ? 0 : waits * Math.max(0, Math.sin(life * 5.2)) * sweep(u, 3.7, 3.9) * (1 - sweep(u, 5.2, 5.5));
  const chin: RigHand = { x: trunk.hip[0] + nx + nod[0] + 9, y: -98 + trunk.hip[1] + ny + nod[1] + 9 + tapping * 1.6, kind: "fist", a: -52 - tapping * 5, front: true, swung: true, bend: 1 };
  const lets = reduced ? sent : clamp(arrive(time - choiceTake530, .34, .01), 0, 1), hip = arm(trunk, "near", 120 + cheer * 6, 51, "fist", { a: 100 }), balance = arm(trunk, "near", 196 + 14 * Math.sin((time - 78.5) * 13), 64, "wave", { bend: -1 });
  let near = swingTo(trunk, "near", chin, hang(trunk, "near", stepIn * 16), lets, lets < .4 ? "fist" : "relax");
  if (light + heavy > 0 && time < 79.5) near = swingTo(trunk, "near", near, balance, clamp(light * 1.4 + heavy, 0, 1), light + heavy > .3 ? "wave" : near.kind);
  const proud = reduced ? sent : clamp(arrive(time - 79.56, .34, .01), 0, 1);
  if (proud > 0) near = swingTo(trunk, "near", near, hip, proud, proud < .5 ? "relax" : "fist");

  // LastPaper rotates the sheet and squashes its bottom third around the crease. His palm goes up with that corner,
  // and lets go of it at the last place he can reach while the paper keeps rising.
  const release = 78.67, resting = hang(trunk, "far");
  let far = resting;
  if (offers) far = arm(trunk, "far", 72 - offers * 74, 63 + word * 3, offers > .3 ? "open" : "relax", offers > .3 ? { bend: clamp(offers * 2.4 - 1, -1, 1) } : { mirror: true, bend: clamp(offers * 2.4 - 1, -1, 1) });
  if (d && !reduced && time > choiceTake530 && time < 79.62) {
    const at = Math.min(time, release), lowerEdge = 64 / 3 * (1 + 2 * Math.cos(ease530(between530(at, choiceTake530 + .12, choiceTake530 + .6)) * Math.PI));
    const rotation = -1.5 * Math.PI / 180, [x, y, size] = lastPaper.d, palm = -48, palmTurn = (palm - (180 - 151)) * Math.PI / 180;
    const [cornerX, cornerY] = toRig(place, x + size * (-100 * Math.cos(rotation) - lowerEdge * Math.sin(rotation)), y + size * (-100 * Math.sin(rotation) + lowerEdge * Math.cos(rotation)));
    // The middle of the open palm sits ahead of its wrist in the drawing.
    const touching: RigHand = { x: cornerX - (31 * Math.cos(palmTurn) - 19 * Math.sin(palmTurn)), y: cornerY - (31 * Math.sin(palmTurn) + 19 * Math.cos(palmTurn)), kind: "open", a: palm, mirror: true, front: true, swung: true, bend: 1 };
    const touch = grasp(time, choiceTake530, 78.58), thrown = arm(trunk, "far", go(time, -40, [[78.8, 34, .5, .06]]), go(time, 70, [[78.82, 52, .4]]), "open", { bend: 1 });
    far = swingTo(trunk, "far", swingTo(trunk, "far", { ...resting, bend: -1 }, touching, touch, touch > .4 ? "open" : "relax"), thrown, sweep(time, release, release + .2), "open");
  } else if (!d && !reduced && time > choiceTake530 && time < 79.62) {
    const spread = clamp(light * 1.4 + heavy, 0, 1);
    far = swingTo(trunk, "far", resting, arm(trunk, "far", -14 - 14 * Math.sin((time - 78.5) * 13), 64, "wave", { bend: 1 }), spread, spread > .3 ? "wave" : "relax");
  }
  if (reduced ? sent : time >= 79.44) {
    const wave = reduced || time < 81.14 || time > 82.5 ? 0 : Math.sin((time - 81.2) * Math.PI * 4.6) * bump(time, 81.14, 81.5, 82.5), high = reduced ? 0 : sweep(time, 81.06, 81.3) * (1 - sweep(time, 82.4, 82.7));
    const from = d && !reduced ? 34 : 72, low = reduced ? 72 : mix(from, 72, sweep(time, 80, 82)), raised = clamp(shows, 0, 1);
    far = arm(trunk, "far", low - (low + 24 + high * 16) * shows + wave * 15, mix(d && !reduced && time < 80.5 ? 52 : 62, 66, raised) + word * 3, raised > .12 ? high > .4 ? "wave" : "open" : "relax",
      { bend: clamp(raised * 3 - (d && time < 80 ? 0 : 1), -1, 1), ...(raised > .12 ? {} : { mirror: true }) });
  }

  const look = reduced ? [sent ? 0 : .7, sent ? 0 : d ? -.35 : .6] : waits > .5 ? eyes(u, life, around) : eyes(time, life, [[0, paper[0], paper[1]], [74.94, 0, 0], [76.96, paper[0], paper[1]], [77.7, 0, 0],
    [78.41, d ? .8 : .5, d ? -.1 : .9], [78.72, d ? .85 : .3, d ? -.75 : .95], [79.24, d ? .7 : .6, d ? -.4 : .8], [79.58, 0, 0], [83.3, .82, d ? .42 : .9], [84.3, 0, 0], [86.4, .78, d ? -.3 : .8], [87.2, 0, 0]]);
  return {
    ...rest, ...place, ...trunk, tilt, nod, brow: .25 + up * .8 + asks * .3 + clamp(sent, 0, 1) * .3, smile: Math.max(sent * .95, told * .7),
    gaze: reads && since < .56 ? [mix(d ? .95 : .8, d ? .62 : .3, unit530(since / .55)), d ? -.42 : .85] : reads ? [0, 0] : look as unknown as Vec,
    lids: Math.max(.05, reduced ? 0 : Math.max(waits > .5 ? Math.max(lid, blink(u, [2.08, 5.58]), reads ? blink(since, [.56]) : 0) : blink(time, [74.92, 76.94, 78.39, 79.56, 80.9, 83.28, 84.28, 86.38, 87.18]))),
    near, far,
    front: d && !reduced ? tread(time, 368, [[78.41, 78.58, 393], [79.12, 79.36, 368]], rig, 1, { lift: 10, heel: 18, toe: 8 }) : roll(28 + light * 4, light * 16, 1),
    back: d && !reduced ? tread(time, 288, [[78.58, 78.79, 350], [78.84, 79.1, 288]], rig, -1, { lift: 12, heel: 18, toe: 8 }) : roll(-31 - light * 4, light * 10, -1),
    shadow: .8,
  };
}

function drawn(shot: Film530Shot, format: Film530Format, motion: Film530Motion, heard: number): RigPose | null {
  const { time, reduced } = motion, word = stress(motion);
  switch (shot) {
    case "02": return time < 7.7 ? null : suspect(motion, format, word);
    case "03": return timekeeper(motion, format, word);
    case "08a": return underDesk(reduced ? { ...motion, time: 14.6 } : motion, word);
    case "08b": return truth(reduced ? { ...motion, time: time < 15.7 ? 15 : time < 17.5 ? 17.3 : time < 20 ? 18.4 : 21 } : motion, word);
    case "08c": return finder(motion, word);
    case "08d": return guard(motion, word);
    case "09": return witness(motion, word);
    case "10a": return carried(motion, word);
    case "10b": return morning(motion, format, word);
    case "11a": return guide(motion, format, word);
    case "11c": return teller(motion, format, word);
    case "12b": return verdict(motion, word);
    case "13": return push(motion, format, word);
    case "14": return host(motion, format, word, heard);
    default: return null;
  }
}

/** What he does at this moment. `heard` is the film second at which the viewer gave the last answer. */
export function pixelPose(shot: Film530Shot, format: Film530Format, motion: Film530Motion, heard = Infinity): RigPose | null {
  const pose = drawn(shot, format, motion, heard);
  if (!pose || motion.reduced) return pose && { ...pose, talk: 0 };
  // Nobody holds perfectly still. His feet and whatever he touches stay where they are, and the rest of him sways around them.
  const sway = alive(motion.time + motion.idle).sway * clamp(pose.shadow * 1.6, 0, 1);
  return { ...pose, hip: [pose.hip[0] + sway * 1.7, pose.hip[1]], lean: pose.lean + sway * .8, tilt: pose.tilt - sway * 1.2, talk: speech(motion) };
}
