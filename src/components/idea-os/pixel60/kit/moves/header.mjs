// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// header: he sinks under it, and the knees send it up again.
import { through } from "../tool/through.mjs";

export const move = {
  name: "header", loop: true,
  planted: [["near", 0, 35], ["far", 0, 35]],
  pose: through("header", {
    late: { hip: -1, chest: 0, head: 1, near: 4, far: 2, gaze: -4 },
    more: [[9, { near: [134, 57, "fist", 1], far: [52, 56, "fist", -1] }], [28, { near: [138, 69, "fist", 1], far: [40, 70, "fist", -1] }]],
  }),
};
