// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// kick: a high touch. His arms go out against the leg.
import { through } from "../tool/through.mjs";

export const move = {
  name: "kick", loop: true,
  planted: [["near", 0, 39], ["far", 15, 29]],
  pose: through("kick", {
    late: { hip: -1, chest: 1, head: 3, near: 4, far: 1, gaze: -6 },
    down: [["near", 0, 39], ["far", 15, 29]], lift: { far: [26, 12] },
    // The arm folds on its way down and opens on its way out.
    more: [[10, { near: [141, 55, "open", .8] }], [14, { far: [74, 50, "relax", -1] }], [31, { near: [140, 71, "open", .7], far: [58, 68, "relax", -1] }]],
  }),
};
