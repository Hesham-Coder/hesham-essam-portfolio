// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// sneak: on his toes, knee high, and a wait before each step comes down. The website carries him 104 units a round.
import { tread } from "../tool/motion.mjs";
import { through } from "../tool/through.mjs";

const foot = tread({ front: 5, stride: 104, stance: .53, ends: [-30, 60], turns: [[0, 22], [.12, 20], [.3, 20], [.53, 36]], swing: [[.64, -14, -78, 50], [.75, 17, -92, 34], [.86, 30, -84, 26]] });
const way = through("sneak", { late: { hip: 0, chest: 2, head: 5, near: 7, far: 9 }, more: [[60, { hip: [8, -7], lean: 20, stretch: 1.02, nod: [7, -2], tilt: -16, gaze: [.9, .1], near: { x: 26, y: -160, kind: "flat", a: 44, bend: 1, swung: true, front: true }, far: { x: 102, y: -168, kind: "flat", a: 24, bend: -1, swung: true } }]] });

export const move = {
  name: "sneak", loop: true, planted: [["near", 40, 79], ["near", 0, 2], ["far", 0, 42]],
  pose: (t) => ({ ...way(t), back: foot(t + .5), front: foot(t) }),
};
