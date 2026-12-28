// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// heart: a heart that beats over his hands. For you.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "heart", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("heart", {
    late: { hip: 0, chest: 2, head: 6, near: 3, far: 6, things: 0 },
    // Every beat is two: a big one and a small one.
    more: [[18, { heart: [110, -217, 1.04, 0] }], [30, { heart: [112, -222, 1.16, 2] }], [42, { heart: [114, -226, 1.08, 3] }], [76, { heart: [115, -227, 1.06, 4] }], [90, { heart: [113, -222, 1.15, 2] }], [104, { heart: [111, -218, 1.04, 1] }]],
    add: (d) => breath(d, 60, .7),
  }),
};
