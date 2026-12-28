// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// peek: victory, and he bounces on his toes with it.
import { through } from "../tool/through.mjs";

export const move = {
  name: "peek", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("peek", {
    late: { hip: 0, chest: 2, head: 5, near: 7, far: 3 },
    // Two bounces, the second one smaller.
    more: [[24, { hip: [5, 3], lean: -7, stretch: .985, tilt: 10, back: ["roll", -52, 0] }], [84, { hip: [5, 1], lean: -7, stretch: .99, tilt: 11 }], [100, { hip: [5, -3], lean: -8, stretch: 1.005, tilt: 11, back: ["roll", -52, 2] }]],
  }),
};
