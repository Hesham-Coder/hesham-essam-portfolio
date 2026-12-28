// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 6: manners and surprises. Locked.
const hold = { drawings: 120, loop: true };
export const plans = {
  wink: { drawings: 60 }, cap: { drawings: 120, things: ["cap"], from: "free", to: "free" }, peek: hold, point: { ...hold, things: ["arrow"], cell: [-230, -500, 460, 564] },
  think: hold, shy: { ...hold, things: ["blush"], over: ["mouth"] }, startled: { ...hold, drawings: 60, busy: true }, surrender: { ...hold, busy: true }, suspicious: hold,
};
const hip = [118, 46, "fist", 1.5, 40], legs = { back: ["roll", -30, 0], front: ["roll", 28, 0] }, still = { lids: 0, talk: 0 };
export const keySheet = {
  wink: [
    ["draws it back", 16, { hip: [-6, -4], lean: -7, stretch: .985, nod: [-1, 1], tilt: 2, gaze: [.7, 0], lids: 0, talk: .1, wink: 0, face: { found: .6, proud: .4 }, near: [112, 60, "relax", 1], far: [64, 44, "point", -1, -34], ...legs }],
    ["winks", 28, { hip: [7, -11], lean: 7, stretch: 1.02, nod: [4, -1], tilt: 9, gaze: [.6, 0], lids: 0, talk: .4, wink: 1, face: { joy: .8, proud: .2 }, near: [138, 58, "relax", 1], far: [-10, 69, "point", -.3, -14], back: ["roll", -30, 8], front: ["roll", 28, 0] }],
  ],
  cap: [
    ["hands on his hips", 0, { hip: [0, -9], lean: -2, stretch: 1, nod: [0, 0], tilt: -2, gaze: [.4, 0], ...still, face: { proud: .8 }, near: hip, far: [62, 46, "fist", -1.5, 140], cap: [0, 0, 0], ...legs }],
    ["takes the brim", 32, { hip: [3, -8], lean: 2, stretch: 1.005, nod: [1, 0], tilt: 2, gaze: [.6, -.7], ...still, face: { proud: .6, fond: .4 }, near: hip, far: { x: 84, y: -262, kind: "fist", bend: 1, a: -104, swung: true, front: true, grab: ["brim", 1, 5, 23] }, cap: [0, 0, 0], ...legs }],
    ["bows with it", 56, { hip: [6, -4], lean: 11, stretch: .985, nod: [5, 5], tilt: 12, gaze: [.4, .3], lids: .6, talk: .1, face: { fond: 1 }, near: hip, far: { x: 112, y: -226, kind: "fist", bend: 1, a: -92, swung: true, front: true, grab: ["brim", 1, 5, 23] }, cap: [8, 4, 13], ...legs }],
  ],
  peek: [
    ["victory", 0, { hip: [4, 0], lean: -6, stretch: .99, nod: [2, 0], tilt: 9, gaze: [.6, -.1], lids: 0, talk: .7, wink: 1, face: { joy: 1 }, near: [120, 46, "fist", 1.5, 40], far: [-36, 66, "victory", .6, -72], back: ["roll", -52, 0], front: ["roll", 48, 0] }],
    ["bounces", 60, { hip: [7, -7], lean: -9, stretch: 1.02, nod: [2, -2], tilt: 13, gaze: [.6, -.1], lids: 0, talk: .9, wink: 1, face: { joy: 1 }, near: [124, 47, "fist", 1.5, 40], far: [-44, 70, "victory", .6, -82], back: ["roll", -52, 6], front: ["roll", 48, 0] }],
  ],
  point: [
    ["holds it up", 0, { hip: [0, 6], lean: 0, stretch: .99, nod: [1, 5], tilt: 3, gaze: [.9, -.1], lids: 0, talk: .7, face: { joy: 1 }, near: { x: -72, y: -254, kind: "fist", bend: -1, a: -96, swung: true, front: true }, far: { x: 69, y: -254, kind: "fist", bend: 1, a: -84, swung: true }, back: ["roll", -48, 0], front: ["roll", 46, 0] }],
    ["thrusts it", 30, { hip: [10, -4], lean: 5, stretch: 1.02, nod: [3, 0], tilt: 1, gaze: [1, -.1], lids: 0, talk: .9, face: { joy: 1 }, near: { x: -50, y: -270, kind: "fist", bend: -1, a: -90, swung: true, front: true }, far: { x: 92, y: -262, kind: "fist", bend: 1, a: -76, swung: true }, back: ["roll", -48, 10], front: ["roll", 46, 0] }],
  ],
  think: [
    ["hand on his chin", 0, { hip: [2, -9], lean: 2, stretch: 1, nod: [2, 1], tilt: 4, gaze: [.5, -.8], lids: .08, talk: 0, face: { seek: .5, read: .5 }, near: hip, far: { x: 58, y: -178, kind: "fist", bend: 1.3, a: -112, swung: true, front: true }, ...legs }],
    ["looks it over", 60, { hip: [-3, -9], lean: -3, stretch: 1.01, nod: [0, 0], tilt: -6, gaze: [-.5, -.9], lids: 0, talk: 0, face: { seek: .2, found: .8 }, near: hip, far: { x: 52, y: -184, kind: "fist", bend: 1.3, a: -116, swung: true, front: true }, ...legs }],
  ],
  shy: [
    ["hides", 0, { hip: [0, -4], lean: 4, stretch: .985, nod: [2, 4], tilt: 9, gaze: [.7, -.2], lids: .1, talk: 0, face: { kind: .7, warm: .3 }, near: { x: 12, y: -186, kind: "flat", bend: 1.6, a: -78, swung: true, front: true }, far: { x: 58, y: -188, kind: "flat", bend: 1.6, a: -104, mirror: true, swung: true, front: true }, back: ["roll", -14, 4], front: ["roll", 14, 4] }],
    ["peeks over them", 60, { hip: [-3, -7], lean: 0, stretch: 1.005, nod: [1, 0], tilt: 4, gaze: [.9, -.1], lids: 0, talk: 0, face: { kind: .4, fond: .6 }, near: { x: 8, y: -180, kind: "flat", bend: 1.6, a: -76, swung: true, front: true }, far: { x: 54, y: -182, kind: "flat", bend: 1.6, a: -106, mirror: true, swung: true, front: true }, back: ["roll", -14, 0], front: ["roll", 14, 0] }],
  ],
  startled: [
    ["throws himself back", 0, { hip: [-2, -10], lean: -13, stretch: 1.03, nod: [-3, -2], tilt: -4, gaze: [.8, .1], lids: 0, talk: 0, face: { gasp: 1 }, near: [196, 62, "open", 0], far: [-44, 68, "wave", .8, -66], back: ["foot", -58, -30, 40, -1], front: ["roll", 14, 0] }],
    ["shakes", 30, { hip: [1, -6], lean: -9, stretch: 1.01, nod: [-2, 0], tilt: -1, gaze: [.8, .1], lids: 0, talk: 0, face: { gasp: 1 }, near: [208, 63, "open", 0], far: [-36, 67, "wave", .8, -56], back: ["foot", -52, -20, 32, -1], front: ["roll", 14, 0] }],
  ],
  surrender: [
    ["hands up", 0, { hip: [0, -6], lean: -3, stretch: 1.02, nod: [0, 0], tilt: 5, gaze: [.4, 0], lids: .95, talk: .8, face: { joy: 1 }, near: [212, 73, "open", -.6, -142], far: [-46, 71, "wave", .6, -46], back: ["roll", -50, 0], front: ["roll", 48, 0] }],
    ["shakes them", 30, { hip: [5, -3], lean: 3, stretch: 1, nod: [1, 2], tilt: -3, gaze: [.4, 0], lids: .95, talk: 1, face: { joy: 1 }, near: [220, 73, "open", -.6, -126], far: [-38, 71, "wave", .6, -32], back: ["roll", -50, 0], front: ["roll", 48, 0] }],
  ],
  // He walks away from us, to the left, and keeps his eyes on it.
  suspicious: [
    ["freezes", 0, { hip: [-2, 0], lean: -10, stretch: .99, nod: [2, 1], tilt: 8, gaze: [.9, 0], lids: .3, talk: 0, face: { seek: 1 }, near: [150, 62, "relax", 1], far: [54, 60, "flat", -1, 34], back: ["roll", -54, 0, -1], front: ["roll", 30, 26, -1] }],
    ["looks again", 60, { hip: [-6, 2], lean: -14, stretch: .985, nod: [3, 2], tilt: 13, gaze: [1, .15], lids: .5, talk: 0, face: { seek: 1 }, near: [156, 62, "relax", 1], far: [48, 61, "flat", -1, 28], back: ["roll", -54, 0, -1], front: ["roll", 30, 32, -1] }],
  ],
};
