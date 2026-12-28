// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// ladder: on top of the steps. He looks far away.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "ladder", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("ladder", {
    hold: 14, late: { hip: 0, chest: 3, head: 6, near: 8, far: 2 },
    // The hand goes up in a wide curve, away from his face.
    more: [[36, { far: [-18, 76, "flat", .6, -40] }], [92, { far: [-26, 70, "flat", .8, -60] }]],
    add: (d) => breath(d, 60, .8),
  }),
};
