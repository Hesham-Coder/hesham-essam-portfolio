// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 5: the ball, and his exercise. Locked.
// The kit throws the ball: it leaves the place of the touch at drawing 0, rises, and comes back to it for the next one.
const loop = { loop: true, busy: true }, ball = (x, y, turns = 1) => ({ ...loop, drawings: 40, things: ["ball"], ball: { x, y, high: 108, turns } });
export const plans = {
  football: { ...ball(116, -116) }, kick: { ...ball(118, -168) }, knee: { ...ball(70, -150, -1), ball: { x: 70, y: -150, high: 92, turns: -1, out: 12 } }, header: { ...ball(34, -354, -1), drawings: 36, ball: { x: 34, y: -354, high: 74, turns: -1 } }, save: { ...ball(92, -226) },
  strike: { drawings: 40, busy: true, touch: { drawing: 16, x: 128, y: -43 } }, exercise: { ...loop, drawings: 60, lies: true, cell: [-230, -300, 460, 344], grips: { near: [58, -14], far: [92, -14] } },
};
const down = { x: 58, y: -14, kind: "flat", a: 8, bend: 1, swung: true, front: true, world: true }, off = { x: 92, y: -14, kind: "flat", a: 8, bend: -1, swung: true, world: true };
export const keySheet = {
  football: [
    ["touch", 0, { hip: [-6, -6], lean: -7, stretch: 1, nod: [1, 2], tilt: 9, gaze: [.7, .8], lids: .1, talk: .3, face: { joy: .5, watch: .5 }, near: [150, 64, "relax", 1], far: [66, 63, "relax", -1], back: ["roll", -16, 0, 1], front: ["foot", 88, -26, -30] }],
    ["ready again", 22, { hip: [2, -3], lean: 4, stretch: .985, nod: [2, 1], tilt: -6, gaze: [.9, -.1], lids: 0, talk: .2, face: { joy: .4, watch: .6 }, near: [118, 62, "relax", 1], far: [60, 62, "relax", -1], back: ["roll", -16, 0, 1], front: ["roll", 30, 0] }],
  ],
  kick: [
    ["touch", 0, { hip: [-10, -11], lean: -15, stretch: 1.02, nod: [2, 2], tilt: 12, gaze: [.9, .4], lids: 0, talk: .6, face: { joy: 1 }, near: [166, 68, "open", .6], far: [72, 62, "relax", -1], back: ["roll", -14, 14, 1], front: ["foot", 92, -66, -44] }],
    ["ready again", 20, { hip: [2, -2], lean: 7, stretch: .98, nod: [2, 1], tilt: -14, gaze: [.9, -.8], lids: 0, talk: .4, face: { joy: .5, watch: .5 }, near: [120, 62, "open", .8], far: [62, 62, "relax", -1], back: ["roll", -14, 0, 1], front: ["roll", 24, 12] }],
  ],
  knee: [
    ["touch", 0, { hip: [-10, -12], lean: -15, stretch: 1.02, nod: [2, 3], tilt: 16, gaze: [.8, .8], lids: .1, talk: .5, face: { joy: 1 }, near: [158, 66, "open", .8], far: [74, 60, "relax", -1], back: ["roll", -14, 12, 1], front: ["foot", 52, -62, 24] }],
    ["ready again", 20, { hip: [2, -3], lean: 5, stretch: .985, nod: [2, 0], tilt: -14, gaze: [.8, -.9], lids: 0, talk: .4, face: { joy: .5, watch: .5 }, near: [116, 62, "open", .8], far: [60, 62, "relax", -1], back: ["roll", -14, 0, 1], front: ["roll", 22, 8] }],
  ],
  header: [
    ["touch", 0, { hip: [4, -20], lean: 4, stretch: 1.045, nod: [4, -3], tilt: -5, gaze: [.5, -1], lids: .35, talk: 0, face: { strain: .7, joy: .3 }, near: [152, 66, "fist", 1], far: [28, 66, "fist", -1], back: ["roll", -30, 22], front: ["roll", 28, 18] }],
    ["sinks under it", 18, { hip: [0, 9], lean: 3, stretch: .96, nod: [2, 3], tilt: -9, gaze: [.5, -1], lids: 0, talk: .2, face: { watch: .8, joy: .2 }, near: [118, 60, "fist", 1], far: [62, 60, "fist", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  save: [
    ["touch", 0, { hip: [4, -14], lean: 6, stretch: 1.02, nod: [3, 0], tilt: -8, gaze: [.9, -.2], lids: 0, talk: .4, face: { found: .5, joy: .5 }, near: { x: 62, y: -174, kind: "offer", a: -18, bend: 1, front: true, swung: true }, far: { x: 90, y: -168, kind: "offer", a: -12, bend: -1, swung: true, front: true }, back: ["roll", -30, 10], front: ["roll", 30, 0] }],
    ["gives under it", 20, { hip: [0, 4], lean: 3, stretch: .975, nod: [2, 2], tilt: -14, gaze: [.9, -.9], lids: 0, talk: .3, face: { found: .7, joy: .3 }, near: { x: 52, y: -144, kind: "offer", a: -4, bend: 1, front: true, swung: true }, far: { x: 86, y: -140, kind: "offer", a: 0, bend: -1, swung: true, front: true }, back: ["roll", -30, 0], front: ["roll", 30, 0] }],
  ],
  strike: [
    ["swings back", 8, { hip: [-9, -5], lean: 12, stretch: .985, nod: [3, 2], tilt: 4, gaze: [.9, .9], lids: .15, talk: 0, face: { strain: .5, found: .5 }, near: [60, 60, "fist", 1], far: [128, 60, "fist", -1], back: ["roll", -30, 0], front: ["foot", -30, -30, 52] }],
    ["hits it", 16, { hip: [-4, -10], lean: -6, stretch: 1.02, nod: [3, 2], tilt: 8, gaze: [1, .6], lids: 0, talk: .4, face: { found: .6, joy: .4 }, near: [150, 64, "fist", 1], far: [30, 66, "fist", -1], back: ["roll", -30, 4], front: ["foot", 66, -10, -20] }],
    ["follows it", 22, { hip: [-6, -15], lean: -15, stretch: 1.03, nod: [3, 0], tilt: 6, gaze: [1, 0], lids: 0, talk: .7, face: { joy: 1 }, near: [186, 68, "open", .2], far: [-6, 68, "open", -.6], back: ["roll", -30, 14], front: ["foot", 86, -62, -46] }],
  ],
  // He lies along the floor: his whole body is turned about his toes (spin, pivot), and his hands stay where they are.
  exercise: [
    ["arms straight", 0, { toes: true, spin: 79.2, pivot: [-118, 0], hip: [-146, -22], lean: -4, stretch: 1.02, nod: [0, -3], tilt: -56, gaze: [.8, -.2], lids: 0, talk: .4, face: { joy: .6, strain: .4 }, near: down, far: off, back: ["foot", -148, 0, 0, 1], front: ["foot", -138, 0, 0, 1] }],
    ["down", 30, { toes: true, spin: 86, pivot: [-118, 0], hip: [-146, -22], lean: -2, stretch: .99, nod: [0, 3], tilt: -66, gaze: [.8, .2], lids: .55, talk: 0, face: { strain: 1 }, near: down, far: off, back: ["foot", -148, 0, 0, 1], front: ["foot", -138, 0, 0, 1] }],
  ],
};
