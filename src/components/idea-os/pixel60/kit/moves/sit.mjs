// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// sit: on the edge, his feet swing.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "sit", loop: true,
  pose: through("sit", {
    late: { hip: 0, chest: 3, head: 7 },
    more: [[92, { hip: [2, 16], tilt: 1, nod: [2, 0] }]],
    add: (d) => breath(d, 60, .7),
  }),
};
