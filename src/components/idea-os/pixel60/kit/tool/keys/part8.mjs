// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 8: tired. Locked.
const hold = { drawings: 120, loop: true }, seat = { back: ["foot", 6, 0, 0, 1], front: ["foot", 36, 0, 0, 1] };
const hug = (x, y, a) => ({ x, y, kind: "flat", a, bend: 1, swung: true, front: true }), under = (x, y) => ({ x, y, kind: "relax", bend: -1, swung: true });
export const plans = {
  snooze: { ...hold, things: ["pillow"], seated: true }, oneEye: { ...hold, things: ["pillow"], seated: true }, sleep: { ...hold, things: ["pillow", "zeds"], seated: true },
  stretch: { ...hold, seated: true }, night: { ...hold, things: ["nightcap"], over: ["mouth"] }, sit: { ...hold, floor: false, guide: { y: -64 }, seated: true, grips: { near: [-60, -75], far: [60, -75] } },
};
export const keySheet = {
  snooze: [
    ["breath out", 0, { hip: [-30, 62], lean: 13, stretch: .97, nod: [6, 8], tilt: 13, gaze: [0, .4], lids: 1, talk: 0, face: { fond: 1 }, near: hug(26, -92, -14), far: under(44, -96), pillow: [44, -112, -34, .62], ...seat }],
    ["breath in", 56, { hip: [-31, 60], lean: 10, stretch: 1.005, nod: [5, 5], tilt: 10, gaze: [0, .4], lids: 1, talk: 0, face: { fond: 1 }, near: hug(26, -96, -14), far: under(44, -100), pillow: [44, -117, -33, .62], ...seat }],
  ],
  oneEye: [
    ["one eye opens", 0, { hip: [-30, 62], lean: 12, stretch: .985, nod: [6, 6], tilt: 11, gaze: [.6, -.1], lids: 0, talk: 0, wink: 1, face: { proud: .6, fond: .4 }, near: hug(26, -93, -14), far: under(44, -97), pillow: [44, -113, -34, .62], ...seat }],
    ["looks around", 56, { hip: [-30, 61], lean: 10, stretch: .995, nod: [5, 4], tilt: 7, gaze: [-.6, -.1], lids: 0, talk: 0, wink: 1, face: { proud: .4, seek: .6 }, near: hug(26, -95, -14), far: under(44, -99), pillow: [44, -115, -34, .62], ...seat }],
  ],
  sleep: [
    ["breath out", 0, { hip: [-30, 63], lean: 16, stretch: .965, nod: [7, 9], tilt: 17, gaze: [0, .4], lids: 1, talk: 0, face: { fond: .8, sad: .2 }, near: hug(27, -86, -12), far: under(46, -94), pillow: [46, -108, -36, .62], ...seat }],
    ["breath in", 60, { hip: [-31, 60], lean: 11, stretch: 1.01, nod: [5, 5], tilt: 12, gaze: [0, .4], lids: 1, talk: .12, face: { fond: .8, sad: .2 }, near: hug(27, -92, -12), far: under(46, -100), pillow: [46, -116, -34, .62], ...seat }],
  ],
  stretch: [
    ["stretches", 0, { hip: [0, 66], lean: -4, stretch: 1.03, nod: [-1, -1], tilt: -8, gaze: [0, -.4], lids: 1, talk: 0, face: { gasp: .9, strain: .1 }, near: [214, 74, "fist", -.6], far: [-46, 72, "fist", .6], back: ["roll", -58, -52, -1], front: ["roll", 58, -52] }],
    ["lets go a little", 60, { hip: [1, 68], lean: 1, stretch: .99, nod: [0, 2], tilt: -2, gaze: [0, 0], lids: 1, talk: 0, face: { gasp: .6, fond: .4 }, near: [206, 68, "fist", -.6], far: [-36, 66, "fist", .6], back: ["roll", -58, -46, -1], front: ["roll", 58, -46] }],
  ],
  night: [
    ["yawns", 0, { hip: [-2, -7], lean: -7, stretch: 1.02, nod: [-1, 0], tilt: 2, gaze: [0, 0], lids: 1, talk: 0, face: { gasp: .85, sad: .15 }, near: { x: 0, y: -184, kind: "fist", bend: 1.4, a: -84, swung: true, front: true }, far: [-50, 73, "fist", .6], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["can hardly stand", 60, { hip: [3, -3], lean: 2, stretch: .985, nod: [2, 5], tilt: 11, gaze: [.1, .4], lids: .72, talk: 0, face: { sad: .8, fond: .2 }, near: { x: 4, y: -178, kind: "fist", bend: 1.4, a: -84, swung: true, front: true }, far: [-32, 66, "fist", .4], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  sit: [
    ["sits", 0, { hip: [0, 17], lean: -1, stretch: .985, nod: [0, 0], tilt: -2, gaze: [.4, 0], lids: 0, talk: .2, face: { fond: .6, joy: .4 }, near: { x: -60, y: -75, kind: "flat", a: 176, bend: 1, swung: true, front: true }, far: { x: 60, y: -75, kind: "flat", a: 4, bend: -1, swung: true, front: true }, back: ["foot", -32, -2, -30, -1], front: ["foot", 36, -6, 22, 1] }],
    ["swings his feet", 60, { hip: [1, 16], lean: 2, stretch: .992, nod: [1, -1], tilt: 5, gaze: [.6, -.3], lids: 0, talk: .3, face: { fond: .4, joy: .6 }, near: { x: -60, y: -75, kind: "flat", a: 176, bend: 1, swung: true, front: true }, far: { x: 60, y: -75, kind: "flat", a: 4, bend: -1, swung: true, front: true }, back: ["foot", -40, -10, -10, -1], front: ["foot", 40, 0, 38, 1] }],
  ],
};
