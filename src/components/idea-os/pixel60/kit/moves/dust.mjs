// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// dust: he brushes his jacket, one hand after the other.
import { through } from "../tool/through.mjs";
import { keySheet } from "../tool/keys.mjs";

const [, , one] = keySheet.dust[0];
export const move = {
  name: "dust", loop: true,
  planted: [["near", 0, 59], ["far", 0, 59]],
  pose: through("dust", {
    late: { hip: 0, chest: 1, head: 3, near: 0, far: 3 },
    more: [[14, { near: { ...one.near, x: -26, y: -122, a: 22 }, far: { ...one.far, x: 64, y: -124, a: 160 } }], [45, { near: { ...one.near, x: -8, y: -128, a: 8 }, far: { ...one.far, x: 46, y: -118, a: 176 } }]],
  }),
};
