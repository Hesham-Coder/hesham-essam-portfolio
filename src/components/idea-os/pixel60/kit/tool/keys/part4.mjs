// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 4: on the windows and in the air. Locked.
const up = { lids: 0, talk: 0 };
export const plans = {
  climb: { drawings: 60, loop: true, floor: false, rise: 172, close: 22, guide: { x: 94 }, busy: true }, scramble: { drawings: 40, loop: true, floor: false, rise: 176, close: 21, guide: { x: 94 }, busy: true },
  hang: { drawings: 120, loop: true, floor: false, swings: true, guide: { y: -256 }, grips: { near: [-88, -248], far: [84, -248] } },
  balance: { drawings: 60, loop: true, guide: { y: 0 }, busy: true }, sneak: { drawings: 80, loop: true, stride: 104, busy: true },
  edge: { drawings: 120, loop: true, guide: { x: 88 }, grips: { near: [66, -153], far: [100, -216] } },
  fly: { drawings: 120, loop: true, floor: false, things: ["cape"] }, parachute: { drawings: 120, loop: true, floor: false, swings: true, things: ["canopy"], cell: [-230, -520, 460, 564] },
};
const fist = (x, y, more = {}) => ({ x, y, kind: "fist", swung: true, ...more });
export const keySheet = {
  climb: [
    ["far hand up", 0, { hip: [16, -24], lean: 8, stretch: 1.02, nod: [2, -2], tilt: -12, gaze: [.5, -.9], ...up, face: { found: .6, strain: .2 }, near: fist(62, -158, { front: true, bend: 1, a: -20 }), far: fist(82, -238, { bend: 1, a: -64 }), back: ["foot", 0, -4, 12, 1], front: ["foot", 60, -50, -14, 1] }],
    ["heaves", 15, { hip: [18, -31], lean: 10, stretch: .99, nod: [3, 1], tilt: -8, gaze: [.5, -.8], lids: .2, talk: 0, face: { found: .3, strain: .6 }, near: fist(76, -206, { front: true, bend: 1, a: -36 }), far: fist(82, -203, { bend: 1, a: -36 }), back: ["foot", 22, -26, 8, 1], front: ["foot", 50, -20, -8, 1] }],
    ["near hand up", 30, { hip: [16, -24], lean: 8, stretch: 1.02, nod: [2, -2], tilt: -12, gaze: [.5, -.9], ...up, face: { found: .6, strain: .2 }, near: fist(67, -224, { front: true, bend: 1, a: -60 }), far: fist(80, -160, { bend: 1, a: -16 }), back: ["foot", 54, -50, -14, 1], front: ["foot", 24, -4, 12, 1] }],
    ["heaves again", 45, { hip: [18, -31], lean: 10, stretch: .99, nod: [3, 1], tilt: -8, gaze: [.5, -.8], lids: .2, talk: 0, face: { found: .3, strain: .6 }, near: fist(67, -182, { front: true, bend: 1, a: -36 }), far: fist(88, -218, { bend: 1, a: -36 }), back: ["foot", 40, -20, -8, 1], front: ["foot", 36, -26, 8, 1] }],
  ],
  scramble: [
    ["far hand up", 0, { hip: [14, -26], lean: 13, stretch: 1.02, nod: [3, -2], tilt: -16, gaze: [.4, -1], lids: 0, talk: .5, face: { gasp: .4, strain: .6 }, near: fist(73, -170, { front: true, bend: 1, a: -14 }), far: fist(84, -230, { bend: 1, a: -64 }), back: ["foot", -34, -8, 40, 1], front: ["foot", 54, -58, -10, 1] }],
    ["near hand up", 20, { hip: [14, -26], lean: 13, stretch: 1.02, nod: [3, -2], tilt: -16, gaze: [.4, -1], lids: 0, talk: .5, face: { gasp: .4, strain: .6 }, near: fist(69, -216, { front: true, bend: 1, a: -60 }), far: fist(82, -156, { bend: 1, a: -12 }), back: ["foot", 48, -58, -10, 1], front: ["foot", -10, -8, 40, 1] }],
  ],
  hang: [
    ["swings back", 30, { hip: [-9, -18], lean: 5, stretch: 1.03, nod: [0, 1], tilt: -3, gaze: [.4, -.3], lids: 0, talk: .2, face: { fond: .5, joy: .3 }, near: fist(-88, -248, { bend: -.6, a: -96 }), far: fist(84, -248, { bend: .6, a: -84 }), back: ["foot", -46, -13, 34, 1], front: ["foot", -14, -20, 26, 1] }],
    ["swings forward", 90, { hip: [11, -20], lean: -6, stretch: 1.03, nod: [1, 0], tilt: 3, gaze: [.4, -.1], lids: 0, talk: .3, face: { fond: .3, joy: .6 }, near: fist(-88, -248, { bend: -.6, a: -96 }), far: fist(84, -248, { bend: .6, a: -84 }), back: ["foot", 34, -22, -16, 1], front: ["foot", 62, -34, -24, 1] }],
  ],
  balance: [
    ["tips forward", 15, { hip: [9, -12], lean: 12, stretch: 1, nod: [2, 0], tilt: -8, gaze: [.6, .5], lids: 0, talk: .2, face: { worry: .6, watch: .4 }, near: [206, 71, "open", -.6], far: [-34, 71, "open", .6], back: ["foot", -50, -26, 34, 1], front: ["roll", 6, 0] }],
    ["tips back", 45, { hip: [-8, -12], lean: -12, stretch: 1, nod: [-1, 0], tilt: 6, gaze: [.6, .3], lids: 0, talk: .2, face: { worry: .6, watch: .4 }, near: [168, 71, "open", .4], far: [4, 71, "open", -.4], back: ["roll", -8, 0, 1], front: ["foot", 50, -28, -22] }],
  ],
  sneak: [
    ["on his toes", 0, { hip: [6, 4], lean: 25, stretch: .98, nod: [7, 2], tilt: -20, gaze: [.9, 0], lids: .3, talk: 0, face: { seek: .8, proud: .2 }, near: { x: 22, y: -152, kind: "flat", a: 40, bend: 1, swung: true, front: true }, far: { x: 100, y: -146, kind: "flat", a: 30, bend: -1, swung: true }, back: ["foot", -27, 0, 34, 1], front: ["foot", 23, 0, 24, 1] }],
    ["high step", 20, { hip: [8, -7], lean: 20, stretch: 1.02, nod: [7, -2], tilt: -16, gaze: [.8, .1], lids: .25, talk: 0, face: { seek: .8, proud: .2 }, near: { x: 28, y: -172, kind: "flat", a: 52, bend: 1, swung: true, front: true }, far: { x: 100, y: -162, kind: "flat", a: 18, bend: -1, swung: true }, back: ["foot", 18, -46, 34, 1], front: ["foot", -3, 0, 20, 1] }],
    ["on his toes again", 40, { hip: [6, 4], lean: 25, stretch: .98, nod: [7, 2], tilt: -20, gaze: [.9, 0], lids: .3, talk: 0, face: { seek: .8, proud: .2 }, near: { x: 24, y: -146, kind: "flat", a: 32, bend: 1, swung: true, front: true }, far: { x: 98, y: -152, kind: "flat", a: 38, bend: -1, swung: true }, back: ["foot", 23, 0, 24, 1], front: ["foot", -27, 0, 34, 1] }],
  ],
  edge: [
    ["peeks", 0, { hip: [12, -6], lean: 14, stretch: 1.01, nod: [-8, 0], tilt: -6, gaze: [.9, 0], lids: 0, talk: .3, face: { found: .6, joy: .4 }, near: fist(66, -153, { front: true, bend: 1, a: -8 }), far: fist(100, -216, { bend: 1, a: -14 }), back: ["roll", -42, 0], front: ["roll", 36, 0] }],
    ["leans out", 56, { hip: [17, -4], lean: 19, stretch: 1.02, nod: [-6, 1], tilt: -3, gaze: [1, -.1], lids: 0, talk: .7, face: { found: .3, joy: .7 }, near: fist(66, -153, { front: true, bend: 1, a: -8 }), far: fist(100, -216, { bend: 1, a: -14 }), back: ["roll", -42, 14], front: ["roll", 36, 0] }],
  ],
  fly: [
    ["glides", 0, { hip: [-22, -66], lean: 46, stretch: 1.03, nod: [4, -4], tilt: -46, gaze: [.6, -.2], lids: 0, talk: .7, wink: 0, face: { joy: 1 }, near: [112, 56, "fist", 1], far: [-26, 72, "fist", 1], back: ["foot", -88, -62, 56, 1], front: ["foot", -66, -52, 50, 1] }],
    ["climbs", 60, { hip: [-18, -80], lean: 38, stretch: 1.05, nod: [4, -5], tilt: -40, gaze: [.6, -.5], lids: 0, talk: .9, wink: 1, face: { joy: 1 }, near: [106, 58, "fist", 1], far: [-38, 74, "fist", 1], back: ["foot", -78, -68, 62, 1], front: ["foot", -60, -56, 56, 1] }],
  ],
  parachute: [
    ["sways back", 30, { hip: [-8, -34], lean: -6, stretch: .98, nod: [0, 1], tilt: -4, gaze: [.3, .5], lids: 0, talk: .6, face: { joy: 1 }, near: fist(-88, -222, { bend: -.6, a: -80 }), far: fist(76, -226, { bend: .6, a: -100 }), back: ["foot", 14, -66, -26, 1], front: ["foot", 62, -84, -30, 1] }],
    ["sways forward", 90, { hip: [8, -36], lean: 6, stretch: .98, nod: [1, 0], tilt: 4, gaze: [.6, .3], lids: 0, talk: .8, face: { joy: 1 }, near: fist(-82, -230, { bend: -.6, a: -80 }), far: fist(84, -222, { bend: .6, a: -100 }), back: ["foot", 34, -74, -30, 1], front: ["foot", 80, -78, -22, 1] }],
  ],
};
