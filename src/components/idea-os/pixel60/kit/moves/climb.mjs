// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// climb: up the side of a window, hand over hand. The website lifts him 172 units a round.
import { grasp } from "../tool/motion.mjs";
import { through } from "../tool/through.mjs";

const way = through("climb", { late: { hip: 0, chest: 1, head: 3, near: 0, far: 0 } });
// One hand holds on while the wall goes down past him, and the other goes up beside the glass for the next hold.
const near = grasp({ drawings: 60, rise: 172, from: 27, to: 53, at: [65, -231], out: -14 }), far = grasp({ drawings: 60, rise: 172, from: 53, to: 88, at: [82, -252], out: -9 });

export const move = {
  name: "climb", loop: true, grips: [["near", 27, 53], ["far", 53, 88]],
  pose(t) {
    const p = way(t), [x, y] = near(t * 60), [u, v] = far(t * 60);
    return { ...p, near: { ...p.near, x, y, swung: true, front: true }, far: { ...p.far, x: u, y: v, swung: true } };
  },
};
