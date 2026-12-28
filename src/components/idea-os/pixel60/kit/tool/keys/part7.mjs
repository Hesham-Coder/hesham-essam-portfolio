// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 7: things in his hands. Locked.
const hold = { drawings: 120, loop: true }, legs = { back: ["roll", -30, 0], front: ["roll", 28, 0] };
export const plans = {
  tea: { ...hold, things: ["steam"] }, breakfast: { ...hold, things: ["steam"], over: ["mouth"] }, lunch: { ...hold, holds: "sandwich", over: ["mouth"] }, book: { ...hold, holds: "book" },
  photo: { ...hold, holds: "camera", things: ["flash"], flash: 60, over: ["mouth", "eyes"] }, heart: { ...hold, things: ["heart"] }, net: { ...hold, things: ["net"], reach: 56, busy: true, cell: [-190, -400, 500, 460] },
  ladder: { ...hold, lively: true, things: ["stool"], stool: 6, ground: { near: 46, far: 90 } },
};
const offer = (x, y, a, more = {}) => ({ x, y, kind: "offer", a, bend: 1, swung: true, ...more }), fist = (x, y, more = {}) => ({ x, y, kind: "fist", swung: true, ...more });
export const keySheet = {
  tea: [
    ["serves it", 0, { hip: [2, -9], lean: 1, stretch: 1, nod: [1, 0], tilt: -4, gaze: [.4, 0], lids: 0, talk: .6, face: { joy: .8, fond: .2 }, near: offer(0, -138, 12, { front: true }), far: { x: 92, y: -170, kind: "tea", a: 0, bend: 1, swung: true }, ...legs }],
    ["please, have some", 60, { hip: [7, -8], lean: 5, stretch: .995, nod: [3, 2], tilt: 3, gaze: [.6, .1], lids: 0, talk: .8, face: { joy: .6, fond: .4 }, near: offer(16, -146, -4, { front: true }), far: { x: 102, y: -166, kind: "tea", a: 0, bend: 1, swung: true }, back: ["roll", -30, 5], front: ["roll", 28, 0] }],
  ],
  breakfast: [
    ["good morning", 0, { hip: [0, -9], lean: -4, stretch: 1.005, nod: [0, 0], tilt: 2, gaze: [.4, 0], lids: .95, talk: .9, face: { joy: 1 }, near: { x: 12, y: -140, kind: "saucer", a: 0, bend: 1, swung: true, front: true }, far: { x: 94, y: -172, kind: "cup", a: 0, bend: 1, swung: true, front: true }, ...legs }],
    ["sips", 62, { hip: [1, -8], lean: 1, stretch: 1, nod: [2, 0], tilt: -7, gaze: [.3, .2], lids: .95, talk: 0, face: { fond: 1 }, near: { x: 8, y: -146, kind: "saucer", a: 0, bend: 1, swung: true, front: true }, far: { x: 72, y: -194, kind: "cup", a: -16, bend: 1, swung: true, front: true }, ...legs }],
  ],
  lunch: [
    ["bites", 0, { hip: [3, -8], lean: 3, stretch: 1, nod: [3, 2], tilt: 4, gaze: [.4, .3], lids: 0, talk: .9, face: { joy: 1 }, held: [52, -186, -4], ...legs }],
    ["chews", 50, { hip: [0, -9], lean: -2, stretch: 1.005, nod: [0, 0], tilt: -4, gaze: [.4, 0], lids: .95, talk: 0, face: { fond: 1 }, held: [54, -160, 2], ...legs }],
  ],
  book: [
    ["reads", 0, { hip: [0, -9], lean: 1, stretch: 1, nod: [2, 3], tilt: 6, gaze: [.1, .7], lids: .12, talk: 0, face: { read: .5, fond: .5 }, held: [40, -140, 0], ...legs }],
    ["a good part", 66, { hip: [-2, -10], lean: -2, stretch: 1.01, nod: [1, 0], tilt: 2, gaze: [.7, .5], lids: 0, talk: 0, face: { found: .7, fond: .3 }, held: [40, -146, -4], ...legs }],
  ],
  photo: [
    ["frames it", 0, { hip: [-2, 6], lean: 4, stretch: .985, nod: [3, 0], tilt: 4, gaze: [.6, 0], lids: 0, talk: .4, wink: 1, face: { joy: 1 }, held: [72, -196, 0], back: ["roll", -58, 0], front: ["roll", 50, 0] }],
    ["click", 60, { hip: [3, 9], lean: 7, stretch: .98, nod: [3, 1], tilt: 7, gaze: [.6, 0], lids: 0, talk: .7, wink: 1, face: { joy: 1 }, held: [78, -192, 3], back: ["roll", -58, 0], front: ["roll", 50, 0] }],
  ],
  heart: [
    ["for you", 0, { hip: [1, -7], lean: 1, stretch: 1, nod: [1, 0], tilt: -2, gaze: [.6, .1], lids: 0, talk: .4, face: { joy: .7, fond: .3 }, near: offer(40, -148, -4, { front: true }), far: offer(76, -156, -10, { front: true }), heart: [110, -216, 1.1, 0], back: ["roll", -40, 0], front: ["roll", 38, 0] }],
    ["it beats", 60, { hip: [5, -9], lean: 4, stretch: 1.01, nod: [2, 0], tilt: -6, gaze: [.6, 0], lids: 0, talk: .6, face: { joy: .8, fond: .2 }, near: offer(48, -154, -8, { front: true }), far: offer(82, -162, -14, { front: true }), heart: [116, -230, 1.22, 5], back: ["roll", -40, 4], front: ["roll", 38, 0] }],
  ],
  net: [
    ["ready", 0, { hip: [-8, 13], lean: 3, stretch: .98, nod: [3, 2], tilt: 6, gaze: [.9, -.2], lids: 0, talk: .6, wink: 1, face: { joy: .7, strain: .3 }, near: fist(-40, -124, { front: true, bend: 1, a: -20 }), far: fist(42, -156, { front: true, bend: -1, a: -30 }), sway: .1, back: ["roll", -66, 0], front: ["roll", 58, 0] }],
    ["swipes", 40, { hip: [8, 15], lean: 13, stretch: .985, nod: [4, 3], tilt: 2, gaze: [.9, .5], lids: 0, talk: .9, wink: 0, face: { joy: .4, strain: .6 }, near: fist(-14, -138, { front: true, bend: 1, a: 10 }), far: fist(66, -128, { front: true, bend: -1, a: 14 }), sway: -.3, back: ["roll", -66, 12], front: ["roll", 58, 0] }],
  ],
  // He stands on two steps: the near foot 46 units high, the far foot 90.
  ladder: [
    ["proud", 0, { hip: [4, -62], lean: -3, stretch: 1.01, nod: [0, -1], tilt: -5, gaze: [.6, -.1], lids: 0, talk: .4, face: { proud: .7, joy: .3 }, near: [118, 46, "fist", 1.5, 40], far: [62, 46, "fist", -1.5, 140], back: ["foot", -28, -46, 0], front: ["foot", 34, -90, 0] }],
    ["looks far away", 60, { hip: [7, -64], lean: 2, stretch: 1.02, nod: [2, -2], tilt: -10, gaze: [.9, -.4], lids: 0, talk: .5, face: { proud: .5, found: .5 }, near: [118, 46, "fist", 1.5, 40], far: { x: 84, y: -304, kind: "flat", bend: 1.4, a: -168, swung: true, front: true }, back: ["foot", -28, -46, 0], front: ["foot", 34, -90, 0] }],
  ],
};
