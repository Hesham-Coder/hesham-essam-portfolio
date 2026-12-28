// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// cool: arms crossed, dark lenses, and a slow nod.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "cool", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("cool", {
    hold: 10, late: { hip: 0, chest: 3, head: 7, near: 4, far: 5 },
    // A small second nod.
    more: [[84, { nod: [1, 1], tilt: 0 }], [98, { nod: [1, 2], tilt: 2 }]],
    add: (d) => breath(d, 60, .7),
  }),
};
