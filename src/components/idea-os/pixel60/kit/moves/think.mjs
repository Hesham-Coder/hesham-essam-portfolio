// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// think: his hand on his chin, his eyes go up and to the other side. Hmm.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "think", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("think", {
    hold: 16, late: { hip: 0, chest: 3, head: 6, near: 9, far: 4, gaze: -6 },
    more: [[92, { gaze: [.1, -1], hip: [1, -8], nod: [3, -1], tilt: 0 }]],
    add: (d) => breath(d, 60, .8),
  }),
};
