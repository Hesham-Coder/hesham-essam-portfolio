// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// knee: up under the ball, and down again on his toes.
import { through } from "../tool/through.mjs";

export const move = {
  name: "knee", loop: true,
  planted: [["near", 0, 39], ["far", 12, 30]],
  pose: through("knee", {
    late: { hip: -1, chest: 1, head: 3, near: 4, far: 1, gaze: -6 },
    down: [["near", 0, 39], ["far", 12, 30]], lift: { far: [24, 14] },
    more: [[10, { near: [136, 54, "open", .9], far: [86, 50, "relax", -1] }], [31, { near: [135, 70, "open", .8], far: [58, 68, "relax", -1] }]],
  }),
};
