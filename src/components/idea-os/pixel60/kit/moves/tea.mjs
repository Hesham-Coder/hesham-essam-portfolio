// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// tea: a glass of tea on its saucer. Please.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "tea", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("tea", {
    hold: 10, late: { hip: 0, chest: 2, head: 6, near: 8, far: 3 },
    more: [[92, { hip: [5, -9], lean: 2, nod: [1, 1], tilt: 1 }]],
    add: (d) => breath(d, 60, .7),
  }),
};
