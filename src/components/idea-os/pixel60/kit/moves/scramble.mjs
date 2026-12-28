// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// scramble: up as fast as he can, his feet running on the glass. The website lifts him 176 units a round.
import { grasp } from "../tool/motion.mjs";
import { through } from "../tool/through.mjs";

const pull = { hip: [16, -33], lean: 11, stretch: .99, nod: [4, 1], tilt: -13 };
const way = through("scramble", { late: { hip: 0, chest: 1, head: 2, near: 0, far: 0 }, more: [[10, pull], [30, pull]] });
const near = grasp({ drawings: 40, rise: 176, from: 15, to: 32, at: [66, -236], out: -14 }), far = grasp({ drawings: 40, rise: 176, from: 32, to: 56, at: [84, -256], out: -8 });

export const move = {
  name: "scramble", loop: true, grips: [["near", 15, 32], ["far", 32, 56]],
  pose(t) {
    const p = way(t), [x, y] = near(t * 40), [u, v] = far(t * 40);
    return { ...p, near: { ...p.near, x, y, swung: true, front: true }, far: { ...p.far, x: u, y: v, swung: true } };
  },
};
