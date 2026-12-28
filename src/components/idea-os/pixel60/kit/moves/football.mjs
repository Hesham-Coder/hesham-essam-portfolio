// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// football: small touches with the far foot. The foot is already on its way up when it meets the ball.
import { through } from "../tool/through.mjs";

export const move = {
  name: "football", loop: true,
  planted: [["near", 0, 39], ["far", 13, 31]],
  pose: through("football", {
    late: { hip: -1, chest: 1, head: 3, near: 4, far: 1, gaze: -6 },
    down: [["near", 0, 39], ["far", 13, 31]], lift: { far: [24, 12] },
    more: [[11, { near: [138, 56, "relax", 1] }], [32, { near: [131, 69, "relax", 1] }]],
  }),
};
