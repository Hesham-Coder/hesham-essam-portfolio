// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// talk: his open hand explains. The website moves his mouth and his eyes.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "talk", loop: true, planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("talk", {
    hold: 5, late: { hip: -3, chest: 0, head: 3, near: 6, far: 2 },
    // A nod on the point, and a small second beat of the hand after it.
    more: [[56, { nod: [2, 0], far: [16, 60, "offer", -.7, -18] }]],
    add: (d) => breath(d, 60, .7),
  }),
};
