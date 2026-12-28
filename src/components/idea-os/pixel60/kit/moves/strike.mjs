// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// strike: one hard kick. The hip goes first, the leg follows like a whip, and the arms keep him up.
import { through } from "../tool/through.mjs";

export const move = {
  name: "strike", planted: [["near", 0, 39], ["far", 0, 1], ["far", 34, 39]],
  pose: through("strike", {
    late: { hip: -1, chest: 0, head: 1, near: 1, far: 1, gaze: -5 },
    down: [["near", 0, 39], ["far", 0, 1.4], ["far", 34, 39]], lift: { far: [3, 8] },
    more: [[2, { near: [104, 63, "relax", 1], far: [75, 63, "relax", -1] }], [30, { hip: [-1, -5], lean: 2, tilt: -1, near: [130, 60, "relax", 1], far: [52, 66, "relax", -1] }]],
  }),
};
