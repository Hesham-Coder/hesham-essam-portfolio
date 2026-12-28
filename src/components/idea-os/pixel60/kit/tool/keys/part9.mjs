// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 9: the show. Locked.
const hold = { drawings: 120, loop: true }, legs = { back: ["roll", -30, 0], front: ["roll", 28, 0] }, hip = [118, 46, "fist", 1.5, 40];
const flat = (x, y, a, more = {}) => ({ x, y, kind: "flat", a, swung: true, ...more }), fist = (x, y, a, more = {}) => ({ x, y, kind: "fist", a, swung: true, ...more });
export const plans = {
  dust: { ...hold, drawings: 60, busy: true }, dizzy: { ...hold, things: ["stars", "tongue"], busy: true }, cool: { ...hold, things: ["lens"], crossed: true }, tune: { ...hold, close: 30, over: ["eyes"] },
  knock: { drawings: 60, from: "free", to: "free", guide: { y: -175 } },
  magic: { drawings: 120, from: "free", to: "free", things: ["tophat", "wand"] }, polish: { drawings: 214, things: ["cloth", "specs", "shine"], over: ["mouth", "eyes"] },
};
export const keySheet = {
  // Behind a ledge that comes up to his chin and sinks to his chest. The two knocks are heard at .35 and .7 of a second.
  knock: [
    ["looks over", 0, { hip: [2, 1], lean: 5, stretch: .99, nod: [0, 2], tilt: -1, gaze: [.6, 0], lids: 0, talk: 0, face: { seek: .7, joy: .3 }, near: hip, far: fist(90, -206, -64, { bend: 1 }), ...legs }],
    ["fist up", 13, { hip: [4, -5], lean: 7, stretch: 1.01, nod: [1, -1], tilt: -5, gaze: [.7, .2], lids: 0, talk: .1, face: { seek: .5, joy: .5 }, near: hip, far: fist(84, -240, -88, { bend: 1 }), ...legs }],
    ["knock", 21, { hip: [6, -2], lean: 10, stretch: .995, nod: [3, 4], tilt: 1, gaze: [.8, .5], lids: .25, talk: 0, face: { seek: .5, joy: .5 }, near: hip, far: fist(96, -190, -6, { bend: 1 }), ...legs }],
    ["fist up again", 32, { hip: [5, -5], lean: 7, stretch: 1.01, nod: [1, 0], tilt: -3, gaze: [.8, .3], lids: 0, talk: .1, face: { seek: .5, joy: .5 }, near: hip, far: fist(90, -228, -72, { bend: 1 }), ...legs }],
    ["knock again", 42, { hip: [6, -1], lean: 10, stretch: .995, nod: [3, 4], tilt: 2, gaze: [.8, .5], lids: .25, talk: 0, face: { seek: .5, joy: .5 }, near: hip, far: fist(98, -168, -4, { bend: 1 }), ...legs }],
    ["listens", 58, { hip: [5, -4], lean: 8, stretch: 1, nod: [1, 0], tilt: -8, gaze: [.9, -.2], lids: 0, talk: .2, face: { found: .5, joy: .5 }, near: hip, far: fist(98, -165, -2, { bend: 1 }), ...legs }],
  ],
  dust: [
    ["near hand brushes", 0, { hip: [-1, 2], lean: 7, stretch: .985, nod: [2, 3], tilt: 9, gaze: [.2, .8], lids: .3, talk: .5, face: { joy: 1 }, near: flat(-14, -140, 10, { front: true, bend: 1.2 }), far: flat(56, -108, 166, { front: true, bend: -1.2, mirror: true }), back: ["roll", -34, 0], front: ["roll", 32, 0] }],
    ["far hand brushes", 30, { hip: [2, 5], lean: 3, stretch: .98, nod: [1, 2], tilt: 4, gaze: [.4, .8], lids: .3, talk: .7, face: { joy: 1 }, near: flat(-18, -110, 20, { front: true, bend: 1.2 }), far: flat(54, -134, 172, { front: true, bend: -1.2, mirror: true }), back: ["roll", -34, 0], front: ["roll", 32, 0] }],
  ],
  dizzy: [
    ["falls back", 0, { hip: [-10, -8], lean: -14, stretch: 1.01, nod: [-3, 1], tilt: -5, gaze: [0, 0], lids: 0, talk: .7, dizzy: 1, face: { rueful: .4, gasp: .3, sad: .3 }, near: [172, 68, "open", .4], far: [-6, 68, "open", 0], back: ["roll", -14, 0], front: ["foot", 60, -34, -34] }],
    ["falls forward", 60, { hip: [10, -4], lean: 13, stretch: .99, nod: [3, 3], tilt: 11, gaze: [0, 0], lids: 0, talk: .5, dizzy: 1, face: { rueful: .4, gasp: .3, sad: .3 }, near: [206, 68, "open", -.3], far: [30, 66, "open", -.6], back: ["foot", -60, -30, 34], front: ["roll", 16, 0] }],
  ],
  cool: [
    ["crosses his arms", 0, { hip: [0, -9], lean: -3, stretch: 1, nod: [0, 0], tilt: -4, gaze: [0, 0], lids: 0, talk: .2, face: { proud: 1 }, near: flat(36, -146, -8, { front: true, bend: 1.2 }), far: flat(-24, -154, 188, { front: true, bend: -1.2 }), ...legs }],
    ["nods", 60, { hip: [3, -7], lean: 1, stretch: .995, nod: [2, 4], tilt: 6, gaze: [0, 0], lids: 0, talk: .3, face: { proud: 1 }, near: flat(38, -144, -8, { front: true, bend: 1.2 }), far: flat(-22, -152, 188, { front: true, bend: -1.2 }), ...legs }],
  ],
  tune: [
    ["finger on the rim", 0, { hip: [1, -9], lean: 0, stretch: 1, nod: [1, 0], tilt: -3, gaze: [.4, -.1], lids: .1, talk: 0, face: { proud: .4, seek: .6 }, near: hip, far: { x: 92, y: -196, kind: "point", a: -126, bend: 1.3, swung: true, front: true, grab: ["far rim", 1, 39, 45] }, ...legs }],
    ["pushes them up", 60, { hip: [-2, -10], lean: -3, stretch: 1.01, nod: [0, -2], tilt: -9, gaze: [.5, 0], lids: .3, talk: 0, face: { proud: .8, seek: .2 }, near: hip, far: { x: 90, y: -200, kind: "point", a: -130, bend: 1.3, swung: true, front: true, grab: ["far rim", 1, 38, 43] }, ...legs }],
  ],
  magic: [
    ["ready", 0, { hip: [0, -8], lean: -1, stretch: 1, nod: [0, 0], tilt: -2, gaze: [.5, .1], lids: 0, talk: .2, face: { proud: .7, joy: .3 }, near: [128, 62, "open", 1], far: fist(82, -150, -30, { bend: -1 }), wand: 58, spark: 0, back: ["roll", -36, 0], front: ["roll", 34, 0] }],
    ["winds up", 34, { hip: [-5, 0], lean: -6, stretch: .98, nod: [-1, 2], tilt: 5, gaze: [.6, -.4], lids: .3, talk: .1, face: { seek: .6, proud: .4 }, near: [110, 58, "open", 1], far: fist(66, -194, -80, { bend: 1 }), wand: -22, spark: .25, back: ["roll", -36, 0], front: ["roll", 34, 0] }],
    ["abracadabra", 58, { hip: [6, -11], lean: 5, stretch: 1.03, nod: [2, -2], tilt: -5, gaze: [.9, -.5], lids: 0, talk: 1, face: { joy: 1 }, near: [160, 70, "open", .5], far: fist(104, -200, -46, { bend: .4 }), wand: 34, spark: 1, back: ["roll", -36, 10], front: ["roll", 34, 0] }],
    ["ta-da", 86, { hip: [1, -9], lean: -3, stretch: 1.01, nod: [0, 0], tilt: 3, gaze: [.4, 0], lids: 0, talk: .9, face: { joy: .8, proud: .2 }, near: [168, 70, "open", .5], far: fist(92, -212, -64, { bend: .6 }), wand: 16, spark: .8, back: ["roll", -36, 0], front: ["roll", 34, 0] }],
  ],
  polish: [
    ["takes hold of them", 22, { hip: [0, -8], lean: 1, stretch: 1, nod: [1, 1], tilt: 4, gaze: [.4, .2], lids: .1, talk: 0, face: { seek: .7, plain: .3 }, near: fist(-40, -224, -40, { front: true, bend: 1, grab: ["near rim", 1, -16, 14] }), far: fist(92, -226, -140, { front: true, bend: 1, grab: ["far rim", 1, 20, 14] }), ...legs }],
    ["looks at them", 50, { hip: [-1, -8], lean: 2, stretch: 1, nod: [2, 1], tilt: 5, gaze: [.8, .5], lids: 0, talk: .7, face: { joy: 1 }, specs: [1, 76, -164, -8], near: fist(26, -146, -48, { front: true, bend: 1, grab: ["near rim", 1, -15, 17] }), far: fist(108, -140, -96, { front: true, bend: -1, grab: ["far rim", 1, 2, 30] }), ...legs }],
    ["takes his cloth", 72, { hip: [-3, -8], lean: -1, stretch: 1, nod: [1, 1], tilt: 3, gaze: [.2, .8], lids: .1, talk: .1, face: { seek: .4, fond: .6 }, specs: [1, 71, -160, -6], cloth: [12, -10, 0, 0], near: fist(-36, -112, 80, { front: true, bend: 1 }), far: fist(110, -136, -96, { front: true, bend: -1, grab: ["far rim", 1, 2, 30] }), ...legs }],
    ["wipes", 92, { hip: [1, -7], lean: 3, stretch: .99, nod: [2, 4], tilt: 9, gaze: [.6, .9], lids: .15, talk: 0, face: { read: .4, fond: .6 }, specs: [1, 74, -160, -10], cloth: [12, -10, 0, 1], near: fist(24, -144, -44, { front: true, bend: 1, grab: ["near rim", 1, -11, 12] }), far: fist(106, -138, -98, { front: true, bend: -1, grab: ["far rim", 1, 2, 30] }), ...legs }],
    ["puts it back", 121, { hip: [-3, -8], lean: 0, stretch: 1, nod: [1, 1], tilt: 4, gaze: [.8, .5], lids: 0, talk: .4, face: { found: .5, fond: .5 }, specs: [1, 71, -164, -8], cloth: [12, -10, 0, 0], near: fist(-36, -112, 80, { front: true, bend: 1 }), far: fist(110, -140, -96, { front: true, bend: -1, grab: ["far rim", 1, 2, 30] }), ...legs }],
    ["puts them on", 158, { hip: [0, -9], lean: 0, stretch: 1.005, nod: [1, 0], tilt: -2, gaze: [.4, 0], lids: .1, talk: .6, face: { joy: 1 }, near: fist(-42, -224, -40, { front: true, bend: 1, grab: ["near rim", 1, -16, 14] }), far: fist(90, -228, -140, { front: true, bend: 1, grab: ["far rim", 1, 20, 14] }), ...legs }],
    ["like new", 180, { hip: [0, 9], lean: 17, stretch: .99, nod: [4, 2], tilt: -2, gaze: [.9, -.1], lids: 0, talk: .8, shine: 1, face: { joy: 1 }, near: flat(-30, -92, 96, { front: true, bend: 1 }), far: flat(99, -234, -163, { front: true, bend: 1.3 }), ...legs }],
  ],
};
