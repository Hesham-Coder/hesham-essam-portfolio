// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// surrender: all right, all right! Both hands up, and he laughs.
import { through } from "../tool/through.mjs";

export const move = {
  name: "surrender", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("surrender", {
    late: { hip: 0, chest: 2, head: 5, near: 3, far: 6 },
    // Two shakes: a big one, and one the other way.
    more: [[60, { hip: [-3, -5], lean: -2, stretch: 1.01, nod: [0, 1], tilt: 3, near: [210, 71, "open", -.6, -146], far: [-50, 73, "wave", .6, -52] }], [92, { hip: [3, -4], lean: 2, stretch: 1.005, nod: [1, 1], tilt: -1, near: [217, 73, "open", -.6, -131], far: [-41, 70, "wave", .6, -37] }]],
  }),
};
