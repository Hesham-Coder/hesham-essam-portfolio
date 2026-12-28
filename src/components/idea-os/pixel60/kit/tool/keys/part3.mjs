// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Part 3: the ones he lives in. Standing, watching, talking, walking, running, waving. Locked.
export const plans = {
  still: { drawings: 120, loop: true, site: "eyes and mouth" }, watch: { drawings: 120, loop: true, site: "eyes and mouth" }, talk: { drawings: 120, loop: true, site: "eyes and mouth" },
  walk: { drawings: 60, loop: true, stride: 146, busy: true }, run: { drawings: 36, loop: true, stride: 196, busy: true }, wave: { drawings: 60, loop: true, busy: true },
};
export const keySheet = {
  still: [
    ["breath out", 0, { hip: [0, -9], lean: 0, stretch: 1, nod: [0, 0], tilt: 0, gaze: [0, 0], lids: 0, talk: 0, face: { plain: 1 }, near: { x: -58, y: -106, kind: "relax" }, far: { x: 56, y: -108, kind: "relax", mirror: true }, back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["breath in", 54, { hip: [2, -10.5], lean: -1.4, stretch: 1.014, nod: [0, -1.6], tilt: -1.6, gaze: [0, 0], lids: 0, talk: 0, face: { plain: 1 }, near: { x: -61, y: -108.5, kind: "relax" }, far: { x: 60, y: -110.5, kind: "relax", mirror: true }, back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  watch: [
    ["looks", 0, { hip: [3, -9], lean: 3.5, stretch: 1.005, nod: [2, -1], tilt: -5, gaze: [0, 0], lids: 0, talk: 0, face: { watch: .7 }, near: [122, 60, "relax", 1], far: [66, 62, "relax", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["leans closer", 54, { hip: [7, -8], lean: 6, stretch: 1.01, nod: [4, -1], tilt: -8, gaze: [0, 0], lids: 0, talk: 0, face: { watch: .8, found: .2 }, near: [128, 59, "relax", 1], far: [62, 61, "relax", -1], back: ["roll", -30, 4], front: ["roll", 28, 0] }],
  ],
  talk: [
    ["open hand", 0, { hip: [2, -8], lean: 2, stretch: 1, nod: [1, 0], tilt: -2, gaze: [0, 0], lids: 0, talk: 0, face: { fond: .7 }, near: [112, 62, "relax", 1], far: [34, 58, "offer", -1, -14], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
    ["makes his point", 40, { hip: [6, -10], lean: 5, stretch: 1.01, nod: [3, 2], tilt: 3, gaze: [0, 0], lids: 0, talk: 0, face: { fond: .7, found: .3 }, near: [122, 60, "relax", 1], far: [4, 62, "offer", -.6, -26], back: ["roll", -30, 3], front: ["roll", 28, 0] }],
    ["draws it back", 84, { hip: [-3, -8], lean: -2, stretch: 1.004, nod: [-1, -1], tilt: -6, gaze: [0, 0], lids: 0, talk: 0, face: { fond: .8 }, near: [106, 62, "relax", 1], far: [46, 52, "offer", -1, -4], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
  // The walk and the run go on the spot: the website moves him by the stride. A planted foot goes back by stride / drawings each drawing.
  walk: [
    ["near heel lands", 0, { hip: [-.6, -7.2], lean: 4, stretch: .998, nod: [1.5, -2], tilt: 0, gaze: [.4, 0], lids: 0, talk: 0, face: { plain: .4, fond: .6 }, near: [113, 66, "relax", 1], far: [47, 63, "relax", -1], back: ["foot", 29.4, 0, -22, 1], front: ["foot", -8.1, 0, 26, 1] }],
    ["weight goes down", 7, { hip: [-.5, -5.6], lean: 5.5, stretch: .994, nod: [1.5, .4], tilt: 2, gaze: [.4, 0], lids: 0, talk: 0, face: { plain: .4, fond: .6 }, near: [110, 66, "relax", 1], far: [50, 62, "relax", -1], back: ["foot", 28.8, 0, 1, 1], front: ["foot", -5.1, -3.8, 53, 1] }],
    ["feet pass", 15, { hip: [.6, -10.6], lean: 4.3, stretch: 1.002, nod: [1.5, 2], tilt: 2, gaze: [.4, 0], lids: 0, talk: 0, face: { plain: .4, fond: .6 }, near: [89, 66, "relax", 1], far: [71, 62, "relax", -1], back: ["foot", 6.6, 0, -2, 1], front: ["foot", -12.9, -19, 50, 1] }],
    ["highest", 23, { hip: [.4, -11.9], lean: 2.9, stretch: 1.005, nod: [1.5, -.6], tilt: -1, gaze: [.4, 0], lids: 0, talk: 0, face: { plain: .4, fond: .6 }, near: [62, 64, "relax", 1], far: [99, 58, "relax", -1], back: ["foot", -8.2, 0, 4, 1], front: ["foot", 47.1, -13.2, -7.5, 1] }],
    ["far heel lands", 30, { hip: [-.6, -7.2], lean: 4, stretch: .998, nod: [1.5, -2], tilt: 0, gaze: [.4, 0], lids: 0, talk: 0, face: { plain: .4, fond: .6 }, near: [47, 63, "relax", 1], far: [113, 62, "relax", -1], back: ["foot", -8.1, 0, 26, 1], front: ["foot", 29.4, 0, -22, 1] }],
    ["feet pass again", 45, { hip: [.6, -10.6], lean: 4.3, stretch: 1.002, nod: [1.5, 2], tilt: 2, gaze: [.4, 0], lids: 0, talk: 0, face: { plain: .4, fond: .6 }, near: [71, 63, "relax", 1], far: [89, 61, "relax", -1], back: ["foot", -12.9, -19, 50, 1], front: ["foot", 6.6, 0, -2, 1] }],
  ],
  run: [
    ["near foot lands", 0, { hip: [.5, -8.8], lean: 12, stretch: 1.004, nod: [5, -3], tilt: 0, gaze: [.6, 0], lids: 0, talk: .3, face: { joy: .6 }, near: [108, 49, "fist", 1], far: [18, 46, "fist", -1, -28], back: ["foot", 22.2, 0, -7, 1], front: ["foot", -53, -56, 88, 1] }],
    ["sinks on it", 4, { hip: [-1.4, -2], lean: 15, stretch: .981, nod: [5, -3], tilt: 2, gaze: [.6, 0], lids: 0, talk: .3, face: { joy: .6 }, near: [100, 49, "fist", 1], far: [25, 46, "fist", -1, -24], back: ["foot", 5.4, 0, 0, 1], front: ["foot", -20, -50, 82, 1] }],
    ["pushes off", 9, { hip: [-.5, -8], lean: 15.8, stretch: .996, nod: [5, 1], tilt: 4, gaze: [.6, 0], lids: 0, talk: .4, face: { joy: .6 }, near: [68, 48, "fist", 1], far: [58, 47, "fist", -1, 12], back: ["foot", -6, 0, 21, 1], front: ["foot", 17.7, -22, 46, 1] }],
    ["in the air", 14, { hip: [1.6, -15], lean: 12.4, stretch: 1.02, nod: [5, 0], tilt: 0, gaze: [.6, 0], lids: 0, talk: .4, face: { joy: .6 }, near: [32, 47, "fist", 1, -8], far: [94, 48, "fist", -1], back: ["foot", -13.5, -10, 60, 1], front: ["foot", 39.5, -12, 3, 1] }],
    ["far foot lands", 18, { hip: [.5, -8.8], lean: 12, stretch: 1.004, nod: [5, -3], tilt: -1, gaze: [.6, 0], lids: 0, talk: .3, face: { joy: .6 }, near: [18, 46, "fist", 1, -28], far: [108, 49, "fist", -1], back: ["foot", -53, -56, 88, 1], front: ["foot", 22.2, 0, -7, 1] }],
    ["in the air again", 32, { hip: [1.6, -15], lean: 12.4, stretch: 1.02, nod: [5, 0], tilt: 0, gaze: [.6, 0], lids: 0, talk: .4, face: { joy: .6 }, near: [94, 48, "fist", 1], far: [32, 47, "fist", -1, -8], back: ["foot", 39.5, -12, 3, 1], front: ["foot", -13.5, -10, 60, 1] }],
  ],
  wave: [
    ["hand out", 0, { hip: [3, -9], lean: 3, stretch: 1.005, nod: [1, 0], tilt: 3, gaze: [.6, -.1], lids: 0, talk: .35, face: { fond: .6, joy: .4 }, near: [106, 62, "relax", 1], far: [-26, 69, "wave", .5, -38], back: ["roll", -30, 2], front: ["roll", 28, 0] }],
    ["hand in", 15, { hip: [-1, -10], lean: -2, stretch: 1.01, nod: [0, -1], tilt: -5, gaze: [.6, -.1], lids: 0, talk: .45, face: { fond: .6, joy: .4 }, near: [102, 62, "relax", 1], far: [-50, 71, "wave", 1, -92], back: ["roll", -30, 0], front: ["roll", 28, 0] }],
  ],
};
