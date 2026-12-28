// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// wave: hello, twice. The second one is a little smaller, and the body answers the hand.
import { keySheet } from "../tool/keys.mjs";
import { through } from "../tool/through.mjs";

const [, , out] = keySheet.wave[0], [, , back] = keySheet.wave[1];
export const move = {
  name: "wave", loop: true, planted: [["near", 0, 59], ["far", 0, 59]],
  pose: through("wave", {
    late: { hip: -2, chest: 0, head: 3, near: 5, far: 0 },
    more: [[30, { ...out, hip: [2, -9.5], tilt: 1, far: [-30, 69, "wave", .5, -44] }], [45, { ...back, hip: [-2, -10], tilt: -6, far: [-52, 71, "wave", 1, -95] }]],
  }),
};
