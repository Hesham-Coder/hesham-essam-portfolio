// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// The key poses. Locked: they are the acting, and every move has to pass through them.
// Read them for their numbers; between them, the motion is yours. The first eight are here, the others in keys/part3.mjs and on.
//
//   near, far:   [angle, reach, kind, bend, angle of the palm]  the numbers arm() takes in motion.mjs
//                or { x, y, kind, … }                           a hand that rests on something, at that place
//   back, front: ["roll", x, lift]     a planted foot, with its heel (or below 0, its toes) up by that many degrees
//                ["foot", x, y, angle] a foot in the air
//                a last 1 or -1 turns the shoe: 1 points forwards, -1 backwards
// "back" is the near foot and points backwards, "front" is the far foot and points forwards.
import { arm, foot, roll } from "./motion.mjs";
import * as part3 from "./keys/part3.mjs";
import * as part4 from "./keys/part4.mjs";
import * as part5 from "./keys/part5.mjs";
import * as part6 from "./keys/part6.mjs";
import * as part7 from "./keys/part7.mjs";
import * as part8 from "./keys/part8.mjs";
import * as part9 from "./keys/part9.mjs";


export const keySheet = {
  cheer: [
    ["gather", 10, { hip: [-5, 15], lean: 12, stretch: .95, nod: [3, 4], tilt: 3, gaze: [.55, -.75], lids: .25, talk: .1, face: { joy: .5 }, near: [80, 47, "fist", 1], far: [102, 45, "fist", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["top", 30, { hip: [-2, -71], lean: -7, stretch: 1, nod: [0, -4], tilt: -6, gaze: [.4, -.45], lids: 0, talk: 1, face: { joy: 1 }, near: [226, 72, "fist", -.9], far: [-59, 71, "fist", 1], back: ["foot", -72, -66, 20], front: ["foot", 72, -74, -26] }],
    ["sink", 50, { hip: [2, 13], lean: 7.6, stretch: .95, nod: [1, 4], tilt: 5, gaze: [.4, .2], lids: .3, talk: .45, face: { joy: .8 }, near: [146, 60, "fist", 1], far: [4, 60, "fist", -.6], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  five: [
    ["wind-up", 14, { hip: [-9, 4], lean: -9, stretch: .97, nod: [-1, 2], tilt: 3, gaze: [.75, -.35], lids: .08, talk: .15, face: { found: .7, joy: .3 }, near: [74, 50, "relax", 1], far: [-108, 46, "wave", 1, -96], back: ["roll", -30, 0], front: ["roll", 28, -9] }],
    ["clap", 21, { hip: [9, -17], lean: 11, stretch: 1.04, nod: [3, -1], tilt: -5, gaze: [.9, -.5], lids: 0, talk: .8, face: { joy: 1 }, near: [152, 65, "open", 1], far: [-44, 71, "wave", .5, -62], back: ["roll", -30, 24], front: ["roll", 28, 0] }],
    ["recoil", 30, { hip: [-5, -3], lean: -6, stretch: .985, nod: [-2, 2], tilt: 2, gaze: [.7, -.2], lids: .2, talk: .6, face: { joy: 1 }, near: [122, 63, "open", 1], far: [-74, 58, "wave", .8, -86], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  wake: [
    ["asleep", 0, { hip: [3, 6], lean: 11, stretch: .97, nod: [4, 9], tilt: 13, gaze: [.1, .5], lids: 1, talk: 0, face: { sad: .5 }, near: [92, 62, "relax", 1], far: [84, 62, "relax", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["startle", 23, { hip: [-6, -41], lean: -9, stretch: 1.03, nod: [-3, -4], tilt: -7, gaze: [.3, -.2], lids: 0, talk: 0, face: { gasp: 1 }, near: [206, 66, "open", -.4], far: [-34, 66, "wave", .5], back: ["foot", -42, -24, 14], front: ["foot", 42, -28, -14] }],
    ["sink", 37, { hip: [3, 12], lean: 8, stretch: .955, nod: [2, 5], tilt: 5, gaze: [.4, 0], lids: .1, talk: 0, face: { watch: 1 }, near: [146, 60, "open", 1], far: [34, 60, "open", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  up: [
    ["gather", 12, { hip: [-6, 14], lean: 10, stretch: .955, nod: [1, 3], tilt: -4, gaze: [.6, -.95], lids: .12, talk: 0, face: { found: .6, strain: .4 }, near: [140, 58, "fist", 1], far: [98, 52, "relax", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["reach", 27, { hip: [5, -20], lean: 7, stretch: 1.06, nod: [3, -3], tilt: -11, gaze: [.6, -1], lids: 0, talk: .7, face: { joy: 1 }, near: [58, 46, "fist", 1], far: [-68, 73, "wave", .5, -80], back: ["roll", -30, 32], front: ["roll", 28, 26] }],
  ],
  dance: [
    ["heel out", 8, { hip: [-13, 6], lean: -9, stretch: .965, nod: [-2, 3], tilt: 7, gaze: [.6, 0], lids: .15, talk: .5, face: { joy: 1 }, near: [52, 46, "fist", 1], far: [-14, 70, "open", -.4], back: ["roll", -30, 0], front: ["roll", 60, -20] }],
    ["up", 23, { hip: [2, -24], lean: 0, stretch: 1.04, nod: [0, -2], tilt: 0, gaze: [.4, -.2], lids: 0, talk: .8, face: { joy: 1 }, near: [150, 62, "fist", .6], far: [40, 56, "open", -1], back: ["roll", -30, 26], front: ["roll", 28, 16] }],
    ["heel back", 38, { hip: [15, 5], lean: 10, stretch: .965, nod: [2, 3], tilt: -8, gaze: [.2, 0], lids: .15, talk: .5, face: { joy: 1 }, near: [214, 69, "open", -.6], far: [96, 46, "fist", -1], back: ["foot", -56, -38, -44], front: ["roll", 28, 0] }],
    ["up again", 53, { hip: [0, -23], lean: 0, stretch: 1.04, nod: [0, -2], tilt: 1, gaze: [.4, -.2], lids: 0, talk: .8, face: { joy: 1 }, near: [120, 58, "fist", 1], far: [36, 60, "fist", -1], back: ["roll", -30, 18], front: ["foot", 40, -14, 6] }],
  ],
  push: [
    ["lean in", 6, { hip: [3, 1], lean: 21, stretch: .985, nod: [0, 1], tilt: -14, gaze: [.95, 0], lids: .08, talk: .1, face: { found: .5, strain: .3 }, near: { x: 70, y: -138, kind: "open", a: -58, bend: 1, front: true, swung: true }, far: { x: 77, y: -188, kind: "open", a: -60, bend: -1, swung: true }, back: ["roll", -44, 12], front: ["roll", 30, 0] }],
    ["strain", 25, { hip: [0, 13], lean: 25, stretch: .965, nod: [0, 6], tilt: -13, gaze: [.9, .1], lids: .5, talk: 0, face: { strain: 1 }, near: { x: 70, y: -138, kind: "open", a: -58, bend: 1, front: true, swung: true }, far: { x: 77, y: -188, kind: "open", a: -60, bend: -1, swung: true }, back: ["roll", -44, 20], front: ["roll", 30, 0] }],
    ["it gives", 38, { hip: [10, -2], lean: 22, stretch: 1.01, nod: [0, 0], tilt: -14, gaze: [.95, -.1], lids: .08, talk: .4, face: { found: 1 }, near: { x: 78, y: -138, kind: "open", a: -56, bend: 1, front: true, swung: true }, far: { x: 85, y: -188, kind: "open", a: -58, bend: -1, swung: true }, back: ["roll", -44, 30], front: ["roll", 30, 0] }],
  ],
  leap: [
    ["gather", 11, { hip: [-8, 15], lean: 17, stretch: .95, nod: [3, 4], tilt: -3, gaze: [.9, -.3], lids: .18, talk: 0, face: { strain: .4, found: .6 }, near: [160, 62, "fist", 1], far: [132, 56, "fist", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["push off", 20, { hip: [14, -19], lean: 15, stretch: 1.04, nod: [3, 1], tilt: -7, gaze: [.9, -.6], lids: 0, talk: .5, face: { found: 1 }, near: [62, 64, "fist", 1], far: [6, 68, "fist", -.6], back: ["roll", -30, 30], front: ["roll", 28, 26] }],
    ["glide", 38, { hip: [6, -27], lean: 8, stretch: 1, nod: [2, -4], tilt: -7, gaze: [.8, .1], lids: 0, talk: .9, face: { joy: 1 }, near: [212, 68, "open", -.4], far: [-30, 70, "open", .3], back: ["foot", -66, -26, -34], front: ["foot", 70, -32, -14] }],
    ["reach for the floor", 57, { hip: [0, -21], lean: 3, stretch: 1.03, nod: [1, -1], tilt: 1, gaze: [.7, .8], lids: 0, talk: .1, face: { watch: 1 }, near: [198, 68, "open", 0], far: [-10, 70, "open", 0], back: ["foot", -32, -3, -10], front: ["foot", 34, -4, -12] }],
  ],
  land: [
    ["touch", 0, { hip: [0, -21], lean: 3, stretch: 1.03, nod: [1, -1], tilt: 1, gaze: [.7, .8], lids: 0, talk: .1, face: { watch: 1 }, near: [198, 68, "open", 0], far: [-10, 70, "open", 0], back: ["foot", -32, -3, -10], front: ["foot", 34, -4, -12] }],
    ["sink", 11, { hip: [6, 21], lean: 19, stretch: .95, nod: [4, 7], tilt: 5, gaze: [.6, .2], lids: .4, talk: 0, face: { strain: .7 }, near: [128, 62, "open", 1], far: [36, 60, "open", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["rise", 34, { hip: [0, -13], lean: -2, stretch: 1.01, nod: [0, -1], tilt: -3, gaze: [.3, 0], lids: 0, talk: 0, face: { proud: .8 }, near: [112, 62, "relax", 1], far: [66, 62, "relax", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
};

const parts = [part3, part4, part5, part6, part7, part8, part9];
for (const part of parts) Object.assign(keySheet, part.keySheet);
/** What the kit knows about each move besides its key poses. */
export const plans = Object.assign({ cheer: { drawings: 60 }, five: { drawings: 60 }, wake: { drawings: 60, from: "free" }, up: { drawings: 60 }, dance: { drawings: 60, loop: true, busy: true }, push: { drawings: 60, loop: true, busy: true }, leap: { drawings: 60, to: "free" }, land: { drawings: 60, from: "free" } }, ...parts.map((part) => part.plans));

function build(key) {
  const held = (side) => Array.isArray(key[side])
    ? arm(key, side, key[side][0], key[side][1], key[side][2], { bend: key[side][3], ...(key[side][4] === undefined ? {} : { a: key[side][4] }), ...(side === "far" && key[side][2] === "relax" ? { mirror: true } : {}) })
    : key[side];
  const sole = ([how, x, p, q, way], dir) => (how === "roll" ? roll(x, p, q ?? dir) : foot(x, p, q, way ?? dir));
  return { ...key, ...(key.held ? {} : { near: held("near"), far: held("far") }), back: sole(key.back, -1), front: sole(key.front, 1) };
}
/** The same poses, built: what the check compares with, and what the reference pictures show. */
export const keyPoses = Object.fromEntries(Object.entries(keySheet).map(([move, list]) => [move, list.map(([name, drawing, key]) => [name, drawing, build(key)])]));
